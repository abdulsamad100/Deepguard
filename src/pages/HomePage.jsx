import Hero from '../components/Hero.jsx';
import Detectors from '../components/Detectors.jsx';
import ReportSection from '../components/ReportSection.jsx';
import HowItWorks from '../components/HowItWorks.jsx';
import Sectors from '../components/Sectors.jsx';
import Faq from '../components/Faq.jsx';
import Cta from '../components/Cta.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="hatch" />
      <Detectors />
      <div className="hatch" />
      <ReportSection />
      <div className="hatch" />
      <HowItWorks />
      <div className="hatch" />
      <Sectors />
      <div className="hatch" />
      <Faq />
      <Cta />
    </>
  );
}
