import { HomeHero } from "@/components/sections/HomeHero";
import { AudienceSplit } from "@/components/sections/AudienceSplit";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { TrustSection } from "@/components/sections/TrustSection";
import { LocalCategoriesSection } from "@/components/sections/LocalCategoriesSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export default function HomePage() {
  return (
    <main id="contenido-principal">
      <HomeHero />
      <AudienceSplit />
      <HowItWorksSection />
      <TrustSection />
      <LocalCategoriesSection />
      <FaqSection />
      <FinalCtaSection />
    </main>
  );
}
