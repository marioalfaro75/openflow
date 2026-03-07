import {
  useReportSummary,
  useReportByPriority,
  useReportByCategory,
  useMTTRTrend,
  useSLACompliance,
} from '../hooks/use-reports.js';

export function ReportsPage() {
  const summary = useReportSummary();
  const byPriority = useReportByPriority();
  const byCategory = useReportByCategory();
  const mttrTrend = useMTTRTrend();
  const slaCompliance = useSLACompliance();

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Reports</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Operational metrics and incident analytics
        </p>
      </div>

      {/* Summary Stats Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Open Incidents"
          value={summary.data?.openIncidents}
          isLoading={summary.isLoading}
        />
        <SummaryCard
          label="Resolved This Week"
          value={summary.data?.resolvedThisWeek}
          isLoading={summary.isLoading}
        />
        <SummaryCard
          label="Avg Resolution Time"
          value={summary.data?.avgResolutionHours != null ? `${summary.data.avgResolutionHours.toFixed(1)}h` : undefined}
          isLoading={summary.isLoading}
        />
        <SummaryCard
          label="SLA Compliance Rate"
          value={summary.data?.slaCompliancePercent != null ? `${summary.data.slaCompliancePercent.toFixed(1)}%` : undefined}
          isLoading={summary.isLoading}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Open Incidents by Priority */}
        <ChartCard title="Open Incidents by Priority" isLoading={byPriority.isLoading}>
          {byPriority.data?.data && (
            <PriorityBarChart data={byPriority.data.data} />
          )}
        </ChartCard>

        {/* Open Incidents by Category */}
        <ChartCard title="Open Incidents by Category" isLoading={byCategory.isLoading}>
          {byCategory.data?.data && (
            <CategoryBarChart data={byCategory.data.data} />
          )}
        </ChartCard>
      </div>

      {/* MTTR Trend & SLA Compliance */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* MTTR Trend */}
        <ChartCard title="MTTR Trend (Last 7 Days)" isLoading={mttrTrend.isLoading}>
          {mttrTrend.data?.data && (
            <MTTRBarChart data={mttrTrend.data.data} />
          )}
        </ChartCard>

        {/* SLA Compliance */}
        <ChartCard title="SLA Compliance" isLoading={slaCompliance.isLoading}>
          {slaCompliance.data && (
            <SLAGauge met={slaCompliance.data.met} breached={slaCompliance.data.breached} total={slaCompliance.data.total} />
          )}
        </ChartCard>
      </div>
    </div>
  );
}

/* ---------- Atoms ---------- */

function SummaryCard({
  label,
  value,
  isLoading,
}: {
  label: string;
  value: string | number | undefined;
  isLoading: boolean;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
      {isLoading ? (
        <div className="mt-2 h-8 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      ) : (
        <div className="mt-1 text-3xl font-semibold text-slate-900 dark:text-slate-100">
          {value ?? '--'}
        </div>
      )}
    </div>
  );
}

function ChartCard({
  title,
  isLoading,
  children,
}: {
  title: string;
  isLoading: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300">{title}</h2>
      <div className="mt-4">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-6 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            ))}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

/* ---------- Chart Components ---------- */

const PRIORITY_COLORS: Record<string, string> = {
  P1: 'bg-red-500',
  P2: 'bg-orange-500',
  P3: 'bg-yellow-500',
  P4: 'bg-blue-500',
};

function PriorityBarChart({ data }: { data: { priority: string; count: number }[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.priority} className="flex items-center gap-3">
          <span className="w-8 shrink-0 text-sm font-medium text-slate-600 dark:text-slate-400">
            {item.priority}
          </span>
          <div className="flex-1">
            <div className="h-6 rounded-md bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-6 rounded-md ${PRIORITY_COLORS[item.priority] ?? 'bg-slate-400'} transition-all duration-500`}
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
          <span className="w-10 shrink-0 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}

const CATEGORY_COLORS: Record<string, string> = {
  Hardware: 'bg-indigo-500',
  Software: 'bg-violet-500',
  Network: 'bg-cyan-500',
  Access: 'bg-amber-500',
  Other: 'bg-slate-400',
};

function CategoryBarChart({ data }: { data: { category: string; count: number }[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.category} className="flex items-center gap-3">
          <span className="w-20 shrink-0 truncate text-sm text-slate-600 dark:text-slate-400">
            {item.category}
          </span>
          <div className="flex-1">
            <div className="h-6 rounded-md bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-6 rounded-md ${CATEGORY_COLORS[item.category] ?? 'bg-slate-400'} transition-all duration-500`}
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
          <span className="w-10 shrink-0 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}

function MTTRBarChart({ data }: { data: { date: string; hours: number }[] }) {
  const maxHours = Math.max(...data.map((d) => d.hours), 1);

  return (
    <div className="flex items-end gap-2" style={{ height: 160 }}>
      {data.map((item) => {
        const pct = (item.hours / maxHours) * 100;
        const dateLabel = new Date(item.date).toLocaleDateString(undefined, {
          weekday: 'short',
        });

        return (
          <div key={item.date} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {item.hours.toFixed(1)}h
            </span>
            <div className="relative w-full flex-1">
              <div
                className="absolute bottom-0 w-full rounded-t-md bg-indigo-500 transition-all duration-500"
                style={{ height: `${pct}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-500">{dateLabel}</span>
          </div>
        );
      })}
    </div>
  );
}

function SLAGauge({
  met,
  breached,
  total,
}: {
  met: number;
  breached: number;
  total: number;
}) {
  const pctMet = total > 0 ? (met / total) * 100 : 0;
  const pctBreached = total > 0 ? (breached / total) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="h-6 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="flex h-full">
          <div
            className="bg-emerald-500 transition-all duration-500"
            style={{ width: `${pctMet}%` }}
          />
          <div
            className="bg-red-500 transition-all duration-500"
            style={{ width: `${pctBreached}%` }}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-emerald-500" />
          <span className="text-slate-600 dark:text-slate-400">
            Met: {met} ({pctMet.toFixed(1)}%)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-red-500" />
          <span className="text-slate-600 dark:text-slate-400">
            Breached: {breached} ({pctBreached.toFixed(1)}%)
          </span>
        </div>
      </div>

      <div className="text-center text-lg font-semibold text-slate-800 dark:text-slate-200">
        {pctMet.toFixed(1)}% SLA Compliance
      </div>
    </div>
  );
}
