import { useEffect, useRef, useState } from "react";

export const Marquee = ({ text, className }: { text: string; className?: string }) => {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const [distance, set_distance] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!outer.current || !inner.current) return;
      const overflow = inner.current.scrollWidth - outer.current.clientWidth;
      set_distance(overflow > 1 ? overflow + 16 : 0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (outer.current) observer.observe(outer.current);
    return () => observer.disconnect();
  }, [text]);

  return (
    <span ref={outer} className={["marquee", distance > 0 ? "marquee_active" : "", className ?? ""].filter(Boolean).join(" ")} title={distance > 0 ? text : undefined}>
      <span
        ref={inner}
        className="marquee_inner"
        style={distance > 0 ? ({ "--marquee_distance": `-${distance}px`, "--marquee_duration": `${Math.max(6, distance / 25 + 4)}s` } as React.CSSProperties) : undefined}
      >
        {text}
      </span>
    </span>
  );
};
