import type { ElapsedBreakdown, MilestoneInfo } from '../types';

export const DEFAULT_START_DATE = '2024-06-15';

const MS_PER_DAY = 86_400_000;

export function parseDateKey(dateKey: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) {
    return { year: 2024, month: 6, day: 15 };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { year: 2024, month: 6, day: 15 };
  }
  return { year, month, day };
}

export function isValidDateKey(dateKey: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dateFromKey(dateKey: string): Date {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

/**
 * Adds `days` calendar days to a YYYY-MM-DD key using UTC noon to avoid DST drift.
 */
export function addDaysToKey(dateKey: string, days: number): string {
  const { year, month, day } = parseDateKey(dateKey);
  const utc = Date.UTC(year, month - 1, day + days);
  const d = new Date(utc);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

/**
 * Exact difference in calendar days (toKey - fromKey) immune to DST transitions.
 */
export function diffCalendarDays(fromKey: string, toKey: string): number {
  const a = parseDateKey(fromKey);
  const b = parseDateKey(toKey);
  const utcA = Date.UTC(a.year, a.month - 1, a.day);
  const utcB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((utcB - utcA) / MS_PER_DAY);
}

export function getDateKeyForDayNumber(startDateKey: string, dayNumber: number): string {
  return addDaysToKey(startDateKey, Math.max(0, dayNumber - 1));
}

export function formatLongDate(dateKey: string): string {
  const d = dateFromKey(dateKey);
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateKey: string): string {
  const d = dateFromKey(dateKey);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatWeekday(dateKey: string): string {
  const d = dateFromKey(dateKey);
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

export function computeElapsedBreakdown(startDateKey: string, now: Date): ElapsedBreakdown {
  const { year: sy, month: sm, day: sd } = parseDateKey(startDateKey);
  const startLocal = new Date(sy, sm - 1, sd, 0, 0, 0, 0);
  const todayKey = toDateKey(now);
  const totalElapsedDays = Math.max(0, diffCalendarDays(startDateKey, todayKey));
  const inclusiveDayCount = totalElapsedDays + 1;

  if (now.getTime() < startLocal.getTime()) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalElapsedDays: 0,
      inclusiveDayCount: 1,
    };
  }

  let years = now.getFullYear() - sy;
  let months = now.getMonth() - (sm - 1);
  let days = now.getDate() - sd;

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    totalElapsedDays,
    inclusiveDayCount,
  };
}

export function getChapterForDay(dayNumber: number): 1 | 2 | 3 | 4 {
  if (dayNumber <= 365) return 1;
  if (dayNumber <= 730) return 2;
  if (dayNumber <= 1095) return 3;
  return 4;
}

export function getChapterLabel(chapter: 1 | 2 | 3 | 4): string {
  switch (chapter) {
    case 1:
      return 'Year One · Golden Beginnings';
    case 2:
      return 'Year Two · Rose-Gold Bloom';
    case 3:
      return 'Year Three · Starlight Crown';
    default:
      return 'Year Four · Radiant Canopy';
  }
}

export function getRelativeDistanceLabel(dayNumber: number, totalDays: number): string {
  const diff = totalDays - dayNumber;
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 30) return `${diff} days ago`;
  const months = Math.floor(diff / 30.4375);
  if (months < 12) return months === 1 ? '1 month ago' : `${months} months ago`;
  const years = Math.floor(diff / 365.25);
  const remMonths = Math.floor((diff - years * 365.25) / 30.4375);
  if (remMonths === 0) return years === 1 ? '1 year ago' : `${years} years ago`;
  return `${years}y ${remMonths}m ago`;
}

export function generateMilestones(
  startDateKey: string,
  totalDays: number,
  options?: { partnerBirthday?: string; firstKissDate?: string; partnerShortName?: string }
): MilestoneInfo[] {
  const items: MilestoneInfo[] = [];
  const seenDays = new Set<number>();
  const birthdayMmDd = options?.partnerBirthday ?? '02-02';
  const firstKissDate = options?.firstKissDate ?? '2025-03-27';
  const shortName = options?.partnerShortName ?? 'Durga';

  const push = (info: MilestoneInfo) => {
    if (info.dayNumber < 1 || info.dayNumber > totalDays) return;
    if (seenDays.has(info.dayNumber)) return;
    seenDays.add(info.dayNumber);
    items.push(info);
  };

  push({
    id: 'origin',
    dayNumber: 1,
    dateKey: startDateKey,
    label: 'The Day It All Began',
    subtitle: 'First leaf on our tree',
    kind: 'origin',
  });

  // First Kiss — special rose-gold lantern leaf
  if (isValidDateKey(firstKissDate)) {
    const kissDay = diffCalendarDays(startDateKey, firstKissDate) + 1;
    push({
      id: 'first-kiss',
      dayNumber: kissDay,
      dateKey: firstKissDate,
      label: 'Our First Kiss',
      subtitle: 'A rose-gold lantern hanging in the canopy',
      kind: 'special',
    });
  }

  // Month 6 & Yearly anniversaries
  const { year: sy, month: sm, day: sd } = parseDateKey(startDateKey);
  const halfYear = new Date(sy, sm - 1 + 6, sd);
  const halfYearKey = toDateKey(halfYear);
  const halfDayNum = diffCalendarDays(startDateKey, halfYearKey) + 1;
  push({
    id: 'half-year',
    dayNumber: halfDayNum,
    dateKey: halfYearKey,
    label: 'Six Months Together',
    subtitle: 'Half a year of golden days',
    kind: 'season',
  });

  const maxYears = Math.ceil(totalDays / 365) + 1;
  for (let y = 1; y <= maxYears; y += 1) {
    const anniv = new Date(sy + y, sm - 1, sd);
    const annivKey = toDateKey(anniv);
    const annivDayNum = diffCalendarDays(startDateKey, annivKey) + 1;
    if (annivDayNum > totalDays) break;
    const ordinals = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
    const word = ordinals[y] ?? `${y}`;
    push({
      id: `year-${y}`,
      dayNumber: annivDayNum,
      dateKey: annivKey,
      label: y === 1 ? 'One Year Anniversary' : `${word} Year Anniversary`,
      subtitle: `${y} ${y === 1 ? 'year' : 'years'} under the same sky`,
      kind: 'anniversary',
    });
  }

  // Round day milestones
  const roundDays = [50, 100, 200, 300, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000];
  for (const r of roundDays) {
    if (r > totalDays) break;
    push({
      id: `day-${r}`,
      dayNumber: r,
      dateKey: getDateKeyForDayNumber(startDateKey, r),
      label: `Day ${r.toLocaleString()}`,
      subtitle: r === 100 ? 'Our first hundred days' : `${r.toLocaleString()} glowing leaves together`,
      kind: 'hundred',
    });
  }

  // Partner Birthdays, New Year's Days, Valentine's Days & Christmas Eves
  const endKey = getDateKeyForDayNumber(startDateKey, totalDays);
  const { year: ey } = parseDateKey(endKey);
  const bdayValid = /^\d{2}-\d{2}$/.test(birthdayMmDd);
  for (let yr = sy; yr <= ey; yr += 1) {
    if (bdayValid) {
      const bKey = `${yr}-${birthdayMmDd}`;
      if (isValidDateKey(bKey)) {
        const bDay = diffCalendarDays(startDateKey, bKey) + 1;
        push({
          id: `bday-${yr}`,
          dayNumber: bDay,
          dateKey: bKey,
          label: `${shortName}'s Birthday (${yr})`,
          subtitle: 'The day my favorite person was born',
          kind: 'birthday',
        });
      }
    }

    const nyKey = `${yr}-01-01`;
    const nyDay = diffCalendarDays(startDateKey, nyKey) + 1;
    if (nyDay >= 1 && nyDay <= totalDays) {
      push({
        id: `ny-${yr}`,
        dayNumber: nyDay,
        dateKey: nyKey,
        label: `New Year's Day ${yr}`,
        subtitle: 'Stepping into a fresh year together',
        kind: 'holiday',
      });
    }

    const valKey = `${yr}-02-14`;
    const valDay = diffCalendarDays(startDateKey, valKey) + 1;
    if (valDay >= 1 && valDay <= totalDays) {
      push({
        id: `val-${yr}`,
        dayNumber: valDay,
        dateKey: valKey,
        label: `Valentine's Day ${yr}`,
        subtitle: 'A winter rose in our canopy',
        kind: 'holiday',
      });
    }

    const eveKey = `${yr}-12-24`;
    const eveDay = diffCalendarDays(startDateKey, eveKey) + 1;
    if (eveDay >= 1 && eveDay <= totalDays) {
      push({
        id: `eve-${yr}`,
        dayNumber: eveDay,
        dateKey: eveKey,
        label: `Christmas Eve ${yr}`,
        subtitle: 'Twinkling lights on a quiet night',
        kind: 'holiday',
      });
    }
  }

  // Today's newest leaf (always included; annotate subtitle if it shares a holiday/anniversary date)
  const existingToday = items.find((item) => item.dayNumber === totalDays);
  if (existingToday) {
    existingToday.subtitle = `Today's newest leaf · ${existingToday.subtitle}`;
    existingToday.kind = 'today';
    existingToday.label = `${existingToday.label} (Today)`;
  } else {
    push({
      id: 'today',
      dayNumber: totalDays,
      dateKey: endKey,
      label: "Today's Newest Leaf",
      subtitle: 'Just bloomed at the crown for us',
      kind: 'today',
    });
  }

  return items.sort((a, b) => a.dayNumber - b.dayNumber);
}

export function getNextBirthdayCountdown(
  startDateKey: string,
  totalDays: number,
  birthdayMmDd = '02-02'
): { dateKey: string; daysRemaining: number } {
  const todayKey = getDateKeyForDayNumber(startDateKey, totalDays);
  const { year: ty } = parseDateKey(todayKey);
  const cleanMmDd = /^\d{2}-\d{2}$/.test(birthdayMmDd) ? birthdayMmDd : '02-02';

  for (let offset = 0; offset <= 2; offset += 1) {
    const candidate = `${ty + offset}-${cleanMmDd}`;
    if (!isValidDateKey(candidate)) continue;
    const rem = diffCalendarDays(todayKey, candidate);
    if (rem >= 0) {
      return { dateKey: candidate, daysRemaining: rem };
    }
  }
  return { dateKey: `${ty + 1}-${cleanMmDd}`, daysRemaining: 0 };
}

export function getNextUpcomingMilestones(startDateKey: string, totalDays: number): {
  nextAnniversary: { label: string; dateKey: string; daysRemaining: number };
  nextRoundDay: { dayNumber: number; dateKey: string; daysRemaining: number };
} {
  const { year: sy, month: sm, day: sd } = parseDateKey(startDateKey);
  const todayKey = getDateKeyForDayNumber(startDateKey, totalDays);

  let y = 1;
  while (y < 100) {
    const candidate = toDateKey(new Date(sy + y, sm - 1, sd));
    const rem = diffCalendarDays(todayKey, candidate);
    if (rem > 0) {
      const label = y === 1 ? '1st Anniversary' : y === 2 ? '2nd Anniversary' : y === 3 ? '3rd Anniversary' : `${y}th Anniversary`;
      const nextStep = totalDays < 100 ? 100 : totalDays < 500 ? 500 : totalDays < 1000 ? 1000 : Math.ceil((totalDays + 1) / 500) * 500;
      const nextRoundKey = getDateKeyForDayNumber(startDateKey, nextStep);
      return {
        nextAnniversary: { label, dateKey: candidate, daysRemaining: rem },
        nextRoundDay: {
          dayNumber: nextStep,
          dateKey: nextRoundKey,
          daysRemaining: Math.max(0, nextStep - totalDays),
        },
      };
    }
    y += 1;
  }

  return {
    nextAnniversary: { label: 'Next Anniversary', dateKey: todayKey, daysRemaining: 0 },
    nextRoundDay: { dayNumber: totalDays + 100, dateKey: addDaysToKey(todayKey, 100), daysRemaining: 100 },
  };
}
