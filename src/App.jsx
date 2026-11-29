import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Detectors from './components/Detectors.jsx';
import ReportSection from './components/ReportSection.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import Sectors from './components/Sectors.jsx';
import Faq from './components/Faq.jsx';
import Cta from './components/Cta.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  return (
    <div id="top">
      <Navbar />

      <main>
        <Hero />
        <Detectors />
        <ReportSection />
        <HowItWorks />
        <Sectors />
        <Faq />
        <Cta />
      </main>

      <Footer />
    </div>
  );
}
