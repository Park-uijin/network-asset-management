import { useEffect, useState } from "react";
import { fetchRacks, fetchRackElevation } from "./api";
import type { RackSummary, RackElevation } from "./types";
import { RackElevationView } from "../../components/ui/RackElevationView";
import { useIsDark } from "../../hooks/useIsDark";

export function RackPage() {
  const isDark = useIsDark();
  const [racks, setRacks] = useState([] as RackSummary[]);
  const [selectedId, setSelectedId] = useState("");
  const [elevation, setElevation] = useState(null as RackElevation | null);

  useEffect(() => {
    fetchRacks().then((rows) => {
      setRacks(rows);
      if (rows.length > 0) setSelectedId(rows[0].id);
    });
  }, []);

  useEffect(() => {
    if (selectedId) fetchRackElevation(selectedId).then(setElevation);
  }, [selectedId]);

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Rack View</h1>
        <select
          className="rounded border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {racks.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      {elevation ? (
        <div className="max-w-xs">
          {elevation.overlaps.length > 0 ? (
            <p className="mb-2 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs text-amber-700">
              배치 중복 경고: {elevation.overlaps.join(", ")}
            </p>
          ) : null}
          <RackElevationView
            unitCapacity={elevation.unit_capacity}
            slots={elevation.slots}
            isDark={isDark}
          />
        </div>
      ) : null}
    </div>
  );
}
