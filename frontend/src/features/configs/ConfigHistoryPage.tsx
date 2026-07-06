import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchConfigs, fetchDiff } from "./api";
import type { ConfigVersion } from "./types";
import { DiffViewer } from "../../components/ui/DiffViewer";

export function ConfigHistoryPage() {
  const { deviceId = "" } = useParams();
  const [configs, setConfigs] = useState([] as ConfigVersion[]);
  const [selected, setSelected] = useState([] as string[]);
  const [diffLines, setDiffLines] = useState([] as string[]);

  useEffect(() => {
    fetchConfigs(deviceId).then(setConfigs);
  }, [deviceId]);

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      return next.slice(-2);
    });
  }

  useEffect(() => {
    if (selected.length === 2) {
      fetchDiff(selected[0], selected[1]).then((d) => setDiffLines(d.lines));
    }
  }, [selected]);

  return (
    <div className="space-y-4 p-6">
      <Link to="/devices" className="text-xs text-accent underline">← 장비 목록으로</Link>
      <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Config 이력</h1>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
            <th className="py-2">버전</th>
            <th className="py-2">유형</th>
            <th className="py-2">출처</th>
            <th className="py-2">업로드 시각</th>
            <th className="py-2 text-right">비교 선택</th>
          </tr>
        </thead>
        <tbody>
          {configs.map((c) => (
            <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 tabular-nums">v{c.version_no}</td>
              <td className="py-2">{c.config_type}</td>
              <td className="py-2">
                <span className="rounded border border-slate-200 px-1.5 py-0.5 font-mono text-xs text-slate-500 dark:border-slate-700">
                  {c.source === "netmiko_pull" ? "Netmiko" : "수동 업로드"}
                </span>
              </td>
              <td className="py-2 text-slate-500">{new Date(c.uploaded_at).toLocaleString()}</td>
              <td className="py-2 text-right">
                <input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggleSelect(c.id)} />
              </td>
            </tr>
          ))}
          {configs.length === 0 ? (
            <tr><td colSpan={5} className="py-4 text-center text-slate-400">등록된 Config가 없습니다</td></tr>
          ) : null}
        </tbody>
      </table>

      {diffLines.length > 0 ? <DiffViewer lines={diffLines} /> : null}
    </div>
  );
}
