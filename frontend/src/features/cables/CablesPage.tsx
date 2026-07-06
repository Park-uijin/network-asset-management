import { useEffect, useState } from "react";
import { fetchDeviceOptions, fetchInterfaceOptions } from "../../lib/deviceOptions";
import type { DeviceOption, InterfaceOption } from "../../lib/deviceOptions";
import { fetchCables, createCable, disconnectCable } from "./api";
import type { Cable } from "./types";

const CABLE_TYPE_LABELS: Record<string, string> = {
  "cat5e": "Cat5e", "cat6": "Cat6", "cat6a": "Cat6a", "cat7": "Cat7",
  "multimode-fiber": "광(멀티모드)", "singlemode-fiber": "광(싱글모드)",
  "dac-passive": "DAC(패시브)", "dac-active": "DAC(액티브)", "console": "콘솔(롤오버)",
};

export function CablesPage() {
  const [devices, setDevices] = useState([] as DeviceOption[]);
  const [cables, setCables] = useState([] as Cable[]);

  const [deviceAId, setDeviceAId] = useState("");
  const [deviceBId, setDeviceBId] = useState("");
  const [interfacesA, setInterfacesA] = useState([] as InterfaceOption[]);
  const [interfacesB, setInterfacesB] = useState([] as InterfaceOption[]);
  const [interfaceAId, setInterfaceAId] = useState("");
  const [interfaceBId, setInterfaceBId] = useState("");
  const [cableType, setCableType] = useState("cat6");
  const [lengthM, setLengthM] = useState("");
  const [error, setError] = useState("");

  function reload() {
    fetchCables().then(setCables);
  }

  useEffect(() => {
    fetchDeviceOptions().then(setDevices);
    reload();
  }, []);

  useEffect(() => {
    if (deviceAId) fetchInterfaceOptions(deviceAId).then(setInterfacesA);
  }, [deviceAId]);

  useEffect(() => {
    if (deviceBId) fetchInterfaceOptions(deviceBId).then(setInterfacesB);
  }, [deviceBId]);

  function handleSubmit() {
    setError("");
    createCable({
      interface_a_id: interfaceAId, interface_b_id: interfaceBId, cable_type: cableType,
      length_m: lengthM ? Number(lengthM) : undefined,
    })
      .then(() => reload())
      .catch((err) => setError(err.response?.data?.detail ?? "등록 실패"));
  }

  function handleDisconnect(id: string) {
    disconnectCable(id).then(() => reload());
  }

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Cable / Connection 관리</h1>

      <div className="flex flex-wrap items-end gap-3 rounded border border-slate-200 p-4 dark:border-slate-800">
        <label className="flex flex-col text-xs text-slate-500">
          장비 A
          <select
            className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            value={deviceAId} onChange={(e) => setDeviceAId(e.target.value)}
          >
            <option value="">선택</option>
            {devices.map((d) => (<option key={d.id} value={d.id}>{d.hostname}</option>))}
          </select>
        </label>
        <label className="flex flex-col text-xs text-slate-500">
          포트 A
          <select
            className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            value={interfaceAId} onChange={(e) => setInterfaceAId(e.target.value)}
          >
            <option value="">선택</option>
            {interfacesA.map((i) => (<option key={i.id} value={i.id}>{i.name}</option>))}
          </select>
        </label>
        <span className="pb-2 text-slate-400">↔</span>
        <label className="flex flex-col text-xs text-slate-500">
          장비 B
          <select
            className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            value={deviceBId} onChange={(e) => setDeviceBId(e.target.value)}
          >
            <option value="">선택</option>
            {devices.map((d) => (<option key={d.id} value={d.id}>{d.hostname}</option>))}
          </select>
        </label>
        <label className="flex flex-col text-xs text-slate-500">
          포트 B
          <select
            className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            value={interfaceBId} onChange={(e) => setInterfaceBId(e.target.value)}
          >
            <option value="">선택</option>
            {interfacesB.map((i) => (<option key={i.id} value={i.id}>{i.name}</option>))}
          </select>
        </label>
        <label className="flex flex-col text-xs text-slate-500">
          케이블 종류
          <select
            className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            value={cableType} onChange={(e) => setCableType(e.target.value)}
          >
            {Object.entries(CABLE_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-xs text-slate-500">
          길이(m)
          <input
            className="mt-1 w-20 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            value={lengthM} onChange={(e) => setLengthM(e.target.value)}
          />
        </label>
        <button className="rounded bg-accent px-3 py-1.5 text-sm text-white" onClick={handleSubmit}>
          케이블 등록
        </button>
      </div>

      {error ? <p className="text-xs text-red-600">{error}</p> : null}

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800">
            <th className="py-2">연결</th>
            <th className="py-2">종류</th>
            <th className="py-2">길이</th>
            <th className="py-2">상태</th>
            <th className="py-2 text-right">동작</th>
          </tr>
        </thead>
        <tbody>
          {cables.map((c) => (
            <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 font-mono text-xs">{c.interface_a} ↔ {c.interface_b}</td>
              <td className="py-2">{CABLE_TYPE_LABELS[c.cable_type] ?? c.cable_type}</td>
              <td className="py-2 tabular-nums">{c.length_m ? `${c.length_m}m` : "-"}</td>
              <td className="py-2">{c.status}</td>
              <td className="py-2 text-right">
                {c.status === "connected" ? (
                  <button className="text-xs text-red-600 underline" onClick={() => handleDisconnect(c.id)}>
                    연결 해제
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
