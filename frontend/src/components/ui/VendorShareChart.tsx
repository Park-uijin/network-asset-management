import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { buildStableColorMap } from "../../lib/palette";

interface VendorSlice {
  vendor: string;
  count: number;
}

interface Props {
  data: VendorSlice[];
  isDark: boolean;
}

export function VendorShareChart({ data, isDark }: Props) {
  const colorMap = buildStableColorMap(data.map((d) => d.vendor), isDark);
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="vendor"
          innerRadius={56}
          outerRadius={88}
          paddingAngle={2}
          stroke={isDark ? "#1a1a19" : "#fcfcfb"}
          strokeWidth={2}
          isAnimationActive={false}
        >
          {data.map((entry) => (
            <Cell key={entry.vendor} fill={colorMap.get(entry.vendor) ?? "#898781"} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string) => [
            `${value}대 (${total ? Math.round((value / total) * 100) : 0}%)`,
            name,
          ]}
        />
        <Legend verticalAlign="bottom" height={32} />
      </PieChart>
    </ResponsiveContainer>
  );
}
