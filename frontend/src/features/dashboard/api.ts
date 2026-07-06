import { api } from "../../lib/api";
import type {
  DashboardSummary, VendorSlice, SiteCount, OsCount, EolItem, MaintenanceItem, RecentDeviceSummary,
} from "./types";

export const fetchSummary = () =>
  api.get("/dashboard/summary").then((r) => r.data as DashboardSummary);

export const fetchVendorDistribution = () =>
  api.get("/dashboard/vendor-distribution").then((r) => r.data as VendorSlice[]);

export const fetchSiteDistribution = () =>
  api.get("/dashboard/site-distribution").then((r) => r.data as SiteCount[]);

export const fetchOsDistribution = () =>
  api.get("/dashboard/os-distribution").then((r) => r.data as OsCount[]);

export const fetchEolUpcoming = () =>
  api.get("/dashboard/eol-upcoming").then((r) => r.data as EolItem[]);

export const fetchMaintenanceExpiring = () =>
  api.get("/dashboard/maintenance-expiring").then((r) => r.data as MaintenanceItem[]);

export const fetchRecentDevices = () =>
  api.get("/dashboard/recent-devices", { params: { limit: 5 } }).then((r) => r.data as RecentDeviceSummary[]);
