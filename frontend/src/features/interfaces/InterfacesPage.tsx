import { useEffect, useState } from "react";
import { fetchDeviceOptions } from "../../lib/deviceOptions";
import type { DeviceOption } from "../../lib/deviceOptions";
import { fetchInterfaces } from "./api";
import type { InterfaceItem } from "./types";
import { status } from "../../lib/palette";

function stateColor(value: string): string {
  return value === "up" ? status.good : status.critical;
}

export function InterfacesPage() {
  const [devices, setDevices] = useState([] as DeviceOption[]);
  const [deviceId, setDeviceId] = useState("");
  const [interfaces, setInterfaces] = useState([] as InterfaceItem[]);

  useEffect(() => {
    fetchDeviceOptions().then((rows) => {
      setDevices(rows);
      if (rows.length > 0) setDeviceId(rows[0].id);
    });
  }, []);

  useEffect(() => {
    if (deviceId) fetchInterfaces(deviceId).then(setInterfaces);
  }, [deviceId]);

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Interface 관리</h1>
        <select
          className="rounded border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          value={deviceId} onChange={(e) => setDeviceId(e.target.value)}
        >
          {devices.map((d) => (<option key={d.id} value={d.id}>{d.hostname}</option>))}
        </select>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
            <th className="py-2">이름</th>
            <th className="py-2">Admin</th>
            <th className="py-2">Oper</th>
            <th className="py-2 text-right">속도</th>
            <th className="py-2">설명</th>
          </tr>
        </thead>
        <tbody>
          {interfaces.map((i) => (
            <tr key={i.id} className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 font-mono">{i.name}</td>
              <td className="py-2">
                <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: stateColor(i.admin_status) }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: stateColor(i.admin_status) }} />
                  {i.admin_status}
                </span>
              </td>
              <td className="py-2">
                <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: stateColor(i.oper_status) }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: stateColor(i.oper_status) }} />
                  {i.oper_status}
                </span>
              </td>
              <td className="py-2 text-right tabular-nums text-slate-500">
                {i.speed_mbps ? `${i.speed_mbps} Mbps` : "-"}
              </td>
              <td className="py-2 text-slate-500">{i.description ?? "-"}</td>
            </tr>
          ))}
          {interfaces.length === 0 ? (
            <tr><td colSpan={5} className="py-4 text-center text-slate-400">등록된 인터페이스가 없습니다</td></tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
