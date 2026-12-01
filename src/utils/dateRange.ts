import { TimeFilterMode, Transaction } from '../types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayIso(): string {
  return formatIsoDate(new Date());
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

/**
 * Computes inclusive [start, end] ISO date strings ('YYYY-MM-DD') for a given period mode.
 * Weeks run Monday through Sunday.
 */
export function getPeriodBounds(
  mode: TimeFilterMode,
  anchorIso: string
): { start: string; end: string } {
  const base = parseIsoDate(anchorIso);
  const year = base.getFullYear();
  const month = base.getMonth();

  switch (mode) {
    case 'day': {
      const iso = formatIsoDate(base);
      return { start: iso, end: iso };
    }
    case 'week': {
      // Monday = 0 ... Sunday = 6
      const dayOfWeek = (base.getDay() + 6) % 7;
      const startDate = new Date(year, month, base.getDate() - dayOfWeek);
      const endDate = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate() + 6
      );
      return { start: formatIsoDate(startDate), end: formatIsoDate(endDate) };
    }
    case 'month': {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      return { start: formatIsoDate(startDate), end: formatIsoDate(endDate) };
    }
    case 'year': {
      return { start: `${year}-01-01`, end: `${year}-12-31` };
    }
  }
}

/**
 * Steps anchorIso forward (+1) or backward (-1) by one day/week/month/year.
 */
export function stepPeriod(
  mode: TimeFilterMode,
  anchorIso: string,
  direction: -1 | 1
): string {
  const base = parseIsoDate(anchorIso);
  const year = base.getFullYear();
  const month = base.getMonth();
  const day = base.getDate();

  switch (mode) {
    case 'day':
      return formatIsoDate(new Date(year, month, day + direction));
    case 'week':
      return formatIsoDate(new Date(year, month, day + direction * 7));
    case 'month': {
      // Avoid end-of-month rollover (e.g., Jan 31 -> Mar 3)
      const targetFirst = new Date(year, month + direction, 1);
      const lastDayOfTarget = new Date(
        targetFirst.getFullYear(),
        targetFirst.getMonth() + 1,
        0
      ).getDate();
      return formatIsoDate(
        new Date(
          targetFirst.getFullYear(),
          targetFirst.getMonth(),
          Math.min(day, lastDayOfTarget)
        )
      );
    }
    case 'year':
      return formatIsoDate(new Date(year + direction, month, Math.min(day, 28)));
  }
}

/**
 * Formats Thai Buddhist Era (พ.ศ.) label for the active period.
 */
export function formatPeriodLabel(mode: TimeFilterMode, anchorIso: string): string {
  const base = parseIsoDate(anchorIso);

  switch (mode) {
    case 'day': {
      const weekday = base.toLocaleDateString('th-TH', { weekday: 'long' }).replace(/^วัน/, '');
      const datePart = base.toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      return `${weekday}, ${datePart}`;
    }
    case 'week': {
      const { start, end } = getPeriodBounds('week', anchorIso);
      const s = parseIsoDate(start);
      const e = parseIsoDate(end);
      const sameYear = s.getFullYear() === e.getFullYear();
      const startLabel = s.toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
        ...(sameYear ? {} : { year: 'numeric' })
      });
      const endLabel = e.toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      return `${startLabel} – ${endLabel}`;
    }
    case 'month': {
      return base.toLocaleDateString('th-TH', {
        month: 'long',
        year: 'numeric'
      });
    }
    case 'year': {
      const beYear = base.getFullYear() + 543;
      return `ปี ${beYear}`;
    }
  }
}

export function isCurrentPeriod(mode: TimeFilterMode, anchorIso: string): boolean {
  const todayBounds = getPeriodBounds(mode, getTodayIso());
  const selectedBounds = getPeriodBounds(mode, anchorIso);
  return todayBounds.start === selectedBounds.start && todayBounds.end === selectedBounds.end;
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  walletId: number | null,
  mode: TimeFilterMode,
  anchorIso: string
): Transaction[] {
  if (walletId === null) return [];
  const { start, end } = getPeriodBounds(mode, anchorIso);
  return transactions.filter(
    (t) => t.walletId === walletId && t.date >= start && t.date <= end
  );
}
