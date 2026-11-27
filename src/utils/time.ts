// Time and Date Mathematical Utilities for Weekwise

/**
 * Converts "HH:mm" 24h string to minutes from midnight (0 - 1439)
 */
export function timeStringToMinutes(timeStr: string): number {
  if (!timeStr || !timeStr.includes(':')) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

/**
 * Converts minutes from midnight to "HH:mm" 24h string
 */
export function minutesToTimeString(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.floor(totalMinutes)));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Formats "HH:mm" to 12-hour human readable format (e.g. "09:30 AM")
 */
export function formatTime12h(timeStr: string): string {
  const mins = timeStringToMinutes(timeStr);
  const hours24 = Math.floor(mins / 60);
  const minutes = mins % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
}

/**
 * Returns formatted date string "YYYY-MM-DD"
 */
export function formatDateYMD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks if two intervals [startA, endA) and [startB, endB) overlap
 */
export function intervalsOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean {
  return Math.max(startA, startB) < Math.min(endA, endB);
}

/**
 * Merges a list of possibly overlapping or adjacent intervals [start, end]
 */
export function mergeIntervals(intervals: Array<{ start: number; end: number }>): Array<{ start: number; end: number }> {
  if (intervals.length === 0) return [];

  // Sort by start time
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const merged: Array<{ start: number; end: number }> = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];

    if (current.start <= last.end) {
      // Overlapping or touching: extend the end
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push({ ...current });
    }
  }

  return merged;
}

/**
 * Carves out blocked intervals from an overall window [windowStart, windowEnd]
 * Returns array of free intervals { start: number, end: number, duration: number }
 */
export function carveFreeIntervals(
  windowStart: number,
  windowEnd: number,
  blockedIntervals: Array<{ start: number; end: number }>
): Array<{ start: number; end: number; duration: number }> {
  if (windowStart >= windowEnd) return [];

  // Clamp blocked intervals to the window and filter out invalid ones
  const clampedBlocked = blockedIntervals
    .map((b) => ({
      start: Math.max(windowStart, b.start),
      end: Math.min(windowEnd, b.end),
    }))
    .filter((b) => b.start < b.end);

  const merged = mergeIntervals(clampedBlocked);
  const freeIntervals: Array<{ start: number; end: number; duration: number }> = [];

  let currentPointer = windowStart;

  for (const block of merged) {
    if (block.start > currentPointer) {
      freeIntervals.push({
        start: currentPointer,
        end: block.start,
        duration: block.start - currentPointer,
      });
    }
    currentPointer = Math.max(currentPointer, block.end);
  }

  if (currentPointer < windowEnd) {
    freeIntervals.push({
      start: currentPointer,
      end: windowEnd,
      duration: windowEnd - currentPointer,
    });
  }

  return freeIntervals;
}

/**
 * Formats duration in minutes into clean readable text: e.g. "1h 30m" or "45m"
 */
export function formatDurationMinutes(mins: number): string {
  if (mins <= 0) return '0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Day name helpers
 */
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
