import { api } from "../../lib/api";
import type { SubnetSummary, VlanItem } from "./types";

export const fetchSubnets = () => api.get("/ipam/subnets").then((r) => r.data as SubnetSummary[]);
export const fetchVlans = () => api.get("/vlans").then((r) => r.data as VlanItem[]);
export const checkDuplicate = (ip: string) =>
  api.get("/ipam/check-duplicate", { params: { ip } }).then((r) => r.data as { ip: string; duplicate: boolean });
