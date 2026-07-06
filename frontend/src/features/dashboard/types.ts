export interface StatusCounts {
  active: number;
  maintenance: number;
  decommissioned: number;
}

export interface DashboardSummary {
  total_devices: number;
  by_status: StatusCounts;
  total_sites: number;
  total_vendors: number;
}

export interface VendorSlice { vendor: string; count: number }
export interface SiteCount { site: string; count: number }
export interface OsCount { os_version: string; count: number }

export interface EolItem {
  hostname: string;
  model: string;
  eol_date: string;
  days_remaining: number;
}

export interface MaintenanceItem {
  hostname: string;
  maintenance_expiry: string;
  days_remaining: number;
}

export interface RecentDeviceSummary {
  id: string;
  hostname: string;
  vendor: string | null;
  site: string;
  status: string;
}
