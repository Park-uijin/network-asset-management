import { useEffect, useState } from "react";
import { fetchGraph } from "./api";
import type { TopologyGraph as TopologyGraphData } from "./types";
import { TopologyGraphView } from "../../components/ui/TopologyGraphView";
import { useIsDark } from "../../hooks/useIsDark";

const EMPTY_GRAPH: TopologyGraphData = { nodes: [], edges: [] };

export function TopologyPage() {
  const isDark = useIsDark();
  const [graph, setGraph] = useState(EMPTY_GRAPH);

  useEffect(() => {
    fetchGraph().then(setGraph);
  }, []);

  return (
    <div className="p-6">
      <h1 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">네트워크 토폴로지</h1>
      <div className="mb-3 flex gap-4 text-xs text-slate-500">
        <span>굵은 실선 = LLDP 자동 발견</span>
        <span>점선 = 수동 등록</span>
      </div>
      <div className="max-w-xl">
        <TopologyGraphView graph={graph} isDark={isDark} />
      </div>
    </div>
  );
}
