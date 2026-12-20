import React, { Suspense } from "react";
import { StudioNav } from "@/components/StudioNav";
import { CustomizerWorkspace } from "@/components/customizer/CustomizerWorkspace";

export const metadata = {
  title: "3D Custom Apparel Studio — VEE N DEE",
  description:
    "Upload your artwork, customize garment colors and print placement in 3D, check print quality, and order custom DTF apparel from VEE N DEE.",
};

export default function CustomizerPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <StudioNav />
      <main>
        <Suspense
          fallback={
            <div className="flex min-h-[75vh] items-center justify-center text-sm text-[#A5A5A5]">
              Loading 3D Studio...
            </div>
          }
        >
          <CustomizerWorkspace />
        </Suspense>
      </main>
    </div>
  );
}
