import { buildStableColorMap } from "../../lib/palette";

interface RackSlot {
  device_id: string;
  hostname: string;
  vendor: string | null;
  position: number;
  units: number;
  status: string;
}

interface Props {
  unitCapacity: number;
  slots: RackSlot[];
  isDark: boolean;
}

const ROW_HEIGHT = 20;

export function RackElevationView({ unitCapacity, slots, isDark }: Props) {
  const colorMap = buildStableColorMap(slots.map((s) => s.vendor ?? "unknown"), isDark);

  return (
    <div
      className="relative rounded border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
      style={{ height: unitCapacity * ROW_HEIGHT }}
    >
      {Array.from({ length: unitCapacity }, (_, i) => {
        const uNumber = unitCapacity - i;
        return (
          <div
            key={uNumber}
            className="absolute left-0 flex w-full items-center border-t border-dashed border-slate-200 pl-8 text-[10px] text-slate-300 dark:border-slate-800 dark:text-slate-700"
            style={{ top: i * ROW_HEIGHT, height: ROW_HEIGHT }}
          >
            U{uNumber}
          </div>
        );
      })}

      {slots.map((slot) => {
        const topRow = unitCapacity - (slot.position + slot.units - 1);
        const color = colorMap.get(slot.vendor ?? "unknown") ?? "#898781";
        return (
          <div
            key={slot.device_id}
            className="absolute left-8 right-2 flex items-center overflow-hidden rounded px-2 text-xs font-medium text-white shadow-sm"
            style={{
              top: (topRow - 1) * ROW_HEIGHT + 1,
              height: slot.units * ROW_HEIGHT - 2,
              backgroundColor: color,
            }}
            title={`${slot.hostname} · U${slot.position}~${slot.position + slot.units - 1}`}
          >
            {slot.hostname}
          </div>
        );
      })}
    </div>
  );
}
