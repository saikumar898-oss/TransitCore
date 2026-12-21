import React from 'react';
import { cn } from '../../utils/cn';

export interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({ children, className }) => {
  return <div className={cn('tc-container', className)}>{children}</div>;
};
