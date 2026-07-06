interface Props {
  label: string;
  value: number;
  accentColor?: string;
}

export function StatCard({ label, value, accentColor }: Props) {
  return (
    <div className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <p className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p
        className="mt-2 text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50"
        style={accentColor ? { color: accentColor } : undefined}
      >
        {value.toLocaleString()}
      </p>
    </div>
  );
}
