import React from 'react';

/* ── Base Skeleton Pulse ─────────────────────────── */
const Skeleton = ({ className = '', style = {} }) => (
  <div
    className={`animate-pulse rounded-lg bg-[var(--surface-muted)] ${className}`}
    style={style}
  />
);

export const SkeletonText = ({ width = '100%', height = '0.75rem', className = '' }) => (
  <Skeleton className={className} style={{ width, height }} />
);

export const SkeletonCircle = ({ size = 40, className = '' }) => (
  <Skeleton className={`rounded-full shrink-0 ${className}`} style={{ width: size, height: size }} />
);

export const StatsCardSkeleton = () => (
  <div className="bg-[var(--card)] rounded-xl p-5 border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] space-y-3">
    <SkeletonText width="5rem" height="0.6rem" />
    <SkeletonText width="60%" height="1.5rem" />
    <SkeletonText width="40%" height="0.6rem" />
  </div>
);

export const TableRowSkeleton = ({ cols = 5 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="py-3.5 px-4">
        <SkeletonText
          width={i === 0 ? '70%' : i === cols - 1 ? '3rem' : '50%'}
          height="0.7rem"
        />
      </td>
    ))}
  </tr>
);

export const TableSkeleton = ({ rows = 5, cols = 5 }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <TableRowSkeleton key={i} cols={cols} />
    ))}
  </>
);

export const DashboardSkeleton = () => (
  <div className="space-y-5 animate-pulse">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <StatsCardSkeleton key={i} />
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div className="lg:col-span-3 bg-[var(--card)] rounded-xl p-6 border border-[var(--border)] space-y-4">
        <SkeletonText width="40%" height="1rem" />
        <Skeleton style={{ width: '100%', height: 220 }} className="rounded-lg" />
      </div>
      <div className="lg:col-span-2 bg-[var(--card)] rounded-xl p-6 border border-[var(--border)] space-y-4">
        <SkeletonText width="35%" height="1rem" />
        <Skeleton style={{ width: '100%', height: 220 }} className="rounded-lg" />
      </div>
    </div>

    <div className="bg-[var(--card)] rounded-xl p-6 border border-[var(--border)]">
      <SkeletonText width="30%" height="1rem" className="mb-5" />
      <table className="w-full">
        <tbody>
          <TableSkeleton rows={3} cols={4} />
        </tbody>
      </table>
    </div>
  </div>
);

export const ProductGridSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] overflow-hidden animate-pulse"
      >
        <Skeleton style={{ width: '100%', height: 176 }} className="rounded-none" />
        <div className="p-4 space-y-2.5">
          <SkeletonText width="70%" height="0.8rem" />
          <SkeletonText width="40%" height="1rem" />
          <SkeletonText width="50%" height="0.6rem" />
        </div>
      </div>
    ))}
  </div>
);

export const PageTableSkeleton = ({ cols = 5, rows = 6 }) => (
  <div className="bg-[var(--card)] rounded-xl p-5 border border-[var(--border)]">
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="pb-3 pt-2 px-4">
                <SkeletonText width={i === 0 ? '5rem' : '4rem'} height="0.5rem" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="animate-pulse">
          <TableSkeleton rows={rows} cols={cols} />
        </tbody>
      </table>
    </div>
  </div>
);

export const AnalyticsSkeleton = () => (
  <div className="space-y-5 animate-pulse w-full">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCardSkeleton />
      <StatsCardSkeleton />
      <StatsCardSkeleton />
      <StatsCardSkeleton />
    </div>
    <div className="bg-[var(--card)] rounded-xl p-6 border border-[var(--border)] h-[260px]">
      <Skeleton style={{ width: '100%', height: '100%' }} className="rounded-lg" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 bg-[var(--card)] rounded-xl p-6 border border-[var(--border)] h-[300px]">
        <Skeleton style={{ width: '100%', height: '100%' }} className="rounded-lg" />
      </div>
      <div className="bg-[var(--card)] rounded-xl p-6 border border-[var(--border)] h-[300px]">
        <Skeleton style={{ width: '100%', height: '100%' }} className="rounded-lg" />
      </div>
    </div>
  </div>
);

export default Skeleton;
