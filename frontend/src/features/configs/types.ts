export interface ConfigVersion {
  id: string;
  device_id: string;
  config_type: string;
  version_no: number;
  content_hash: string;
  file_size: number;
  source: string;
  uploaded_at: string;
}

export interface DiffResult {
  lines: string[];
}
