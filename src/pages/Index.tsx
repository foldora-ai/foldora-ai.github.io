import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ProblemSection from "@/components/ProblemSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import FeaturesSection from "@/components/FeaturesSection";
import DemoSection from "@/components/DemoSection";
import PricingSection from "@/components/PricingSection";
import Footer from "@/components/Footer";
import FAQSection from "@/components/FAQSection";
import SupportedFileTypes from "@/components/SupportedFileTypes";
import ArticleSection from "@/components/ArticleSection";
import ProductNarrativeSection from "@/components/ProductNarrativeSection";
import AnalyticsSection from "@/components/AnalyticsSection";
import SeoHead from "@/components/SeoHead";
import { absoluteUrl, product } from "@/config/product";
import { homepageSchema, homepageMetadata } from "@/lib/seo";
import { trackEvent } from "@/lib/analytics";
import { useEffect } from "react";
import { homepageFaqs } from "@/content/homepageFaqs";
import RoiCalculator from "@/components/RoiCalculator";
import BusinessContactSection from "@/components/BusinessContactSection";
import TestimonialsPreviewSection from "@/components/TestimonialsPreviewSection";

const Index = () => {
  useEffect(() => {
    trackEvent("homepage_viewed", {
      landing_page: "/",
    });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SeoHead
        title={homepageMetadata.title}
        description={homepageMetadata.description}
        canonical={absoluteUrl()}
        schema={homepageSchema(homepageFaqs)}
      />
      <main>
      <Navbar />
      <HeroSection />
      <ProblemSection />
      <ProductNarrativeSection />
      <section aria-label="Free file organizer" className="container px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold">Preview a folder cleanup for free</h2>
            <p className="mt-2 text-muted-foreground">Drop a folder to try sorting rules locally. No uploads or file changes.</p>
            <a className="mt-4 inline-flex rounded-lg bg-gradient-primary px-5 py-3 font-semibold text-primary-foreground" href="/free-file-organizer/">Open free file organizer &rarr;</a>
          </div>
          <div className="grid gap-2 text-sm">
            <strong>Sample plan</strong>
            <span>invoice-april.pdf &rarr; <b className="text-primary">Invoices/</b></span>
            <span>Trail.png &rarr; <b className="text-primary">Images/</b></span>
          </div>
        </div>
      </section>
      <FeaturesSection />
      <HowItWorksSection />
      <SupportedFileTypes />
      <AnalyticsSection event="demo_section_reached">
        <DemoSection />
      </AnalyticsSection>
      <RoiCalculator />
      <TestimonialsPreviewSection />
      <AnalyticsSection
        event="pricing_section_viewed"
        payload={{
          price: product.price.amount,
          currency: product.price.currency,
        }}
      >
        <PricingSection />
      </AnalyticsSection>
      <FAQSection />
      <ArticleSection />
      <BusinessContactSection />
      <Footer />
      </main>
    </div>

  );
};

export default Index;
