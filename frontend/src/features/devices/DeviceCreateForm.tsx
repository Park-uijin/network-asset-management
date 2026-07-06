import { useEffect, useState } from "react";
import {
  fetchVendors, fetchSites, fetchDeviceModels, fetchRacksBySite, createDevice,
} from "./api";
import type { Vendor, SiteOption } from "./types";
import type { DeviceModelOption, RackOption } from "./api";

interface Props {
  onCreated: () => void;
  onClose: () => void;
}

export function DeviceCreateForm({ onCreated, onClose }: Props) {
  const [vendors, setVendors] = useState([] as Vendor[]);
  const [sites, setSites] = useState([] as SiteOption[]);
  const [models, setModels] = useState([] as DeviceModelOption[]);
  const [racks, setRacks] = useState([] as RackOption[]);

  const [hostname, setHostname] = useState("");
  const [mgmtIp, setMgmtIp] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [modelId, setModelId] = useState("");
  const [siteId, setSiteId] = useState("");
  const [rackId, setRackId] = useState("");
  const [rackUnitPosition, setRackUnitPosition] = useState("1");
  const [rackUnits, setRackUnits] = useState("1");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchVendors().then(setVendors);
    fetchSites().then(setSites);
  }, []);

  useEffect(() => {
    if (vendorId) fetchDeviceModels(vendorId).then(setModels);
  }, [vendorId]);

  useEffect(() => {
    if (siteId) fetchRacksBySite(siteId).then(setRacks);
  }, [siteId]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    createDevice({
      hostname, mgmt_ip: mgmtIp, vendor_id: vendorId,
      device_model_id: modelId || null, site_id: siteId,
      rack_id: rackId || null,
      rack_unit_position: rackId ? Number(rackUnitPosition) : null,
      rack_units: Number(rackUnits),
      device_type: "switch",
    })
      .then(() => {
        onCreated();
        onClose();
      })
      .catch((err) => setError(err.response?.data?.detail ?? "등록 실패"));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-4 grid grid-cols-2 gap-3 rounded border border-slate-200 p-4 dark:border-slate-800 md:grid-cols-4"
    >
      <label className="flex flex-col text-xs text-slate-500">
        Hostname
        <input
          required
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={hostname} onChange={(e) => setHostname(e.target.value)}
        />
      </label>
      <label className="flex flex-col text-xs text-slate-500">
        관리 IP
        <input
          required placeholder="10.10.2.1"
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={mgmtIp} onChange={(e) => setMgmtIp(e.target.value)}
        />
      </label>
      <label className="flex flex-col text-xs text-slate-500">
        Vendor
        <select
          required
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={vendorId} onChange={(e) => setVendorId(e.target.value)}
        >
          <option value="">선택</option>
          {vendors.map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
        </select>
      </label>
      <label className="flex flex-col text-xs text-slate-500">
        Model
        <select
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={modelId} onChange={(e) => setModelId(e.target.value)}
        >
          <option value="">선택 안 함</option>
          {models.map((m) => (<option key={m.id} value={m.id}>{m.model_name}</option>))}
        </select>
      </label>
      <label className="flex flex-col text-xs text-slate-500">
        Site
        <select
          required
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={siteId} onChange={(e) => setSiteId(e.target.value)}
        >
          <option value="">선택</option>
          {sites.map((s) => (<option key={s.id} value={s.id}>{s.code}</option>))}
        </select>
      </label>
      <label className="flex flex-col text-xs text-slate-500">
        Rack
        <select
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={rackId} onChange={(e) => setRackId(e.target.value)}
        >
          <option value="">선택 안 함</option>
          {racks.map((r) => (<option key={r.id} value={r.id}>{r.name}</option>))}
        </select>
      </label>
      <label className="flex flex-col text-xs text-slate-500">
        Rack 위치(U)
        <input
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={rackUnitPosition} onChange={(e) => setRackUnitPosition(e.target.value)}
        />
      </label>
      <label className="flex flex-col text-xs text-slate-500">
        Rack 크기(U)
        <input
          className="mt-1 rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
          value={rackUnits} onChange={(e) => setRackUnits(e.target.value)}
        />
      </label>

      {error ? <p className="col-span-full text-xs text-red-600">{error}</p> : null}

      <div className="col-span-full flex gap-2">
        <button type="submit" className="rounded bg-accent px-3 py-1.5 text-sm text-white">
          등록
        </button>
        <button type="button" onClick={onClose} className="rounded border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700">
          취소
        </button>
      </div>
    </form>
  );
}
