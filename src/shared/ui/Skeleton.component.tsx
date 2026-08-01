export function Skeleton({ height = 16, width = '100%' }: { height?: number; width?: number | string }) {
  return <span className="skeleton" style={{ height, width, display: 'block' }} aria-hidden />;
}

export function CardSkeleton() {
  return (
    <div className="card" aria-busy="true">
      <Skeleton height={20} width="40%" />
      <div style={{ height: 12 }} />
      <Skeleton height={14} width="80%" />
      <div style={{ height: 8 }} />
      <Skeleton height={14} width="60%" />
      <div style={{ height: 16 }} />
      <Skeleton height={36} width="100%" />
    </div>
  );
}
