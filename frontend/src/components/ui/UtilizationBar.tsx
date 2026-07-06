import { status } from "../../lib/palette";

interface Props {
  pct: number;
}

function colorFor(pct: number): string {
  if (pct >= 90) return status.critical;
  if (pct >= 70) return status.warning;
  return status.good;
}

export function UtilizationBar({ pct }: Props) {
  const color = colorFor(pct);
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-10 shrink-0 text-right text-xs tabular-nums text-slate-500">{pct}%</span>
    </div>
  );
}
