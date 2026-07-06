import { api } from "../../lib/api";
import type { Cable } from "./types";

export const fetchCables = () => api.get("/cables").then((r) => r.data as Cable[]);

export const createCable = (payload: {
  interface_a_id: string; interface_b_id: string; cable_type: string;
  color?: string; length_m?: number; label?: string;
}) => api.post("/cables", payload).then((r) => r.data as Cable);

export const disconnectCable = (id: string) => api.delete(`/cables/${id}`);
