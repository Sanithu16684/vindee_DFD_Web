import React from "react";
import { EnquiryBagProvider } from "@/components/EnquiryBagContext";
import { StudioPreloader } from "@/components/StudioPreloader";
import { Navbar } from "@/components/Navbar";
import { Hero3DExperience } from "@/components/Hero3DExperience";
import { ScrollRevealCanvas } from "@/components/ScrollRevealCanvas";
import { DTFProcessSection } from "@/components/DTFProcessSection";
import { PrintQualityShowcase } from "@/components/PrintQualityShowcase";
import { ShopCollections } from "@/components/ShopCollections";
import { CustomOrderSection } from "@/components/CustomOrderSection";
import { BulkOrderSection } from "@/components/BulkOrderSection";
import { BrandStorySection } from "@/components/BrandStorySection";
import { ContactFooter } from "@/components/ContactFooter";

export default function HomePage() {
  return (
    <EnquiryBagProvider>
      <StudioPreloader />
      <div className="min-h-screen bg-[#080808] text-white">
        <Navbar />
        <main>
          <Hero3DExperience />
          <ScrollRevealCanvas />
          <DTFProcessSection />
          <PrintQualityShowcase />
          <ShopCollections />
          <CustomOrderSection />
          <BulkOrderSection />
          <BrandStorySection />
        </main>
        <ContactFooter />
      </div>
    </EnquiryBagProvider>
  );
}
