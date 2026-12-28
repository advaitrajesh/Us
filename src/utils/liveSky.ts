import type { LiveSkyPhase, SpecialDateEffect } from '../types';

export interface LiveSkyState {
  phase: LiveSkyPhase;
  label: string;
  specialEffect: SpecialDateEffect;
  specialLabel: string | null;
}

export function getLiveSkyPhase(hour: number): { phase: LiveSkyPhase; label: string } {
  if (hour >= 5 && hour < 8) {
    return { phase: 'dawn', label: 'Rose Dawn' };
  }
  if (hour >= 8 && hour < 16) {
    return { phase: 'day', label: 'Daylight Mist' };
  }
  if (hour >= 16 && hour < 19) {
    return { phase: 'dusk', label: 'Golden Dusk' };
  }
  return { phase: 'midnight', label: 'Midnight Stars' };
}

export function getSpecialDateEffect(
  date: Date,
  partnerBirthday: string = '02-02',
  firstKissDate: string = '2025-03-27',
  startDate: string = '2024-06-15'
): { effect: SpecialDateEffect; label: string | null } {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mmdd = `${mm}-${dd}`;

  if (mmdd === '12-31' || mmdd === '01-01') {
    return { effect: 'new-year', label: 'New Year Snowfall' };
  }
  if (mmdd === partnerBirthday) {
    return { effect: 'birthday', label: 'Birthday Petals' };
  }
  if (firstKissDate.length === 10 && mmdd === firstKissDate.slice(5)) {
    return { effect: 'first-kiss', label: 'Rose-Gold Embers' };
  }
  if (startDate.length === 10 && mmdd === startDate.slice(5)) {
    return { effect: 'anniversary', label: 'Anniversary Starlight' };
  }
  return { effect: 'none', label: null };
}

export function computeLiveSkyState(
  date: Date,
  partnerBirthday: string = '02-02',
  firstKissDate: string = '2025-03-27',
  startDate: string = '2024-06-15'
): LiveSkyState {
  const { phase, label } = getLiveSkyPhase(date.getHours());
  const { effect, label: specialLabel } = getSpecialDateEffect(
    date,
    partnerBirthday,
    firstKissDate,
    startDate
  );
  return {
    phase,
    label,
    specialEffect: effect,
    specialLabel,
  };
}

export function formatRitualTimestamp(isoString: string, now: Date = new Date()): string {
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return 'Just now';

  const diffSec = Math.max(0, Math.round((now.getTime() - dt.getTime()) / 1000));
  const timeStr = dt.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dateStr = dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: dt.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });

  if (diffSec < 60) return `Just now · ${timeStr}`;
  if (diffSec < 3600) {
    const mins = Math.floor(diffSec / 60);
    return `${mins}m ago · ${timeStr}`;
  }
  return `${dateStr} · ${timeStr}`;
}

export interface CountdownParts {
  reached: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export function getNewYearSealTarget(year: number = 2027): Date {
  return new Date(year, 0, 1, 0, 0, 0, 0);
}

export function getCountdownParts(targetMs: number, nowMs: number): CountdownParts {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { reached: true, days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { reached: false, days, hours, minutes, seconds, totalMs: diff };
}

