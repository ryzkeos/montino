import type { CSSProperties } from 'react';

interface SkeletonProps {
  height?: string;
  width?: string;
}

export function Skeleton({ height = '1rem', width = '100%' }: SkeletonProps) {
  const style: CSSProperties = { height, width };
  return <span className="skeleton" style={style} aria-hidden="true" />;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="table_wrapper" aria-busy="true" aria-label="Loading">
      <div style={{ padding: 'var(--space_4)', display: 'grid', gap: 'var(--space_3)' }}>
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} height="2.25rem" />
        ))}
      </div>
    </div>
  );
}

export function CardsSkeleton({ count = 4, height = '6rem' }: { count?: number; height?: string }) {
  return (
    <div className="stat_row" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="stat_card"><Skeleton height={height} /></div>
      ))}
    </div>
  );
}
