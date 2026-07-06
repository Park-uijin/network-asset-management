import { buildStableColorMap } from "../../lib/palette";

interface GraphNode {
  id: string;
  hostname: string;
  vendor: string | null;
}

interface GraphEdge {
  source: string;
  target: string;
  discovered_via: string;
  link_type: string;
}

interface Props {
  graph: { nodes: GraphNode[]; edges: GraphEdge[] };
  isDark: boolean;
}

interface Position {
  x: number;
  y: number;
}

export function TopologyGraphView({ graph, isDark }: Props) {
  const size = 460;
  const center = size / 2;
  const radius = size / 2 - 60;
  const colorMap = buildStableColorMap(graph.nodes.map((n) => n.vendor ?? "unknown"), isDark);

  const positions = new Map<string, Position>();
  graph.nodes.forEach((node, i) => {
    const angle = (i / Math.max(graph.nodes.length, 1)) * 2 * Math.PI;
    positions.set(node.id, {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    });
  });

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${size} ${size}`}
      className="rounded border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {graph.edges.map((edge, i) => {
        const a = positions.get(edge.source);
        const b = positions.get(edge.target);
        if (!a || !b) return null;
        return (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={edge.discovered_via === "lldp" ? "#4a3aa7" : "#898781"}
            strokeWidth={edge.discovered_via === "lldp" ? 2 : 1.5}
            strokeDasharray={edge.discovered_via === "manual" ? "4 3" : undefined}
          />
        );
      })}
      {graph.nodes.map((node) => {
        const pos = positions.get(node.id);
        if (!pos) return null;
        const color = colorMap.get(node.vendor ?? "unknown") ?? "#898781";
        return (
          <g key={node.id}>
            <circle
              cx={pos.x}
              cy={pos.y}
              r={10}
              fill={color}
              stroke={isDark ? "#1a1a19" : "#fcfcfb"}
              strokeWidth={2}
            />
            <text
              x={pos.x}
              y={pos.y + 22}
              textAnchor="middle"
              fontSize={10}
              fill={isDark ? "#c3c2b7" : "#52514e"}
            >
              {node.hostname}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
