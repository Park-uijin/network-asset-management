export interface SubnetSummary {
  id: string;
  subnet: string;
  gateway: string | null;
  description: string | null;
  usable_hosts: number;
  used: number;
  utilization_pct: number;
}

export interface VlanItem {
  id: string;
  site_id: string;
  vlan_number: number;
  name: string;
  description: string | null;
}
