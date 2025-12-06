import { calculateEWMA, updateLearnerState, generateSchedule } from '../learnerEngine';
import { addHours, subHours } from 'date-fns';

describe('Learner Engine', () => {
  
  test('calculateEWMA smooths values', () => {
    // Current=120, Prev=60, Alpha=0.3
    // Result = (120 * 0.3) + (60 * 0.7) = 36 + 42 = 78
    expect(calculateEWMA(120, 60)).toBe(78);
  });

  test('updateLearnerState adjusts to new data', () => {
    const now = new Date();
    const sessions: any[] = [
      { startISO: subHours(now, 5).toISOString(), endISO: subHours(now, 4).toISOString() }, // 1h nap
      { startISO: subHours(now, 2).toISOString(), endISO: subHours(now, 1).toISOString() }, // 1h nap, 2h wake
    ];

    const result = updateLearnerState(sessions, 90, 60); // Start with 90m wake, 60m nap
    
    // We expect wake window to adjust towards 120m (2 hours)
    // Prev=90. Current=120. EWMA = 90*0.7 + 120*0.3 = 63 + 36 = 99.
    expect(result.wakeWindow).toBe(99); 
  });

  test('generateSchedule returns future blocks', () => {
    const now = new Date().toISOString();
    const lastWake = subHours(new Date(), 1).toISOString(); // Woke up 1 hour ago
    
    const schedule = generateSchedule(now, lastWake, 90, 60); // 90m wake window
    
    expect(schedule.length).toBe(3);
    expect(schedule[0].kind).toBe('nap');
    
    // Should start 30 mins from now (since wake window is 90 and 60 has passed)
    const start = new Date(schedule[0].startISO);
    const diff = (start.getTime() - new Date(now).getTime()) / 60000;
    expect(diff).toBeCloseTo(30, -1); // Approx 30 mins
  });
});