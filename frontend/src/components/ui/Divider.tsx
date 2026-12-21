import React from 'react';
import { cn } from '../../utils/cn';

export interface DividerProps {
  className?: string;
}

export const Divider: React.FC<DividerProps> = ({ className }) => {
  return <hr className={cn('tc-divider', className)} />;
};
