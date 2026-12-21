import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/cn';

export interface NavigationLinkProps {
  to: string;
  label: string;
  end?: boolean;
  mobile?: boolean;
  onClick?: () => void;
}

export const NavigationLink: React.FC<NavigationLinkProps> = ({
  to,
  label,
  end = false,
  mobile = false,
  onClick,
}) => {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        mobile
          ? cn('tc-mobile-nav-link', isActive && 'tc-mobile-nav-link--active')
          : cn('tc-nav-link', isActive && 'tc-nav-link--active')
      }
    >
      {label}
    </NavLink>
  );
};
