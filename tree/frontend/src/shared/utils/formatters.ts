const PLACEHOLDER = "Not Set";

export const format_date = (value: string | null | undefined): string => {
  if (!value) return PLACEHOLDER;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return PLACEHOLDER;
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(date);
};

export const format_number = (value: number | null | undefined): string =>
  typeof value === "number" && Number.isFinite(value) ? new Intl.NumberFormat("en-US").format(value) : PLACEHOLDER;

export const format_minutes = (value: number | null | undefined): string => {
  if (typeof value !== "number" || !Number.isFinite(value)) return PLACEHOLDER;
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
};

export const format_seconds = (value: number | null | undefined): string =>
  typeof value === "number" && Number.isFinite(value) ? `${value} sec` : PLACEHOLDER;

export const format_text_value = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined || value === "") return PLACEHOLDER;
  return String(value);
};

export const initials_of = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
