import AboutHero from '../components/about/AboutHero.jsx';
import MissionValues from '../components/about/MissionValues.jsx';
import TechOverview from '../components/about/TechOverview.jsx';
import TeamSection from '../components/about/TeamSection.jsx';
import ScrollHatch from '../components/ScrollHatch.jsx';

export default function AboutPage() {
  return (
    <div className="page-view">
      <AboutHero />
      <ScrollHatch />
      <MissionValues />
      <ScrollHatch />
      <TechOverview />
      <ScrollHatch />
      <TeamSection />
    </div>
  );
}
