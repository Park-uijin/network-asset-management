export interface RackSummary {
  id: string;
  name: string;
  site_id: string;
  unit_capacity: number;
}

export interface RackSlot {
  device_id: string;
  hostname: string;
  vendor: string | null;
  position: number;
  units: number;
  status: string;
}

export interface RackElevation {
  rack_id: string;
  name: string;
  unit_capacity: number;
  slots: RackSlot[];
  overlaps: string[];
}
