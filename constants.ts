
import { Team, ShiftType } from './types';

export const TEAMS: Team[] = [Team.A, Team.B, Team.C, Team.D];

export const SHIFTS: ShiftType[] = [
  ShiftType.DAY,
  ShiftType.NIGHT,
  ShiftType.OFF,
  ShiftType.HOLIDAY,
];

export const TEAM_COLORS: Record<Team, { bg: string; text: string; border: string; active: string }> = {
  [Team.A]: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', active: 'bg-indigo-600' },
  [Team.B]: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', active: 'bg-emerald-600' },
  [Team.C]: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', active: 'bg-amber-600' },
  [Team.D]: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', active: 'bg-rose-600' },
};

/**
 * Updated Reference Point: 2026-01-12
 * Cycle: Day -> Night -> Off -> Holiday
 * 
 * New Mapping for 2026-01-12:
 * A: Day (주간)
 * B: Holiday (휴일)
 * C: Off (비번)
 * D: Night (야간)
 */
export const REFERENCE_DATE = new Date('2026-01-12T00:00:00Z');

export const REFERENCE_SHIFTS = new Map<Team, ShiftType>([
  [Team.A, ShiftType.DAY],
  [Team.B, ShiftType.HOLIDAY],
  [Team.C, ShiftType.OFF],
  [Team.D, ShiftType.NIGHT],
]);
