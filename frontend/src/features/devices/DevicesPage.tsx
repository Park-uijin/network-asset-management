import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchDevices } from "./api";
import type { DeviceItem, DeviceFilters } from "./types";
import { DeviceCreateForm } from "./DeviceCreateForm";
import { status } from "../../lib/palette";

function statusChip(s: string) {
  const color = s === "active" ? status.good : s === "maintenance" ? status.warning : status.critical;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color }}>
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {s}
    </span>
  );
}

export function DevicesPage() {
  const [devices, setDevices] = useState([] as DeviceItem[]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({} as DeviceFilters);
  const [showCreate, setShowCreate] = useState(false);

  function reload() {
    fetchDevices(filters).then((res) => {
      setDevices(res.items);
      setTotal(res.total);
    });
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          장비 자산 ({total}대)
        </h1>
        <button
          className="rounded bg-accent px-3 py-1.5 text-sm text-white"
          onClick={() => setShowCreate((v) => !v)}
        >
          {showCreate ? "닫기" : "+ 새 장비 등록"}
        </button>
      </div>

      {showCreate ? <DeviceCreateForm onCreated={reload} onClose={() => setShowCreate(false)} /> : null}

      <div className="flex flex-wrap gap-2">
        <input
          placeholder="hostname 검색"
          className="rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          onChange={(e) => setFilters((f) => ({ ...f, hostname: e.target.value || undefined }))}
        />
        <input
          placeholder="vendor 검색 (cisco 등)"
          className="rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          onChange={(e) => setFilters((f) => ({ ...f, vendor: e.target.value || undefined }))}
        />
        <input
          placeholder="site 검색 (SEL 등)"
          className="rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          onChange={(e) => setFilters((f) => ({ ...f, site: e.target.value || undefined }))}
        />
        <select
          className="rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value || undefined }))}
        >
          <option value="">전체 상태</option>
          <option value="active">active</option>
          <option value="maintenance">maintenance</option>
          <option value="decommissioned">decommissioned</option>
        </select>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
            <th className="py-2">Hostname</th>
            <th className="py-2">Vendor / Model</th>
            <th className="py-2">Mgmt IP</th>
            <th className="py-2">Site / Rack</th>
            <th className="py-2">상태</th>
            <th className="py-2">태그</th>
            <th className="py-2 text-right">Config</th>
          </tr>
        </thead>
        <tbody>
          {devices.map((d) => (
            <tr key={d.id} className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 font-mono">{d.hostname}</td>
              <td className="py-2 text-slate-500">{d.vendor} · {d.model ?? "-"}</td>
              <td className="py-2 font-mono text-slate-500">{d.mgmt_ip}</td>
              <td className="py-2 text-slate-500">{d.site}{d.rack ? ` / ${d.rack}` : ""}</td>
              <td className="py-2">{statusChip(d.status)}</td>
              <td className="py-2 text-xs text-slate-500">{d.tags.join(", ") || "-"}</td>
              <td className="py-2 text-right">
                <Link className="text-xs text-accent underline" to={`/devices/${d.id}/configs`}>
                  이력
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
