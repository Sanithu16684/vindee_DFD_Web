"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { DesignLayer, GarmentConfig, PrintZoneConfig } from "@/types/studio";
import { compositeZoneCanvas, createFabricNormalTexture } from "./ZoneTextureCompositor";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onError: (message: string) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error.message || "Failed to load 3D GLB model.");
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Finds the best garment mesh(es) in a normalized GLB scene for a given print zone side
 * and raycasts onto the actual cloth surface so DecalGeometry wraps around real folds.
 */
function pickTargetMeshesForZone(
  root: THREE.Object3D,
  zone: PrintZoneConfig
): THREE.Mesh[] {
  const allMeshes: THREE.Mesh[] = [];
  const preferred: THREE.Mesh[] = [];

  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    allMeshes.push(mesh);

    // Inspect node hierarchy names (e.g. Body_Front_Node_4, Body_Back_Node_5, Sleeves_Node_6/7)
    let chain = "";
    let cur: THREE.Object3D | null = mesh;
    while (cur) {
      chain += ` ${cur.name || ""}`;
      cur = cur.parent;
    }
    const lower = chain.toLowerCase();

    if (zone.side === "front" && lower.includes("front")) {
      preferred.push(mesh);
    } else if (zone.side === "back" && lower.includes("back")) {
      preferred.push(mesh);
    } else if (
      (zone.side === "left_sleeve" || zone.side === "right_sleeve") &&
      lower.includes("sleeve")
    ) {
      preferred.push(mesh);
    }
  });

  return preferred.length > 0 ? preferred : allMeshes;
}

function getZoneRayConfig(
  zone: PrintZoneConfig,
  bounds: THREE.Box3
): {
  origin: THREE.Vector3;
  direction: THREE.Vector3;
  orientation: THREE.Euler;
  size: THREE.Vector3;
} {
  const sizeVec = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(sizeVec);
  bounds.getCenter(center);

  const w = sizeVec.x;
  const h = sizeVec.y;
  const d = sizeVec.z;

  switch (zone.zoneKey) {
    case "front_center":
      return {
        origin: new THREE.Vector3(center.x, center.y + h * 0.04, bounds.max.z + 1.5),
        direction: new THREE.Vector3(0, 0, -1),
        orientation: new THREE.Euler(0, 0, 0),
        size: new THREE.Vector3(w * 0.42, h * 0.56, d * 0.8),
      };
    case "left_chest":
      return {
        origin: new THREE.Vector3(center.x + w * 0.13, center.y + h * 0.2, bounds.max.z + 1.5),
        direction: new THREE.Vector3(0, 0, -1),
        orientation: new THREE.Euler(0, 0.15, 0),
        size: new THREE.Vector3(w * 0.15, h * 0.16, d * 0.65),
      };
    case "right_chest":
      return {
        origin: new THREE.Vector3(center.x - w * 0.13, center.y + h * 0.2, bounds.max.z + 1.5),
        direction: new THREE.Vector3(0, 0, -1),
        orientation: new THREE.Euler(0, -0.15, 0),
        size: new THREE.Vector3(w * 0.15, h * 0.16, d * 0.65),
      };
    case "full_back":
      return {
        origin: new THREE.Vector3(center.x, center.y + h * 0.04, bounds.min.z - 1.5),
        direction: new THREE.Vector3(0, 0, 1),
        orientation: new THREE.Euler(0, Math.PI, 0),
        size: new THREE.Vector3(w * 0.44, h * 0.58, d * 0.8),
      };
    case "upper_back":
      return {
        origin: new THREE.Vector3(center.x, center.y + h * 0.28, bounds.min.z - 1.5),
        direction: new THREE.Vector3(0, 0, 1),
        orientation: new THREE.Euler(0, Math.PI, 0),
        size: new THREE.Vector3(w * 0.36, h * 0.2, d * 0.7),
      };
    case "left_sleeve":
      return {
        origin: new THREE.Vector3(bounds.max.x + 1.5, center.y + h * 0.22, center.z),
        direction: new THREE.Vector3(-1, 0, 0),
        orientation: new THREE.Euler(0, Math.PI / 2, 0),
        size: new THREE.Vector3(d * 0.42, h * 0.18, w * 0.45),
      };
    case "right_sleeve":
      return {
        origin: new THREE.Vector3(bounds.min.x - 1.5, center.y + h * 0.22, center.z),
        direction: new THREE.Vector3(1, 0, 0),
        orientation: new THREE.Euler(0, -Math.PI / 2, 0),
        size: new THREE.Vector3(d * 0.42, h * 0.18, w * 0.45),
      };
    default:
      return {
        origin: new THREE.Vector3(center.x, center.y, bounds.max.z + 1.5),
        direction: new THREE.Vector3(0, 0, -1),
        orientation: new THREE.Euler(0, 0, 0),
        size: new THREE.Vector3(w * 0.38, h * 0.45, d * 0.75),
      };
  }
}

/**
 * Projects a live HTML5 CanvasTexture directly onto the real 3D cloth folds of the GLB model
 * using Three.js DecalGeometry so artwork conforms to every crease and seam.
 */
function ClothDecalZone({
  sceneRoot,
  sceneBounds,
  zone,
  layers,
  isActiveZone,
  selectedLayerId,
  showGuide,
}: {
  sceneRoot: THREE.Object3D;
  sceneBounds: THREE.Box3;
  zone: PrintZoneConfig;
  layers: DesignLayer[];
  isActiveZone: boolean;
  selectedLayerId: string | null;
  showGuide: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const [hasContent, setHasContent] = useState(false);

  const decalGeometries = useMemo(() => {
    sceneRoot.updateMatrixWorld(true);
    const targets = pickTargetMeshesForZone(sceneRoot, zone);
    const rayCfg = getZoneRayConfig(zone, sceneBounds);

    const raycaster = new THREE.Raycaster(rayCfg.origin, rayCfg.direction);
    const hits = raycaster.intersectObjects(targets, false);

    // Use the exact hit point on the garment surface if available, otherwise fall back to bounding face
    const hitPoint =
      hits.length > 0
        ? hits[0].point.clone()
        : new THREE.Vector3(
            rayCfg.origin.x === 0 ? 0 : Math.sign(rayCfg.origin.x) * (sceneBounds.max.x * 0.8),
            rayCfg.origin.y,
            zone.side === "back" ? sceneBounds.min.z : sceneBounds.max.z
          );

    const geos: THREE.BufferGeometry[] = [];
    // Project onto the primary hit mesh (or all matching side meshes so multi-part fronts stay seamless)
    const projectionMeshes = hits.length > 0 ? [hits[0].object as THREE.Mesh] : targets.slice(0, 1);

    for (const mesh of projectionMeshes) {
      try {
        const decalGeo = new DecalGeometry(mesh, hitPoint, rayCfg.orientation, rayCfg.size);
        if (decalGeo.attributes.position && decalGeo.attributes.position.count > 0) {
          geos.push(decalGeo);
        } else {
          decalGeo.dispose();
        }
      } catch {
        // Ignore non-decalable sub-mesh
      }
    }
    return geos;
  }, [sceneRoot, sceneBounds, zone]);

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
      decalGeometries.forEach((g) => g.dispose());
    };
  }, [decalGeometries]);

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

  if (!hasContent || !textureRef.current || decalGeometries.length === 0) return null;

  return (
    <group>
      {decalGeometries.map((geo, idx) => (
        <mesh key={`${zone.id}_decal_${idx}`} geometry={geo} renderOrder={6}>
          <meshStandardMaterial
            map={textureRef.current}
            transparent
            alphaTest={0.02}
            roughness={0.58}
            metalness={0.03}
            polygonOffset
            polygonOffsetFactor={-4}
            depthTest
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function GLBGarment({
  modelUrl,
  garment,
  colorHex,
  layers,
  activeZoneKey,
  selectedLayerId,
  showGuides,
}: {
  modelUrl: string;
  garment: GarmentConfig;
  colorHex: string;
  layers: DesignLayer[];
  activeZoneKey: string;
  selectedLayerId: string | null;
  showGuides: boolean;
}) {
  const gltf = useGLTF(modelUrl);

  const fabricBump = useMemo(
    () => createFabricNormalTexture(garment.materialSettings.fabricWeave),
    [garment.materialSettings.fabricWeave]
  );

  useEffect(() => {
    return () => {
      fabricBump.dispose();
    };
  }, [fabricBump]);

  const { clonedScene, normalizedBounds } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetScale = 1.72 / maxDim;
    clone.scale.setScalar(targetScale);
    clone.position.set(
      -center.x * targetScale,
      -center.y * targetScale,
      -center.z * targetScale
    );
    clone.updateMatrixWorld(true);
    const normBounds = new THREE.Box3().setFromObject(clone);
    return { clonedScene: clone, normalizedBounds: normBounds };
  }, [gltf.scene]);

  useEffect(() => {
    const color = new THREE.Color(colorHex);
    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Keep metallic hardware (e.g. zipper sliders) untinted
        const isHardware =
          /slider|zipper|metal|button|eyelet/i.test(mesh.name || "") ||
          /slider|zipper|metal/i.test(mesh.parent?.name || "");

        const applyMat = (orig: THREE.Material) => {
          const std = orig as THREE.MeshStandardMaterial;
          const mat = std.clone();
          mat.side = THREE.DoubleSide;
          if (!isHardware) {
            // Clear baked albedo map so color picker accurately tints dark/light fabrics
            // while preserving embedded normalMap, roughnessMap, and aoMap for realistic cloth folds
            if (mat.map) {
              mat.map = null;
            }
            mat.color.copy(color);
            mat.roughness = Math.max(0.76, garment.materialSettings.roughness);
            mat.metalness = garment.materialSettings.metalness;
            if (!mat.normalMap && !mat.bumpMap) {
              mat.bumpMap = fabricBump;
              mat.bumpScale = garment.materialSettings.bumpScale * 0.45;
            }
            mat.needsUpdate = true;
          }
          return mat;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(applyMat);
        } else if (mesh.material) {
          mesh.material = applyMat(mesh.material);
        }
      }
    });
  }, [
    clonedScene,
    colorHex,
    fabricBump,
    garment.materialSettings.roughness,
    garment.materialSettings.metalness,
    garment.materialSettings.bumpScale,
  ]);

  return (
    <group>
      <primitive object={clonedScene} />
      {garment.printZones.map((zone) => (
        <ClothDecalZone
          key={zone.id}
          sceneRoot={clonedScene}
          sceneBounds={normalizedBounds}
          zone={zone}
          layers={layers}
          isActiveZone={activeZoneKey === zone.zoneKey}
          selectedLayerId={selectedLayerId}
          showGuide={showGuides}
        />
      ))}
    </group>
  );
}
