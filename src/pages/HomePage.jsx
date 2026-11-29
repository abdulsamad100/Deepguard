import Hero from '../components/Hero.jsx';
import Detectors from '../components/Detectors.jsx';
import ReportSection from '../components/ReportSection.jsx';
import HowItWorks from '../components/HowItWorks.jsx';
import Sectors from '../components/Sectors.jsx';
import Faq from '../components/Faq.jsx';
import Cta from '../components/Cta.jsx';
import ScrollHatch from '../components/ScrollHatch.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <ScrollHatch />
      <Detectors />
      <ScrollHatch />
      <ReportSection />
      <ScrollHatch />
      <HowItWorks />
      <ScrollHatch />
      <Sectors />
      <ScrollHatch />
      <Faq />
      <Cta />
    </>
  );
}
