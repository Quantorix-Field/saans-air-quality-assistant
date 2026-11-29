import {
  CtaSection,
  FaqSection,
  FeaturesSection,
  HeroSection,
  HowSection,
  PrivacySection,
} from './LandingSections.js';

export function Landing() {
  return (
    <>
      <HeroSection />
      <HowSection />
      <FeaturesSection />
      <PrivacySection />
      <FaqSection />
      <CtaSection />
    </>
  );
}
