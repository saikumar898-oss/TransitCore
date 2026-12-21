import React from 'react';
import { cn } from '../../utils/cn';
import type { ComponentSize } from '../../types/ui';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: ComponentSize;
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'md', className }) => {
  return (
    <div className={cn('tc-avatar', `tc-avatar--${size}`, className)} aria-label={name}>
      {src ? <img src={src} alt={name} /> : <span>{getInitials(name)}</span>}
    </div>
  );
};
