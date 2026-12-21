import React from 'react';
import { Link } from 'react-router-dom';
import { BusFront } from 'lucide-react';
import { Container } from '../common';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="tc-pub-footer">
      <Container>
        <div className="tc-pub-footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: 'var(--radius-md)',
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
              Verify. Predict. Recover. Institutional campus transportation operations, Dual GPS
              verification, QR boarding attendance, and breakdown recovery.
            </p>
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-white)', marginBottom: '12px' }}>
              Platform
            </div>
            <Link to="/" className="tc-pub-footer-link">Home</Link>
            <Link to="/about" className="tc-pub-footer-link">About</Link>
            <Link to="/features" className="tc-pub-footer-link">Features</Link>
            <Link to="/how-it-works" className="tc-pub-footer-link">How It Works</Link>
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-white)', marginBottom: '12px' }}>
              Access &amp; Support
            </div>
            <Link to="/login" className="tc-pub-footer-link">Login Portal</Link>
            <Link to="/contact" className="tc-pub-footer-link">Contact Support</Link>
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
          <span>Frontend Demonstration Build</span>
        </div>
      </Container>
    </footer>
  );
};
