import { useNavigation } from '../context/NavigationContext.jsx';

export default function Anchor({ to, route, children, onClick, ...rest }) {
  const { navigate, goToSection } = useNavigation();

  const handleClick = (e) => {
    e.preventDefault();
    if (route) {
      navigate(route);
    } else if (to) {
      goToSection(to);
    }
    onClick?.(e);
  };

  return (
    <a href={route || `#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
