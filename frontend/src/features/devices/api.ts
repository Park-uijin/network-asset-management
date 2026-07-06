import { api } from "../../lib/api";
import type { DeviceListResponse, DeviceFilters, Vendor, SiteOption } from "./types";

export const fetchDevices = (filters: DeviceFilters) =>
  api.get("/devices", { params: { ...filters, size: 50 } }).then((r) => r.data as DeviceListResponse);

export const fetchVendors = () => api.get("/meta/vendors").then((r) => r.data as Vendor[]);
export const fetchSites = () => api.get("/meta/sites").then((r) => r.data as SiteOption[]);

export interface DeviceModelOption {
  id: string;
  model_name: string;
}
export const fetchDeviceModels = (vendorId: string) =>
  api.get("/meta/device-models", { params: { vendor_id: vendorId } }).then((r) => r.data as DeviceModelOption[]);

export interface RackOption {
  id: string;
  name: string;
  unit_capacity: number;
}
export const fetchRacksBySite = (siteId: string) =>
  api.get("/meta/racks", { params: { site_id: siteId } }).then((r) => r.data as RackOption[]);

export const createDevice = (payload: Record<string, unknown>) =>
  api.post("/devices", payload).then((r) => r.data);
