import { useEffect, useState } from "react";
import { fetchCompliance } from "./api";
import type { FirmwareCompliance } from "./types";
import { ComplianceBar } from "../../components/ui/ComplianceBar";

export function FirmwarePage() {
  const [rows, setRows] = useState([] as FirmwareCompliance[]);

  useEffect(() => {
    fetchCompliance().then(setRows);
  }, []);

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Firmware / EOL 준수 현황</h1>
      {rows.map((m) => (
        <div key={m.model_id} className="rounded border border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{m.model_name}</p>
              <p className="text-xs text-slate-500">권장 버전: {m.recommended_os_version}</p>
            </div>
            <span className="text-xs text-slate-500">{m.compliant_count}/{m.total_devices}대 준수</span>
          </div>
          <ComplianceBar
            pct={m.total_devices ? Math.round((m.compliant_count / m.total_devices) * 100) : 100}
          />
          {m.non_compliant.length > 0 ? (
            <ul className="mt-2 space-y-1 text-xs text-slate-500">
              {m.non_compliant.map((d) => (
                <li key={d.hostname}>{d.hostname} — 현재 {d.os_version ?? "미확인"}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
      {rows.length === 0 ? (
        <p className="text-sm text-slate-400">
          권장 버전이 지정된 모델이 없습니다. (PUT /firmware/device-models/{"{"}"id"{"}"})
        </p>
      ) : null}
    </div>
  );
}
