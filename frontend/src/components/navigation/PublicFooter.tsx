import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BusFront } from 'lucide-react';
import { PUBLIC_NAV_ITEMS, type PublicSectionItem } from '../../config/publicNavigation';
import { Container } from '../common';

export const PublicFooter: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (id: PublicSectionItem['id']) => {
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 80),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="tc-pub-footer">
      <Container>
        <div className="tc-pub-footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-control)',
                  backgroundColor: 'var(--color-primary-navy)',
                  color: 'var(--color-white)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-hidden="true"
              >
                <BusFront size={18} />
              </span>
              <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-white)' }}>
                TransitCore
              </span>
            </div>
            <p style={{ fontSize: '14px', lineHeight: 1.6, maxWidth: '380px', color: '#94A3B8' }}>
              Verify. Predict. Recover. Centralized institutional campus transportation operations,
              Dual GPS verification, QR boarding, and breakdown recovery.
            </p>
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-white)', marginBottom: '10px' }}>
              Sections
            </div>
            {PUBLIC_NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`/#${item.id}`}
                className="tc-pub-footer-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionLink(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-white)', marginBottom: '10px' }}>
              Institutional Portal
            </div>
            <Link to="/login" className="tc-pub-footer-link">Login Portal</Link>
            <Link to="/forgot-password" className="tc-pub-footer-link">Password Recovery</Link>
          </div>
        </div>

        <div
          style={{
            paddingTop: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '13px',
            color: '#94A3B8',
          }}
        >
          <span>TransitCore — Campus Transportation &amp; Fleet Management</span>
          <span>Closed Institutional Platform • Frontend Demonstration</span>
        </div>
      </Container>
    </footer>
  );
};
