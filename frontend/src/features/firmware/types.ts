export interface NonCompliantDevice {
  hostname: string;
  os_version: string | null;
}

export interface FirmwareCompliance {
  model_id: string;
  model_name: string;
  recommended_os_version: string;
  total_devices: number;
  compliant_count: number;
  non_compliant: NonCompliantDevice[];
}
