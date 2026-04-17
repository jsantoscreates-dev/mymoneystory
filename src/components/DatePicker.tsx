import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FLOATING_OVERLAY_PANEL_CLASS } from '../tokens';

type DatePickerValue = Date | null;

export interface DatePickerProps {
  value: DatePickerValue;
  onChange: (value: Date) => void;
  placeholder?: string;
  ariaLabel?: string;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function formatDDMMYYYY(d: Date) {
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** First day of the month — used as the canonical “visible month” anchor. */
function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function addDays(d: Date, delta: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + delta);
  return x;
}

function monthLabel(d: Date) {
  return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
}

function buildCalendarGrid(visibleMonth: Date) {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  // JS: 0=Sun..6=Sat. We want Monday start.
  const firstWeekdayMon0 = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = addDays(firstOfMonth, -firstWeekdayMon0);
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
}

export function DatePicker({ value, onChange, placeholder = '00/00/0000', ariaLabel }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0, minWidth: 0, placement: 'bottom' as 'bottom' | 'top' });
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => startOfDay(new Date()), []);
  const selected = useMemo(() => (value ? startOfDay(value) : null), [value]);

  /** Visible calendar month — ONLY header arrows may change this while the panel is open. */
  const [visibleMonth, setVisibleMonth] = useState<Date>(() => startOfMonth(selected ?? today));
  const [focusDate, setFocusDate] = useState<Date>(() => selected ?? today);
  const focusDateRef = useRef(focusDate);
  focusDateRef.current = focusDate;

  // When the panel opens (false → true), align focus to selected or today.
  // IMPORTANT: we do NOT sync `visibleMonth` from `selected` here.
  // Visible month must be controlled *only* by the month navigation arrows.
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const base = selected ?? today;
      setFocusDate(startOfDay(base));
    }
    wasOpenRef.current = open;
  }, [open, selected, today]);

  const close = useCallback(() => setOpen(false), []);

  const updatePosition = useCallback(() => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const panelEl = panelRef.current;
    const panelH = panelEl?.offsetHeight ?? 0;
    const panelW = panelEl?.offsetWidth ?? rect.width;
    const GAP = 16;
    const MARGIN = 16;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Default: below, aligned to trigger left edge.
    let placement: 'bottom' | 'top' = 'bottom';
    let top = rect.bottom + GAP;
    const leftUnclamped = rect.left;

    // If opening below would overflow viewport, try above.
    if (panelH > 0) {
      const fitsBelow = top + panelH <= vh - MARGIN;
      const topAbove = rect.top - GAP - panelH;
      const fitsAbove = topAbove >= MARGIN;

      if (!fitsBelow && fitsAbove) {
        placement = 'top';
        top = topAbove;
      } else if (!fitsBelow && !fitsAbove) {
        // Worst-case: clamp inside viewport while staying near the trigger.
        top = Math.min(Math.max(top, MARGIN), vh - MARGIN - panelH);
      }
    }

    const maxLeft = Math.max(MARGIN, vw - MARGIN - panelW);
    const left = Math.min(Math.max(leftUnclamped, MARGIN), maxLeft);

    setPanelPos({
      top,
      left,
      minWidth: rect.width,
      placement,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    // Ensure the panel has been mounted/measured before final positioning.
    updatePosition();
    const raf = window.requestAnimationFrame(() => updatePosition());
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, close]);

  const grid = useMemo(() => buildCalendarGrid(visibleMonth), [visibleMonth]);

  const moveFocusByDays = (delta: number) => {
    const next = addDays(focusDateRef.current, delta);
    focusDateRef.current = next;
    setFocusDate(next);
    // Visible month is changed only via header arrows (see requirements).
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocusByDays(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocusByDays(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocusByDays(-7);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocusByDays(7);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange(startOfDay(focusDate));
      close();
    }
  };

  const panel = open
    ? createPortal(
        <div
          className={`${FLOATING_OVERLAY_PANEL_CLASS} dp-panel`}
          ref={panelRef}
          role="dialog"
          aria-label="Choose date"
          style={{
            position: 'fixed',
            top: panelPos.top,
            left: panelPos.left,
            minWidth: panelPos.minWidth,
            maxWidth: 'calc(100vw - 32px)',
          }}
        >
          <div className="dp-header">
            <button
              type="button"
              className="dp-nav"
              aria-label="Previous month"
              onClick={() => setVisibleMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14.5 7L9.5 12L14.5 17" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="dp-month" aria-live="polite">
              {monthLabel(visibleMonth)}
            </div>

            <button
              type="button"
              className="dp-nav"
              aria-label="Next month"
              onClick={() => setVisibleMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9.5 7L14.5 12L9.5 17" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="dp-calendar">
            <div className="dp-weekdays">
              {WEEKDAYS.map((w) => (
                <div key={w} className="dp-weekday">
                  {w}
                </div>
              ))}
            </div>

            <div
              className="dp-grid"
              role="grid"
              aria-label="Calendar"
              key={`${visibleMonth.getFullYear()}-${visibleMonth.getMonth()}`}
            >
              {grid.map((d) => {
                const inMonth =
                  d.getMonth() === visibleMonth.getMonth() && d.getFullYear() === visibleMonth.getFullYear();
                const isToday = isSameDay(d, today);
                const isSelected = selected ? isSameDay(d, selected) : false;
                const isFocused = isSameDay(d, focusDate);
                const cls = [
                  'dp-day',
                  !inMonth ? 'dp-day--outside' : '',
                  isToday ? 'dp-day--today' : '',
                  isSelected ? 'dp-day--selected' : '',
                  isFocused ? 'dp-day--focused' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`}
                    type="button"
                    className={cls}
                    onMouseEnter={() => setFocusDate(d)}
                    onClick={() => {
                      onChange(startOfDay(d));
                      setFocusDate(startOfDay(d));
                      close();
                    }}
                    aria-selected={isSelected}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <div className="dp-root" ref={rootRef}>
      <button
        type="button"
        className={`dp-trigger${open ? ' dp-trigger--open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((p) => !p)}
        onKeyDown={handleKeyDown}
      >
        <span className={`dp-value${!selected ? ' dp-value--placeholder' : ''}`}>
          {selected ? formatDDMMYYYY(selected) : placeholder}
        </span>
        <svg className="dp-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="6" width="16" height="14" rx="2" stroke="#1a1a1a" strokeWidth="1.5" />
          <path d="M4 10H20" stroke="#1a1a1a" strokeWidth="1.5" />
          <path d="M8 4V6" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M16 4V6" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {panel}
    </div>
  );
}

