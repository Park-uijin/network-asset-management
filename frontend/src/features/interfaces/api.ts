import { api } from "../../lib/api";
import type { InterfaceItem } from "./types";

export const fetchInterfaces = (deviceId: string) =>
  api.get(`/devices/${deviceId}/interfaces`).then((r) => r.data as InterfaceItem[]);
