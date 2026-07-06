import { status } from "../../lib/palette";

interface Props {
  lines: string[];
}

function lineColor(line: string): string | undefined {
  if (line.startsWith("+") && !line.startsWith("+++")) return status.good;
  if (line.startsWith("-") && !line.startsWith("---")) return status.critical;
  return undefined;
}

export function DiffViewer({ lines }: Props) {
  return (
    <pre className="overflow-x-auto rounded bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-300">
      {lines.map((line, i) => (
        <div key={i} style={{ color: lineColor(line) }}>{line || " "}</div>
      ))}
    </pre>
  );
}
