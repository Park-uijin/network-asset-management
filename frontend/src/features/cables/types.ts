export interface Cable {
  id: string;
  device_a_id: string;
  interface_a: string;
  device_b_id: string;
  interface_b: string;
  cable_type: string;
  status: string;
  color: string | null;
  length_m: number | null;
  label: string | null;
}
