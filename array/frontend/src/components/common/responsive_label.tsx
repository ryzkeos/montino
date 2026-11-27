interface ResponsiveLabelProps {
  long: string;
  short: string;
}

export function ResponsiveLabel({ long, short }: ResponsiveLabelProps) {
  return (
    <>
      <span className="responsive_label_long">{long}</span>
      <span className="responsive_label_short" aria-hidden="true">{short}</span>
    </>
  );
}
