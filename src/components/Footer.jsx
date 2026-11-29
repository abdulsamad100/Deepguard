import Anchor from './Anchor.jsx';
import Brand from './Brand.jsx';

export default function Footer() {
  return (
    <footer className="wrap">
      <div className="footer-top">
        <Brand />
        <nav className="footer-links" aria-label="Footer navigation">
          <Anchor route="/">Home</Anchor>
          <Anchor route="/projects">Projects</Anchor>
          <Anchor route="/about">About Us</Anchor>
          <Anchor route="/contact">Contact Us</Anchor>
          <Anchor route="/login">Log in</Anchor>
          <Anchor route="/signup">Sign up</Anchor>
        </nav>
      </div>
      <div className="footer-bottom">
        <p>Detection results are estimates and should not be the only basis for a decision.</p>
        <p>© {new Date().getFullYear()} DeepGuard AI</p>
      </div>
    </footer>
  );
}
