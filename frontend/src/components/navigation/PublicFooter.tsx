import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
          <div className="tc-pub-footer-brand">
            <div className="tc-pub-footer-mark">
              <span className="tc-pub-footer-logo" aria-hidden="true">
                <BusFront size={18} />
              </span>
              <span className="tc-pub-footer-name">TransitCore</span>
            </div>
            <p>
              Campus transportation for AITAM. One operational record for verified location,
              boarding, seat capacity, and fleet recovery.
            </p>
          </div>

          <nav aria-label="Footer">
            <div className="tc-pub-footer-heading">Site</div>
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
          </nav>

          <div>
            <div className="tc-pub-footer-heading">Transport Office</div>
            <p className="tc-pub-footer-note">AITAM Campus, K. Kotturu</p>
            <p className="tc-pub-footer-note">Srikakulam corridor operations</p>
            <p className="tc-pub-footer-note">Accounts are issued by the Transport Office.</p>
          </div>
        </div>

        <div className="tc-pub-footer-bar">
          <span>© {new Date().getFullYear()} TransitCore. All rights reserved.</span>
          <span>Closed institutional platform</span>
        </div>
      </Container>
    </footer>
  );
};
