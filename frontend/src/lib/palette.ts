export const categorical = {
  light: ["#2a78d6", "#1baf7a", "#eda100", "#008300", "#4a3aa7", "#e34948", "#e87ba4", "#eb6834"],
  dark: ["#3987e5", "#199e70", "#c98500", "#008300", "#9085e9", "#e66767", "#d55181", "#d95926"],
};

export const status = {
  good: "#0ca30c",
  warning: "#fab219",
  serious: "#ec835a",
  critical: "#d03b3b",
};

export function buildStableColorMap(keys: string[], isDark: boolean): Map<string, string> {
  const colors = isDark ? categorical.dark : categorical.light;
  const sorted = [...new Set(keys)].sort();
  const map = new Map<string, string>();
  sorted.forEach((key, i) => map.set(key, colors[i % colors.length]));
  return map;
}
