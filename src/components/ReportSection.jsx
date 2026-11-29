import Report from './Report.jsx';
import Reveal from './Reveal.jsx';
import { useScrollProgress } from '../hooks/useScrollMotion.js';

export default function ReportSection() {
  const splitRef = useScrollProgress('--scroll-p');

  return (
    <section id="report" className="spotlight">
      <div className="wrap">
        <h2 ref={splitRef} className="split scroll-split">
          <span>A score is a start.</span>
          <span>A report explains it.</span>
        </h2>
        <Reveal variant="rise" delay={80}>
          <p className="lead">
            See where the signals are, what they mean and how far to trust them. Choose a content type to explore an example.
          </p>
        </Reveal>
        <Reveal variant="scan" delay={140} className="scan-shell">
          <Report />
        </Reveal>
      </div>
    </section>
  );
}
