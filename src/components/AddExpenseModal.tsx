import { useState, useEffect, useRef } from 'react';
import { colors, layout } from '../tokens';
import { CategoryDropdown } from './CategoryDropdown';
import { DatePicker } from './DatePicker';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MOTION_EASE_SOFT, motionDurations } from '../motionTokens';

interface AddExpenseModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (expense: { amount: number; category: Exclude<CategoryValue, ''>; description: string; date: string }) => void;
}

type CategoryValue = '' | 'Food' | 'Leisure' | 'Fitness' | 'Transportation';

/** Figma 64:639 – Add expense modal dialog */
export function AddExpenseModal({ open, onClose, onSubmit }: AddExpenseModalProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryValue>('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const reduceMotion = useReducedMotion();

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const handleSubmit = () => {
    const parsed = Number(amount.replace(/[^\d.,-]/g, '').replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    if (!category) return;
    if (!description.trim()) return;
    if (!date) return;

    const iso = date.toISOString().slice(0, 10);
    onSubmit({ amount: parsed, category, description: description.trim(), date: iso });
    onClose();
    setAmount('');
    setCategory('');
    setDescription('');
    setDate(null);
  };

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          className="modal-overlay"
          ref={overlayRef}
          onClick={handleOverlayClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: motionDurations.page, ease: MOTION_EASE_SOFT }}
        >
          <motion.div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Add expense"
            initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: motionDurations.reveal, ease: MOTION_EASE_SOFT }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: layout.modalHeaderBodyGap, width: '100%' }}>
          {/* Figma 64:641 – Header */}
          <div className="modal-header">
            <span style={{
              fontFamily: "'Hanken Grotesk', sans-serif",
              fontWeight: 500,
              fontSize: 18,
              lineHeight: '27px',
              letterSpacing: '0.36px',
              color: colors.primary,
            }}>
              Categories
            </span>
            <button className="modal-close" onClick={onClose} aria-label="Close">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Figma 64:643 – Form + Footer */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: layout.modalStackGap, alignItems: 'flex-end', width: '100%' }}>
            {/* Figma 64:644 – Form fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: layout.modalStackGap, width: '100%' }}>
              {/* Amount */}
              <div className="modal-field">
                <label className="modal-label">Amount</label>
                <input
                  className="ds-input"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00€"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              {/* Category */}
              <div className="modal-field">
                <label className="modal-label">Category</label>
                <CategoryDropdown value={category} onChange={setCategory} ariaLabel="Select category" />
              </div>

              {/* Description */}
              <div className="modal-field">
                <label className="modal-label">Description</label>
                <input
                  className="ds-input"
                  type="text"
                  placeholder="Enter description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Date */}
              <div className="modal-field">
                <label className="modal-label">Date</label>
                <DatePicker value={date} onChange={setDate} ariaLabel="Select date" />
              </div>
            </div>

            {/* Figma 64:678 – Footer buttons */}
            <div className="modal-footer">
              <button
                className="btn-secondary"
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: `${layout.buttonPaddingY}px ${layout.buttonPaddingX}px`,
                  borderRadius: 16,
                  fontFamily: "'Hanken Grotesk', sans-serif",
                  fontWeight: 500,
                  fontSize: 14,
                  lineHeight: '21px',
                  letterSpacing: '0.14px',
                  whiteSpace: 'nowrap',
                }}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleSubmit}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: `${layout.buttonPaddingY}px ${layout.buttonPaddingX}px`,
                  borderRadius: 16,
                  fontFamily: "'Hanken Grotesk', sans-serif",
                  fontWeight: 500,
                  fontSize: 14,
                  lineHeight: '21px',
                  letterSpacing: '0.14px',
                  whiteSpace: 'nowrap',
                }}
              >
                Add expense
              </button>
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
