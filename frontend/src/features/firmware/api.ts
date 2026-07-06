import { api } from "../../lib/api";
import type { FirmwareCompliance } from "./types";

export const fetchCompliance = () =>
  api.get("/firmware/compliance").then((r) => r.data as FirmwareCompliance[]);
