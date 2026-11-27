import { useEffect, useRef, useState, type CSSProperties } from 'react';

interface MarqueeProps {
  text: string;
}

export function Marquee({ text }: MarqueeProps) {
  const outer_ref = useRef<HTMLSpanElement>(null);
  const inner_ref = useRef<HTMLSpanElement>(null);
  const [distance, set_distance] = useState(0);

  useEffect(() => {
    const measure = () => {
      const outer = outer_ref.current;
      const inner = inner_ref.current;
      if (!outer || !inner) return;
      const overflow = inner.scrollWidth - outer.clientWidth;
      set_distance(overflow > 0 ? -overflow : 0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (outer_ref.current) observer.observe(outer_ref.current);
    return () => observer.disconnect();
  }, [text]);

  const style = { '--marquee_distance': `${distance}px` } as CSSProperties;
  return (
    <span ref={outer_ref} className="marquee" data-overflow={distance < 0} style={style} title={text}>
      <span ref={inner_ref} className="marquee_inner">{text}</span>
    </span>
  );
}
