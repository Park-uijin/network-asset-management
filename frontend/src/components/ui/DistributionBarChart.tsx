import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, LabelList, ResponsiveContainer,
} from "recharts";

interface Row {
  label: string;
  value: number;
}

interface Props {
  data: Row[];
  colorMap: Map<string, string>;
  isDark: boolean;
}

export function DistributionBarChart({ data, colorMap, isDark }: Props) {
  const gridStroke = isDark ? "#2c2c2a" : "#e1e0d9";
  const tickFill = isDark ? "#c3c2b7" : "#52514e";

  return (
    <ResponsiveContainer width="100%" height={Math.max(140, data.length * 32)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 28, bottom: 4, left: 8 }}>
        <CartesianGrid horizontal={false} stroke={gridStroke} />
        <XAxis type="number" tick={{ fill: tickFill, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="label"
          width={100}
          tick={{ fill: isDark ? "#ffffff" : "#0b0b0b", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip cursor={{ fill: gridStroke }} />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={14} isAnimationActive={false}>
          {data.map((row) => (
            <Cell key={row.label} fill={colorMap.get(row.label) ?? "#898781"} />
          ))}
          <LabelList dataKey="value" position="right" style={{ fill: tickFill, fontSize: 12 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
