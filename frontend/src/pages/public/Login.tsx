import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BusFront, Eye, EyeOff } from 'lucide-react';
import { Alert } from '../../components/feedback';
import { Button, IconButton, Input } from '../../components/ui';

export const Login: React.FC = () => {
  const [institutionalId, setInstitutionalId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ institutionalId?: string; password?: string }>({});
  const [authNotice, setAuthNotice] = useState<string | null>(null);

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

    // Do not collect or store real credentials while Firebase Auth is pending.
    setPassword('');
    setAuthNotice('Firebase Authentication is not connected yet.');
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-dashboard-bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '400px' }}>
        {/* Centered TransitCore Branding */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            marginBottom: '24px',
          }}
        >
          <span
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary-navy)',
              color: 'var(--color-white)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            <BusFront size={20} />
          </span>
          <span
            style={{
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--color-primary-navy)',
            }}
          >
            TransitCore
          </span>
        </div>

        {/* White Login Panel (16px radius, subtle border & shadow) */}
        <div
          style={{
            backgroundColor: 'var(--color-white)',
            border: '1px solid var(--color-border-default)',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-sm)',
            padding: '28px',
          }}
        >
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 600,
              color: 'var(--color-text-primary)',
              marginBottom: '20px',
              textAlign: 'center',
            }}
          >
            Welcome back
          </h1>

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
                setAuthNotice(null);
              }}
              placeholder="Enter your institutional ID"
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
                    setAuthNotice(null);
                  }}
                  placeholder="Enter your password"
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
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-primary-navy)' }}
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {authNotice && <Alert variant="info">{authNotice}</Alert>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight size={16} />}
            >
              Sign in
            </Button>
          </form>
        </div>

        {/* Back to Home Link */}
        <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'center' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13.5px',
              fontWeight: 500,
              color: 'var(--color-text-secondary)',
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to home</span>
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Login;
