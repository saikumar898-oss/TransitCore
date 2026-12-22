import React from 'react';
import { cn } from '../../utils/cn';

export const AnimatedTable: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className="tc-table-wrap">
    <table className={cn('tc-table', 'tc-animated-table', className)} {...rest}>
      {children}
    </table>
  </div>
);
