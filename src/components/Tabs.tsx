import { motion, useReducedMotion } from 'framer-motion';
import { MOTION_EASE_SOFT, motionDurations } from '../motionTokens';

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (id: string) => void;
}

export function Tabs({ tabs, activeTab, onTabChange }: TabsProps) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="tabs">
      {tabs.map((tab, i) => {
        const isActive = tab.id === activeTab;
        const isFirst = i === 0;
        const isLast = i === tabs.length - 1;

        return (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`tab-btn ${isActive ? 'tab-btn--active' : 'tab-btn--inactive'}`}
            style={{
              fontFamily: "'Hanken Grotesk', sans-serif",
              fontWeight: 500,
              fontSize: 14,
              lineHeight: '21px',
              letterSpacing: '0.14px',
              whiteSpace: 'nowrap',
              textAlign: 'center' as const,
              borderTopLeftRadius: isFirst ? 32 : 0,
              borderBottomLeftRadius: isFirst ? 32 : 0,
              borderTopRightRadius: isLast ? 32 : 0,
              borderBottomRightRadius: isLast ? 32 : 0,
            }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: motionDurations.page, ease: MOTION_EASE_SOFT }
            }
          >
            {isActive && (
              <motion.div
                className="tabs-indicator"
                aria-hidden="true"
                layoutId="tabs-indicator"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: motionDurations.page, ease: MOTION_EASE_SOFT }
                }
              />
            )}
            <span className="tabs-label">{tab.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
