import { api } from "../../lib/api";
import type { RackSummary, RackElevation } from "./types";

export const fetchRacks = () => api.get("/racks").then((r) => r.data as RackSummary[]);

export const fetchRackElevation = (rackId: string) =>
  api.get(`/racks/${rackId}/elevation`).then((r) => r.data as RackElevation);
