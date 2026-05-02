export type ScheduleDayOption = {
  value: string;
  label: string;
  sublabel: string;
};

/** Next N calendar days for the create flow (local date). */
export function getUpcomingScheduleDays(count = 7): ScheduleDayOption[] {
  const out: ScheduleDayOption[] = [];
  const fmt = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  for (let i = 0; i < count; i += 1) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + i);
    const value = d.toISOString().slice(0, 10);
    const parts = fmt.formatToParts(d);
    const wd = parts.find((p) => p.type === 'weekday')?.value ?? '';
    const mo = parts.find((p) => p.type === 'month')?.value ?? '';
    const day = parts.find((p) => p.type === 'day')?.value ?? '';
    out.push({
      value,
      label: i === 0 ? 'Today' : wd,
      sublabel: `${mo} ${day}`,
    });
  }
  return out;
}

export const TIME_SLOT_LABELS = ['9:00 AM', '11:30 AM', '2:00 PM', '4:30 PM'] as const;
