import { Hero } from "@/components/homepage/Hero";
import { ExampleDesigns } from "@/components/homepage/ExampleDesigns";
import { Benefits, CtaBand, Faq, HowItWorks } from "@/components/homepage/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <ExampleDesigns />
      <Benefits />
      <Faq />
      <CtaBand />
    </>
  );
}
