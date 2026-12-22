import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../utils/cn';

export interface AnimatedButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'onAnimationStart' | 'onAnimationEnd' | 'onDrag' | 'onDragStart' | 'onDragEnd'
  > {
  children: React.ReactNode;
}

/** Button primitive with subtle hover/tap motion; CSS owns color and focus transitions. */
export const AnimatedButton = React.forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ className, children, disabled, type = 'button', ...rest }, ref) => {
    const reduced = useReducedMotion();
    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        whileHover={reduced || disabled ? undefined : { y: -1 }}
        whileTap={reduced || disabled ? undefined : { scale: 0.985 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className={cn('tc-animated-button', className)}
        {...rest}
      >
        {children}
      </motion.button>
    );
  }
);

AnimatedButton.displayName = 'AnimatedButton';
