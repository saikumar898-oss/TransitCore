import React from 'react';
import { Link } from 'react-router-dom';
import { BusFront } from 'lucide-react';

export interface BrandLogoProps {
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ onClick }) => {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="tc-brand-link"
      aria-label="TransitCore — Campus Transportation Management Home"
    >
      <span className="tc-brand-icon" aria-hidden="true">
        <BusFront size={22} strokeWidth={2} />
      </span>
      <span className="tc-brand-text">
        <span className="tc-brand-name">TransitCore</span>
        <span className="tc-brand-tagline">Campus Transportation Management</span>
      </span>
    </Link>
  );
};
