import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FLOATING_OVERLAY_PANEL_CLASS } from '../tokens';

type CategoryValue = '' | 'Food' | 'Leisure' | 'Fitness' | 'Transportation';

export interface CategoryDropdownProps {
  value: CategoryValue;
  onChange: (value: Exclude<CategoryValue, ''>) => void;
  placeholder?: string;
  ariaLabel?: string;
}

const OPTIONS: Array<{ value: Exclude<CategoryValue, ''>; label: string; dotVar: string }> = [
  { value: 'Food', label: 'Food', dotVar: '--color-cat-food' },
  { value: 'Leisure', label: 'Leisure', dotVar: '--color-cat-leisure' },
  { value: 'Fitness', label: 'Fitness', dotVar: '--color-cat-fitness' },
  { value: 'Transportation', label: 'Transportation', dotVar: '--color-cat-transport' },
];

export function CategoryDropdown({ value, onChange, placeholder = 'Select category', ariaLabel }: CategoryDropdownProps) {
  const [open, setOpen] = useState(false);
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0, minWidth: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const selected = OPTIONS.find((o) => o.value === value);

  const close = useCallback(() => setOpen(false), []);

  const updatePosition = useCallback(() => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    setPanelPos({
      top: rect.bottom + 6,
      left: rect.left,
      minWidth: rect.width,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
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

  const panel = open
    ? createPortal(
        <div
          className={`${FLOATING_OVERLAY_PANEL_CLASS} catdd-panel`}
          ref={panelRef}
          role="listbox"
          style={{
            position: 'fixed',
            top: panelPos.top,
            left: panelPos.left,
            minWidth: panelPos.minWidth,
          }}
        >
          {OPTIONS.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`catdd-option${isSelected ? ' catdd-option--selected' : ''}`}
                onClick={() => {
                  onChange(opt.value);
                  close();
                }}
              >
                <span className="catdd-dot" style={{ background: `var(${opt.dotVar})` }} />
                <span className="catdd-label">{opt.label}</span>
              </button>
            );
          })}
        </div>,
        document.body,
      )
    : null;

  return (
    <div className="catdd-root" ref={rootRef}>
      <button
        className={`catdd-trigger${open ? ' catdd-trigger--open' : ''}`}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((p) => !p)}
      >
        <span className={`catdd-value${!selected ? ' catdd-value--placeholder' : ''}`}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          className={`catdd-chevron${open ? ' catdd-chevron--open' : ''}`}
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M7 10L12 15L17 10" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {panel}
    </div>
  );
}

