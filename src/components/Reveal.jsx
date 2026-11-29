import { useScrollReveal } from '../hooks/useScrollMotion.js';

/**
 * Forensic scroll-reveal container supporting precision motion variants:
 * - 'rise'         : pronounced vertical lift + subtle optical sharpening
 * - 'scan'         : 64px translucent cyan forensic scanner band + corner calibration
 * - 'slide-left'   : crisp horizontal settle from right
 * - 'slide-right'  : crisp horizontal settle from left
 * - 'clip'         : precision mask unveil for headlines & banners
 */
export default function Reveal({
  as: Tag = 'div',
  variant = 'rise',
  delay = 0,
  threshold = 0.05,
  replay = true,
  className = '',
  style,
  children,
  ...rest
}) {
  const { ref, visible } = useScrollReveal({ threshold, replay });

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${variant} ${visible ? 'in-view' : ''} ${className}`.trim()}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
