import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FLOATING_OVERLAY_PANEL_CLASS } from '../tokens';

export interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  openOnMount?: boolean;
  triggerWidth?: number;
}

export function Dropdown({
  options,
  value,
  onChange,
  ariaLabel,
  openOnMount,
  triggerWidth,
}: DropdownProps) {
  const [open, setOpen] = useState(Boolean(openOnMount));
  const [focusIdx, setFocusIdx] = useState(-1);
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0, minWidth: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? value;

  const close = useCallback(() => {
    setOpen(false);
    setFocusIdx(-1);
  }, []);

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
      if (listRef.current?.contains(target)) return;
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

  useEffect(() => {
    if (open && focusIdx >= 0 && listRef.current) {
      const btns = listRef.current.querySelectorAll<HTMLButtonElement>('.dd-option');
      btns[focusIdx]?.focus();
    }
  }, [focusIdx, open]);

  const handleTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
      const idx = options.findIndex((o) => o.value === value);
      setFocusIdx(idx >= 0 ? idx : 0);
    }
  };

  const handleOptionKey = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusIdx(Math.min(idx + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusIdx(Math.max(idx - 1, 0));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange(options[idx].value);
      close();
    }
  };

  const panel = open
    ? createPortal(
        <div
          className={`${FLOATING_OVERLAY_PANEL_CLASS} dd-panel`}
          role="listbox"
          ref={listRef}
          style={{
            position: 'fixed',
            top: panelPos.top,
            left: panelPos.left,
            minWidth: panelPos.minWidth,
          }}
        >
          {options.map((opt, idx) => (
            <button
              key={opt.value}
              role="option"
              aria-selected={opt.value === value}
              className={`dd-option${opt.value === value ? ' dd-option--selected' : ''}`}
              type="button"
              onClick={() => { onChange(opt.value); close(); }}
              onKeyDown={(e) => handleOptionKey(e, idx)}
            >
              {opt.label}
            </button>
          ))}
        </div>,
        document.body,
      )
    : null;

  return (
    <div className="dd-root" ref={rootRef}>
      <button
        className="dd-trigger"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        style={triggerWidth ? { width: triggerWidth } : undefined}
        onClick={(e) => {
          const el = e.target as HTMLElement | null;
          if (!el?.closest('.dd-toggle')) return;
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleTriggerKey}
      >
        <span className="dd-label">{selectedLabel}</span>
        <span className="dd-toggle" aria-hidden="true">
          <svg
            className={`dd-chevron${open ? ' dd-chevron--open' : ''}`}
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M9 10.5L12 13.5L15 10.5"
              stroke="#1a1a1a"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
      {panel}
    </div>
  );
}
