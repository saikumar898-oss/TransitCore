import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface AnimatedModalProps {
  isOpen: boolean;
  onClose: () => void;
  labelledBy?: string;
  children: React.ReactNode;
  panelClassName?: string;
  panelStyle?: React.CSSProperties;
}

export const AnimatedModal: React.FC<AnimatedModalProps> = ({
  isOpen,
  onClose,
  labelledBy,
  children,
  panelClassName,
  panelStyle,
}) => {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="tc-modal-backdrop"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className={panelClassName}
            style={panelStyle}
            initial={reduced ? false : { opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
