import { useEffect, useState } from "react";
import {
  fetchSummary, fetchVendorDistribution, fetchSiteDistribution, fetchOsDistribution,
  fetchEolUpcoming, fetchMaintenanceExpiring, fetchRecentDevices,
} from "./api";
import type {
  DashboardSummary, VendorSlice, SiteCount, OsCount, EolItem, MaintenanceItem, RecentDeviceSummary,
} from "./types";
import { StatCard } from "../../components/ui/StatCard";
import { VendorShareChart } from "../../components/ui/VendorShareChart";
import { DistributionBarChart } from "../../components/ui/DistributionBarChart";
import { buildStableColorMap, status } from "../../lib/palette";
import { useIsDark } from "../../hooks/useIsDark";

function formatDaysRemaining(days: number): string {
  return days < 0 ? `${-days}일 경과` : `D-${days}`;
}

export function DashboardPage() {
  const isDark = useIsDark();
  const [summary, setSummary] = useState(null as DashboardSummary | null);
  const [vendors, setVendors] = useState([] as VendorSlice[]);
  const [sites, setSites] = useState([] as SiteCount[]);
  const [osVersions, setOsVersions] = useState([] as OsCount[]);
  const [eol, setEol] = useState([] as EolItem[]);
  const [maintenance, setMaintenance] = useState([] as MaintenanceItem[]);
  const [recent, setRecent] = useState([] as RecentDeviceSummary[]);

  useEffect(() => {
    fetchSummary().then(setSummary);
    fetchVendorDistribution().then(setVendors);
    fetchSiteDistribution().then(setSites);
    fetchOsDistribution().then(setOsVersions);
    fetchEolUpcoming().then(setEol);
    fetchMaintenanceExpiring().then(setMaintenance);
    fetchRecentDevices().then(setRecent);
  }, []);

  const siteColorMap = buildStableColorMap(sites.map((s) => s.site), isDark);
  const osColorMap = buildStableColorMap(osVersions.map((o) => o.os_version), isDark);

  return (
    <div className="space-y-8 p-6">
      <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">운영 현황판</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="전체 장비" value={summary?.total_devices ?? 0} />
        <StatCard label="운영중" value={summary?.by_status.active ?? 0} accentColor={status.good} />
        <StatCard label="점검중" value={summary?.by_status.maintenance ?? 0} accentColor={status.warning} />
        <StatCard label="폐기" value={summary?.by_status.decommissioned ?? 0} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Vendor 비율</h3>
          <VendorShareChart data={vendors} isDark={isDark} />
        </section>
        <section className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Site별 장비 수</h3>
          <DistributionBarChart
            data={sites.map((s) => ({ label: s.site, value: s.count }))}
            colorMap={siteColorMap}
            isDark={isDark}
          />
        </section>
        <section className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">OS Version 분포</h3>
          <DistributionBarChart
            data={osVersions.map((o) => ({ label: o.os_version, value: o.count }))}
            colorMap={osColorMap}
            isDark={isDark}
          />
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            EOL/EOS 임박 (6개월 이내)
          </h3>
          <ul className="space-y-2 text-sm">
            {eol.map((item) => (
              <li key={item.hostname} className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span>{item.hostname} · {item.model}</span>
                <span className="tabular-nums text-slate-500">{formatDaysRemaining(item.days_remaining)}</span>
              </li>
            ))}
            {eol.length === 0 ? <li className="text-slate-400">임박한 장비가 없습니다</li> : null}
          </ul>
        </section>
        <section className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            유지보수 만료 임박 (90일 이내)
          </h3>
          <ul className="space-y-2 text-sm">
            {maintenance.map((item) => (
              <li key={item.hostname} className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span>{item.hostname}</span>
                <span className="tabular-nums text-slate-500">{formatDaysRemaining(item.days_remaining)}</span>
              </li>
            ))}
            {maintenance.length === 0 ? <li className="text-slate-400">임박한 계약이 없습니다</li> : null}
          </ul>
        </section>
      </div>

      <section className="rounded border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">최근 등록 장비</h3>
        <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
          {recent.map((d) => (
            <li key={d.id} className="flex justify-between py-2">
              <span>{d.hostname}</span>
              <span className="text-slate-500">{d.vendor ?? "-"} · {d.site}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
