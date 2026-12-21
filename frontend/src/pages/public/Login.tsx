import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bus,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Container } from '../../components/common';
import { Card } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Badge, Button, Divider, IconButton, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/auth';

interface RoleConfig {
  role: UserRole;
  label: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  inputType: 'text' | 'email';
  dashboardPath: string;
  icon: React.ReactNode;
}

const ROLE_OPTIONS: RoleConfig[] = [
  {
    role: 'student',
    label: 'Student',
    identifierLabel: 'Student ID / Roll Number',
    identifierPlaceholder: 'e.g. 22CS104',
    inputType: 'text',
    dashboardPath: '/student/dashboard',
    icon: <GraduationCap size={16} />,
  },
  {
    role: 'driver',
    label: 'Driver',
    identifierLabel: 'Driver ID',
    identifierPlaceholder: 'e.g. DRV-107',
    inputType: 'text',
    dashboardPath: '/driver/dashboard',
    icon: <Bus size={16} />,
  },
  {
    role: 'incharge',
    label: 'Bus Incharge',
    identifierLabel: 'Employee ID',
    identifierPlaceholder: 'e.g. EMP-207',
    inputType: 'text',
    dashboardPath: '/incharge/dashboard',
    icon: <UserCheck size={16} />,
  },
  {
    role: 'admin',
    label: 'Transport Admin',
    identifierLabel: 'Institutional Email',
    identifierPlaceholder: 'e.g. transport.admin@campus.edu',
    inputType: 'email',
    dashboardPath: '/admin/dashboard',
    icon: <ShieldCheck size={16} />,
  },
];

export const Login: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const navigate = useNavigate();
  const { setDevPreviewRole } = useAuth();
  const activeRole = ROLE_OPTIONS.find((r) => r.role === selectedRole) ?? ROLE_OPTIONS[0];

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setIdentifier('');
    setPassword('');
    setErrors({});
    setFormNotice(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { identifier?: string; password?: string } = {};

    const trimmedId = identifier.trim();
    if (!trimmedId) {
      nextErrors.identifier = `${activeRole.identifierLabel} is required.`;
    } else if (activeRole.role === 'admin' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)) {
      nextErrors.identifier = 'Enter a valid institutional email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Do not accept or store real credentials in this UI preview phase.
    setPassword('');
    setFormNotice(
      `Firebase Authentication is not active in this frontend UI phase. No credentials were stored. Use the Development-Only Portal Preview below to inspect the ${activeRole.label} dashboard.`
    );
  };

  const handleDevPreview = (roleConfig: RoleConfig) => {
    if (!import.meta.env.DEV) return;
    setDevPreviewRole(roleConfig.role);
    navigate(roleConfig.dashboardPath);
  };

  return (
    <Container>
      <div
        style={{
          padding: 'var(--space-10) 0',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'var(--space-8)',
          alignItems: 'start',
          maxWidth: '980px',
          margin: '0 auto',
        }}
      >
        <Card
          title="Institutional Login Portal"
          subtitle="Select your campus transportation role to sign in."
        >
          <div
            role="tablist"
            aria-label="Select user role"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 'var(--space-2)',
              marginBottom: 'var(--space-5)',
            }}
          >
            {ROLE_OPTIONS.map((option) => {
              const isSelected = option.role === selectedRole;
              return (
                <button
                  key={option.role}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleRoleSwitch(option.role)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-control)',
                    border: `1px solid ${
                      isSelected ? 'var(--color-primary-navy)' : 'var(--color-border-default)'
                    }`,
                    backgroundColor: isSelected ? 'var(--color-soft-blue)' : 'var(--color-white)',
                    color: isSelected ? 'var(--color-primary-navy)' : 'var(--color-text-secondary)',
                    fontWeight: isSelected ? 600 : 500,
                    fontSize: '13.5px',
                    cursor: 'pointer',
                  }}
                >
                  <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                    {option.icon}
                  </span>
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input
              label={activeRole.identifierLabel}
              type={activeRole.inputType}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={activeRole.identifierPlaceholder}
              error={errors.identifier}
              required
              autoComplete="off"
            />

            <div>
              <div style={{ position: 'relative' }}>
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  leftIcon={<Lock size={15} />}
                  error={errors.password}
                  required
                  autoComplete="off"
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
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-primary-navy)' }}
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {formNotice && (
              <Alert variant="info" title="UI Preview Mode">
                {formNotice}
              </Alert>
            )}

            <Button type="submit" variant="primary" fullWidth rightIcon={<ArrowRight size={16} />}>
              Sign In as {activeRole.label}
            </Button>
          </form>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Card
            title="Authentication Notice"
            subtitle="Role verification & access enforcement"
          >
            <p className="tc-supporting-text">
              TransitCore verifies institutional roles on the backend via Firebase Authentication
              before granting portal access. Role selection on this screen is never trusted without
              token verification.
            </p>
          </Card>

          {import.meta.env.DEV && (
            <Card
              title="Development-Only Portal Preview"
              subtitle="Not real authentication — disabled in production builds."
              action={<Badge variant="warning">DEV ONLY</Badge>}
            >
              <p className="tc-supporting-text" style={{ marginBottom: 'var(--space-4)' }}>
                Preview any role dashboard using centralized synthetic demonstration data (Bus 07 &amp;
                campus fleet):
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {ROLE_OPTIONS.map((option) => (
                  <Button
                    key={option.role}
                    variant="secondary"
                    fullWidth
                    leftIcon={option.icon}
                    rightIcon={<ArrowRight size={15} />}
                    onClick={() => handleDevPreview(option)}
                  >
                    Preview {option.label} Dashboard
                  </Button>
                ))}
              </div>
              <Divider />
              <p className="tc-supporting-text" style={{ fontSize: '12px' }}>
                Preview mode sets an in-session development flag (`import.meta.env.DEV` only) and
                does not represent authenticated production access.
              </p>
            </Card>
          )}
        </div>
      </div>
    </Container>
  );
};

export default Login;
