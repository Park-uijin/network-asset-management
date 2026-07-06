import { api } from "../../lib/api";
import type { ConfigVersion, DiffResult } from "./types";

export const fetchConfigs = (deviceId: string) =>
  api.get(`/devices/${deviceId}/configs`).then((r) => r.data as ConfigVersion[]);

export const fetchDiff = (baseId: string, targetId: string) =>
  api
    .get("/configs/diff", { params: { base_id: baseId, target_id: targetId } })
    .then((r) => r.data as DiffResult);

export const uploadConfig = (deviceId: string, configType: string, content: string) =>
  api.post(`/devices/${deviceId}/configs`, { config_type: configType, content });
