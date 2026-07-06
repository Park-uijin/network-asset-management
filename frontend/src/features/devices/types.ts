export interface DeviceItem {
  id: string;
  hostname: string;
  mgmt_ip: string;
  loopback_ip: string | null;
  os_version: string | null;
  device_type: string;
  status: string;
  vendor: string | null;
  vendor_id: string;
  model: string | null;
  site: string;
  site_id: string;
  rack: string | null;
  rack_unit_position: number | null;
  rack_units: number;
  maintenance_expiry: string | null;
  tags: string[];
}

export interface DeviceListResponse {
  items: DeviceItem[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface DeviceFilters {
  hostname?: string;
  vendor?: string;
  site?: string;
  status?: string;
}

export interface Vendor {
  id: string;
  name: string;
}

export interface SiteOption {
  id: string;
  code: string;
  name: string;
}
