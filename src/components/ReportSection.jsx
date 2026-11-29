import Report from './Report.jsx';

export default function ReportSection() {
  return (
    <section id="report" className="spotlight">
      <div className="wrap">
        <h2 className="split"><span>A score is a start.</span><span>A report explains it.</span></h2>
        <p className="lead">See where the signals are, what they mean and how far to trust them. Choose a content type to explore an example.</p>
        <Report />
      </div>
    </section>
  );
}
