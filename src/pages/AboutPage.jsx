import AboutHero from '../components/about/AboutHero.jsx';
import MissionValues from '../components/about/MissionValues.jsx';
import TechOverview from '../components/about/TechOverview.jsx';
import TeamSection from '../components/about/TeamSection.jsx';

export default function AboutPage() {
  return (
    <div className="page-view">
      <AboutHero />
      <div className="hatch" />
      <MissionValues />
      <div className="hatch" />
      <TechOverview />
      <div className="hatch" />
      <TeamSection />
    </div>
  );
}
