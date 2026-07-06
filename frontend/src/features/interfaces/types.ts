export interface InterfaceItem {
  id: string;
  device_id: string;
  name: string;
  if_type: string | null;
  speed_mbps: number | null;
  mac_address: string | null;
  admin_status: string;
  oper_status: string;
  vlan_id: string | null;
  description: string | null;
}
