import { api } from "../../lib/api";
import type { TopologyGraph } from "./types";

export const fetchGraph = (siteId?: string) =>
  api
    .get("/topology/graph", { params: siteId ? { site_id: siteId } : {} })
    .then((r) => r.data as TopologyGraph);
