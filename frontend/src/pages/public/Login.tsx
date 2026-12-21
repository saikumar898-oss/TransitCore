import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, User } from 'lucide-react';
import { Container } from '../../components/common';
import { Alert } from '../../components/feedback';
import { Button, IconButton, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/auth';

const ROLE_DASHBOARDS: Record<UserRole, string> = {
  student: '/student/dashboard',
  driver: '/driver/dashboard',
  incharge: '/incharge/dashboard',
  admin: '/admin/dashboard',
};

export const Login: React.FC = () => {
  const [institutionalId, setInstitutionalId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ institutionalId?: string; password?: string }>({});
  const [authStatusMessage, setAuthStatusMessage] = useState<string | null>(null);
  const [devRole, setDevRole] = useState<UserRole>('student');

  const navigate = useNavigate();
  const { setDevPreviewRole } = useAuth();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { institutionalId?: string; password?: string } = {};

    if (!institutionalId.trim()) {
      nextErrors.institutionalId = 'Institutional ID is required.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Never trust client-side role selection or store/simulate real credentials.
    setPassword('');
    setAuthStatusMessage(
      'Firebase Authentication and backend credential verification are not connected yet. Role resolution will occur server-side once integrated.'
    );
  };

  const handleDevAccess = () => {
    if (!import.meta.env.DEV) return;
    setDevPreviewRole(devRole);
    navigate(ROLE_DASHBOARDS[devRole]);
  };

  return (
    <Container>
      <div
        style={{
          minHeight: 'calc(100vh - 280px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 0',
        }}
      >
        <div style={{ width: '100%', maxWidth: '420px' }}>
          {/* Minimal Institutional Header */}
          <div style={{ marginBottom: '24px' }}>
            <div className="tc-pub-eyebrow">Closed Institutional Access</div>
            <h1
              style={{
                fontSize: '26px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: 'var(--color-midnight-indigo)',
                lineHeight: 1.2,
              }}
            >
              Sign in to TransitCore
            </h1>
            <p className="tc-supporting-text" style={{ marginTop: '6px' }}>
              Enter your Transport Admin–issued institutional ID and password. Your portal role is
              verified automatically on sign-in.
            </p>
          </div>

          {/* Single Common Login Surface */}
          <div className="tc-pub-panel" style={{ padding: '28px' }}>
            <form
              onSubmit={handleSubmit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <Input
                label="Institutional ID"
                type="text"
                value={institutionalId}
                onChange={(e) => {
                  setInstitutionalId(e.target.value);
                  setAuthStatusMessage(null);
                }}
                placeholder="Enter your institutional ID"
                leftIcon={<User size={15} />}
                error={errors.institutionalId}
                required
                autoComplete="username"
              />

              <div>
                <div style={{ position: 'relative' }}>
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setAuthStatusMessage(null);
                    }}
                    placeholder="Enter your password"
                    leftIcon={<Lock size={15} />}
                    error={errors.password}
                    required
                    autoComplete="current-password"
                  />
                  <div style={{ position: 'absolute', right: '4px', top: '28px' }}>
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label={showPassword ? 'Hide password' : 'Show password'}
                      icon={showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      onClick={() => setShowPassword((prev) => !prev)}
                    />
                  </div>
                </div>
              </div>

              {authStatusMessage && (
                <Alert variant="info" title="Authentication Pending Integration">
                  {authStatusMessage}
                </Alert>
              )}

              <Button type="submit" variant="primary" size="lg" fullWidth rightIcon={<ArrowRight size={16} />}>
                Sign in
              </Button>
            </form>

            {/* Account Assistance */}
            <div
              style={{
                marginTop: '18px',
                paddingTop: '16px',
                borderTop: '1px solid var(--color-border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
                fontSize: '13px',
              }}
            >
              <Link
                to="/forgot-password"
                style={{ fontWeight: 500, color: 'var(--color-primary-navy)' }}
              >
                Forgot password?
              </Link>
              <Link to="/contact" style={{ color: 'var(--color-text-secondary)' }}>
                Account assistance
              </Link>
            </div>
          </div>

          <p
            className="tc-supporting-text"
            style={{ marginTop: '14px', textAlign: 'center', fontSize: '12.5px' }}
          >
            Accounts are provisioned exclusively by your Transport Admin. Public registration is not
            available.
          </p>

          {/* Separate Development-Only Testing Access (disabled in production) */}
          {import.meta.env.DEV && (
            <details
              style={{
                marginTop: '24px',
                padding: '12px 16px',
                backgroundColor: 'var(--color-dashboard-bg)',
                border: '1px dashed var(--color-border-default)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              <summary
                style={{
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer',
                }}
              >
                Development Testing Access (DEV build only)
              </summary>
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                }}
              >
                <select
                  aria-label="Select development preview role"
                  className="tc-select"
                  style={{ height: '36px', flex: 1 }}
                  value={devRole}
                  onChange={(e) => setDevRole(e.target.value as UserRole)}
                >
                  <option value="student">student</option>
                  <option value="driver">driver</option>
                  <option value="incharge">incharge</option>
                  <option value="admin">admin</option>
                </select>
                <Button size="sm" variant="secondary" onClick={handleDevAccess}>
                  Open Portal
                </Button>
              </div>
            </details>
          )}
        </div>
      </div>
    </Container>
  );
};

export default Login;
