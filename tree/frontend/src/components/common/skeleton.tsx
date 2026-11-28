interface SkeletonProps {
  lines?: number;
  height?: string;
}

export const Skeleton = ({ lines = 3, height = "1rem" }: SkeletonProps) => (
  <div className="skeleton_group" role="status" aria-label="Loading">
    {Array.from({ length: lines }, (_, index) => (
      <span key={index} className="skeleton_line" style={{ height, width: index === lines - 1 && lines > 1 ? "60%" : "100%" }} />
    ))}
  </div>
);
