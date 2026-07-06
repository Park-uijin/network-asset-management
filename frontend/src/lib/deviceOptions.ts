import { api } from "./api";

export interface DeviceOption {
  id: string;
  hostname: string;
}

export interface InterfaceOption {
  id: string;
  name: string;
}

export const fetchDeviceOptions = () =>
  api.get("/devices", { params: { size: 200 } }).then((r) =>
    (r.data.items as { id: string; hostname: string }[]).map(
      (d) => ({ id: d.id, hostname: d.hostname }) as DeviceOption
    )
  );

export const fetchInterfaceOptions = (deviceId: string) =>
  api.get(`/devices/${deviceId}/interfaces`).then((r) =>
    (r.data as { id: string; name: string }[]).map((i) => ({ id: i.id, name: i.name }) as InterfaceOption)
  );
