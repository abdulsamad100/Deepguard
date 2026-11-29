// Scroll without changing the URL hash, so the single-file preview behaves too.
const go = (id) => (e) => {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView();
};

export default function Anchor({ to, children, onClick, ...rest }) {
  return (
    <a
      href={`#${to}`}
      onClick={(e) => {
        go(to)(e);
        onClick?.();
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
