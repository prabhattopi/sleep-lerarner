import { SleepSession } from '../types';
import { differenceInMinutes, parseISO } from 'date-fns';

export interface CoachTip {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'alert';
}

export const generateCoachTips = (
  sessions: SleepSession[], 
  ewmaWakeWindow: number
): CoachTip[] => {
  const tips: CoachTip[] = [];
  const activeSessions = sessions.filter(s => !s.deleted);

  if (activeSessions.length < 2) return tips; // Not enough data

  // 1. Check for Short Nap Streak (last 2 naps < 30 mins)
  // Sort descending (newest first)
  const sorted = [...activeSessions].sort((a, b) => new Date(b.startISO).getTime() - new Date(a.startISO).getTime());
  
  const lastNap = sorted[0];
  const prevNap = sorted[1];
  
  const lastDur = differenceInMinutes(parseISO(lastNap.endISO), parseISO(lastNap.startISO));
  const prevDur = differenceInMinutes(parseISO(prevNap.endISO), parseISO(prevNap.startISO));

  if (lastDur < 35 && prevDur < 35) {
    tips.push({
      id: 'short_nap_streak',
      title: 'Short Nap Pattern',
      message: 'We noticed a few short naps in a row. Try shortening the next wake window by 15 mins to prevent overtiredness.',
      severity: 'warning'
    });
  }

  // 2. Check for Overtiredness (Last wake window was huge)
  const lastWakeWindow = differenceInMinutes(parseISO(lastNap.startISO), parseISO(prevNap.endISO));
  if (lastWakeWindow > ewmaWakeWindow * 1.3) {
     tips.push({
      id: 'overtired_alert',
      title: 'Extended Wake Window',
      message: `The last wake window was ${(lastWakeWindow - ewmaWakeWindow)}m longer than usual. This might cause night wakings.`,
      severity: 'alert'
    });
  }

  // 3. Consistency Praise
  if (Math.abs(lastDur - prevDur) < 15 && lastDur > 45) {
     tips.push({
      id: 'consistency',
      title: 'Great Rhythm!',
      message: 'Nap lengths are stabilizing. Keep up the consistent wind-down routine.',
      severity: 'info'
    });
  }

  return tips;
};