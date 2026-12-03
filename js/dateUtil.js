/**
 * Date & time formatting helpers mirroring Android DateUtil.java.
 * Internal DB format: dates as "yyyy-MM-dd", times as "HH:mm".
 */

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function formatDbDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function today() {
  return formatDbDate(new Date());
}

export function currentTimeHHmm() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function parseDbDate(yyyyMMdd) {
  if (!yyyyMMdd || !/^\d{4}-\d{2}-\d{2}$/.test(yyyyMMdd)) return null;
  const [y, m, d] = yyyyMMdd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shiftDbDate(yyyyMMdd, deltaDays) {
  const dt = parseDbDate(yyyyMMdd) || new Date();
  dt.setDate(dt.getDate() + deltaDays);
  return formatDbDate(dt);
}

export function displayDateFromDbDate(yyyyMMdd) {
  const dt = parseDbDate(yyyyMMdd);
  if (!dt) return yyyyMMdd || '';
  return `${MONTH_NAMES[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
}

export function displayTimeFromDbTime(hhmm) {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return hhmm || '';
  const [h24, m] = hhmm.split(':').map(Number);
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function displayTimeNoAmPm(hhmm) {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return hhmm || '';
  const [h24, m] = hhmm.split(':').map(Number);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function startOfCurrentWeekMillis() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day, 0, 0, 0, 0);
  return start.getTime();
}

export function getLastNDays(n = 7) {
  const days = [];
  const base = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
    days.push({
      dbDate: formatDbDate(d),
      shortDay: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()]
    });
  }
  return days;
}

export function formatTimestamp(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const datePart = displayDateFromDbDate(formatDbDate(d));
  const hhmm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return `${datePart} - ${displayTimeFromDbTime(hhmm)}`;
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning!';
  if (hour < 18) return 'Good afternoon!';
  return 'Good evening!';
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
