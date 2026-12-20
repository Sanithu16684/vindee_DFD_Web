"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { DesignLayer, GarmentConfig, PrintZoneConfig } from "@/types/studio";
import { compositeZoneCanvas, createFabricNormalTexture } from "./ZoneTextureCompositor";

/**
 * Creates a curved 3D surface geometry that conforms to the cylindrical/elliptical
 * torso or sleeve of the garment so artwork wraps naturally around the 3D surface.
 */
function buildCurvedZoneGeometry(
  width: number,
  height: number,
  radius: number
): THREE.BufferGeometry {
  const segX = 28;
  const segY = 20;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const theta = x / Math.max(0.15, radius);
    const curvedX = Math.sin(theta) * radius;
    const curvedZ = (Math.cos(theta) - 1) * radius;
    pos.setXYZ(i, curvedX, y, curvedZ);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function PrintZoneOverlayMesh({
  zone,
  layers,
  isActiveZone,
  selectedLayerId,
  showGuide,
}: {
  zone: PrintZoneConfig;
  layers: DesignLayer[];
  isActiveZone: boolean;
  selectedLayerId: string | null;
  showGuide: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const [hasContent, setHasContent] = useState(false);

  const geometry = useMemo(
    () =>
      buildCurvedZoneGeometry(
        zone.surface.meshWidth,
        zone.surface.meshHeight,
        zone.surface.curveRadius
      ),
    [zone.surface.meshWidth, zone.surface.meshHeight, zone.surface.curveRadius]
  );

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    canvasRef.current = canvas;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    textureRef.current = tex;

    return () => {
      tex.dispose();
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    const tex = textureRef.current;
    if (!canvas || !tex) return;

    compositeZoneCanvas({
      canvas,
      zone,
      layers,
      isActiveZone,
      selectedLayerId,
      showGuide,
    }).then((visible) => {
      if (cancelled) return;
      tex.needsUpdate = true;
      setHasContent(visible);
    });

    return () => {
      cancelled = true;
    };
  }, [zone, layers, isActiveZone, selectedLayerId, showGuide]);

  if (!hasContent || !textureRef.current) return null;

  return (
    <mesh
      geometry={geometry}
      position={zone.surface.center}
      rotation={[0, zone.surface.rotationY, zone.surface.rotationZ || 0]}
      renderOrder={5}
    >
      <meshStandardMaterial
        map={textureRef.current}
        transparent
        alphaTest={0.02}
        roughness={0.55}
        metalness={0.04}
        polygonOffset
        polygonOffsetFactor={-2}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Procedural 3D Sculptural Garment (Development Placeholder when no production GLB is uploaded).
 * Features real 3D torso, collar/hood, sleeves, pouch pocket, woven fabric bump texture,
 * and curved UV-mapped print-zone surfaces.
 */
export function ProceduralGarment({
  garment,
  colorHex,
  layers,
  activeZoneKey,
  selectedLayerId,
  showGuides,
}: {
  garment: GarmentConfig;
  colorHex: string;
  layers: DesignLayer[];
  activeZoneKey: string;
  selectedLayerId: string | null;
  showGuides: boolean;
}) {
  const preset = garment.silhouettePreset;
  const isHoodie = preset === "hoodie";
  const isOversized = preset === "oversized";

  const bumpTexture = useMemo(
    () => createFabricNormalTexture(garment.materialSettings.fabricWeave),
    [garment.materialSettings.fabricWeave]
  );

  useEffect(() => {
    return () => {
      bumpTexture.dispose();
    };
  }, [bumpTexture]);

  // Sculpted elliptical torso geometry
  const torsoGeometry = useMemo(() => {
    const topRadius = isHoodie ? 0.56 : isOversized ? 0.54 : 0.49;
    const bottomRadius = isHoodie ? 0.54 : isOversized ? 0.55 : 0.47;
    const height = isOversized ? 1.56 : 1.48;
    const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 64, 24, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Natural chest/back elliptical depth & slight shoulder broadening
      const yNorm = (y + height / 2) / height;
      const shoulderFlare = 1 + Math.pow(yNorm, 2.2) * (isOversized ? 0.14 : 0.1);
      const depthScale = 0.72 + Math.sin(yNorm * Math.PI) * 0.08;
      pos.setXYZ(i, x * shoulderFlare, y, z * depthScale);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [isHoodie, isOversized]);

  useEffect(() => {
    return () => {
      torsoGeometry.dispose();
    };
  }, [torsoGeometry]);

  const fabricMatProps = {
    color: colorHex,
    roughness: garment.materialSettings.roughness,
    metalness: garment.materialSettings.metalness,
    bumpMap: bumpTexture,
    bumpScale: garment.materialSettings.bumpScale,
  };

  const sleeveLength = isHoodie ? 1.15 : isOversized ? 0.64 : 0.52;
  const sleeveRadius = isHoodie ? 0.19 : isOversized ? 0.21 : 0.175;
  const sleeveX = isOversized ? 0.76 : 0.68;
  const sleeveY = isHoodie ? 0.12 : 0.34;
  const sleeveAngle = isHoodie ? 0.34 : 0.52;

  return (
    <group position={[0, -0.05, 0]}>
      {/* Main 3D Torso */}
      <mesh geometry={torsoGeometry} castShadow receiveShadow>
        <meshStandardMaterial {...fabricMatProps} />
      </mesh>

      {/* Shoulder Cap */}
      <mesh position={[0, isOversized ? 0.72 : 0.68, 0]} scale={[1.08, 0.28, 0.74]} castShadow>
        <sphereGeometry args={[isHoodie ? 0.56 : isOversized ? 0.54 : 0.49, 48, 24]} />
        <meshStandardMaterial {...fabricMatProps} />
      </mesh>

      {/* Ribbed Crew Collar */}
      <mesh position={[0, isOversized ? 0.84 : 0.8, 0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.21, 0.042, 20, 48]} />
        <meshStandardMaterial {...fabricMatProps} roughness={Math.min(1, fabricMatProps.roughness + 0.06)} />
      </mesh>

      {/* Inner Dark Neck Cavity */}
      <mesh position={[0, isOversized ? 0.82 : 0.78, 0.02]}>
        <cylinderGeometry args={[0.19, 0.19, 0.06, 32]} />
        <meshStandardMaterial color="#0b0b0b" roughness={0.95} />
      </mesh>

      {/* Left Sleeve */}
      <mesh
        position={[sleeveX, sleeveY, 0]}
        rotation={[0, 0, sleeveAngle]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[sleeveRadius * 1.08, sleeveRadius * 0.86, sleeveLength, 36]} />
        <meshStandardMaterial {...fabricMatProps} />
      </mesh>

      {/* Right Sleeve */}
      <mesh
        position={[-sleeveX, sleeveY, 0]}
        rotation={[0, 0, -sleeveAngle]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[sleeveRadius * 1.08, sleeveRadius * 0.86, sleeveLength, 36]} />
        <meshStandardMaterial {...fabricMatProps} />
      </mesh>

      {/* Bottom Ribbed Hem */}
      <mesh position={[0, isOversized ? -0.78 : -0.74, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.74, 1]}>
        <torusGeometry args={[isHoodie ? 0.53 : isOversized ? 0.54 : 0.46, 0.032, 16, 48]} />
        <meshStandardMaterial {...fabricMatProps} />
      </mesh>

      {/* Hoodie-specific 3D Hood & Front Kangaroo Pocket */}
      {isHoodie && (
        <>
          <mesh position={[0, 0.96, -0.14]} scale={[0.92, 1.08, 1.05]} castShadow>
            <sphereGeometry args={[0.31, 36, 24]} />
            <meshStandardMaterial {...fabricMatProps} />
          </mesh>
          <mesh position={[0, -0.34, 0.37]} scale={[1, 1, 0.22]} castShadow>
            <boxGeometry args={[0.64, 0.34, 0.25]} />
            <meshStandardMaterial {...fabricMatProps} />
          </mesh>
        </>
      )}

      {/* Curved UV-Mapped Print-Zone Surfaces attached directly to garment geometry */}
      {garment.printZones.map((zone) => {
        // Scale Z center slightly to sit cleanly on sculpted elliptical torso/sleeve
        const adjustedZone: PrintZoneConfig = {
          ...zone,
          surface: {
            ...zone.surface,
            center: [
              zone.surface.center[0],
              zone.surface.center[1],
              zone.side === "front"
                ? zone.surface.curveRadius * 0.785
                : zone.side === "back"
                ? -zone.surface.curveRadius * 0.785
                : zone.surface.center[2],
            ],
          },
        };
        return (
          <PrintZoneOverlayMesh
            key={zone.id}
            zone={adjustedZone}
            layers={layers}
            isActiveZone={activeZoneKey === zone.zoneKey}
            selectedLayerId={selectedLayerId}
            showGuide={showGuides}
          />
        );
      })}
    </group>
  );
}
