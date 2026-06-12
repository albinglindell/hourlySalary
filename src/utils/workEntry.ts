export type WorkEntry = {
  hours: number;
  minutes: number;
};

export type WorkMap = Record<string, WorkEntry>;

export const getEntryMinutes = (entry: WorkEntry): number =>
  entry.hours * 60 + entry.minutes;

export const getDayMinutes = (entry: WorkEntry | undefined): number => {
  if (!entry) return 0;
  return getEntryMinutes(entry);
};

export const getMonthMinutes = (work: WorkMap, monthKey: string): number => {
  let total = 0;
  for (const [key, entry] of Object.entries(work)) {
    if (!key.startsWith(monthKey)) continue;
    if (!entry) continue;
    total += getDayMinutes(entry);
  }
  return total;
};

export const formatDuration = (totalMinutes: number): string => {
  if (totalMinutes === 0) return "0m";
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

export const formatEntryDuration = (entry: WorkEntry): string =>
  formatDuration(getEntryMinutes(entry));

export const formatMoney = (amount: number): string =>
  `${Math.round(amount).toLocaleString("sv-SE")} kr`;

export const getEarnings = (totalMinutes: number, hourlyWage: number): number =>
  (totalMinutes / 60) * hourlyWage;

const isWorkEntry = (value: unknown): value is WorkEntry =>
  !!value &&
  typeof value === "object" &&
  typeof (value as WorkEntry).hours === "number" &&
  typeof (value as WorkEntry).minutes === "number";

export const migrateWorkMap = (raw: unknown): WorkMap => {
  if (!raw || typeof raw !== "object") return {};
  const result: WorkMap = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (isWorkEntry(value)) {
      result[key] = { hours: value.hours, minutes: value.minutes };
      continue;
    }
    if (!Array.isArray(value)) continue;
    let totalMinutes = 0;
    for (const item of value) {
      if (!isWorkEntry(item)) continue;
      totalMinutes += getEntryMinutes(item);
    }
    if (totalMinutes > 0) {
      result[key] = {
        hours: Math.floor(totalMinutes / 60),
        minutes: totalMinutes % 60,
      };
    }
  }
  return result;
};
