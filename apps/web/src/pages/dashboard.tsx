export function DashboardPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Dashboard</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Welcome to OpenFlow. Select a section from the sidebar to get started.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open Incidents" value="3" />
        <StatCard label="Resolved Today" value="1" />
        <StatCard label="SLA Compliance" value="95%" />
        <StatCard label="Avg Resolution" value="4.2h" />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
      <div className="mt-1 text-3xl font-semibold text-slate-900 dark:text-slate-100">{value}</div>
    </div>
  );
}
