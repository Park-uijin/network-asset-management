import { useEffect, useState } from "react";
import { fetchSubnets, fetchVlans } from "./api";
import type { SubnetSummary, VlanItem } from "./types";
import { UtilizationBar } from "../../components/ui/UtilizationBar";

export function IpamPage() {
  const [subnets, setSubnets] = useState([] as SubnetSummary[]);
  const [vlans, setVlans] = useState([] as VlanItem[]);

  useEffect(() => {
    fetchSubnets().then(setSubnets);
    fetchVlans().then(setVlans);
  }, []);

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">서브넷 관리 (IPAM)</h1>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
              <th className="py-2">Subnet</th>
              <th className="py-2">Gateway</th>
              <th className="py-2">사용률</th>
              <th className="py-2 text-right">사용/전체</th>
            </tr>
          </thead>
          <tbody>
            {subnets.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-2 font-mono">{s.subnet}</td>
                <td className="py-2 font-mono text-slate-500">{s.gateway ?? "-"}</td>
                <td className="w-48 py-2"><UtilizationBar pct={s.utilization_pct} /></td>
                <td className="py-2 text-right tabular-nums text-slate-500">{s.used} / {s.usable_hosts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">VLAN 관리</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
              <th className="py-2">VLAN</th>
              <th className="py-2">이름</th>
              <th className="py-2">설명</th>
            </tr>
          </thead>
          <tbody>
            {vlans.map((v) => (
              <tr key={v.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-2 tabular-nums">{v.vlan_number}</td>
                <td className="py-2">{v.name}</td>
                <td className="py-2 text-slate-500">{v.description ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
