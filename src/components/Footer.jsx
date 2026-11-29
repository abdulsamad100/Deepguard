import Brand from './Brand.jsx';

export default function Footer() {
  return (
    <footer className="wrap">
      <Brand />
      <p>Detection results are estimates and should not be the only basis for a decision.</p>
      <p>© {new Date().getFullYear()} DeepGuard AI</p>
    </footer>
  );
}
