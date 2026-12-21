import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { Container } from '../../components/common';
import { Card } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input } from '../../components/ui';

export const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setPassword('');
    setConfirm('');
    setDone(true);
  };

  return (
    <Container>
      <div style={{ maxWidth: '460px', margin: 'var(--space-12) auto' }}>
        <Card title="Reset Password" subtitle="Choose a new password for your TransitCore account.">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input
              label="New Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock size={15} />}
              required
            />
            <Input
              label="Confirm Password"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              leftIcon={<Lock size={15} />}
              error={error ?? undefined}
              required
            />
            {done && (
              <Alert variant="info" title="UI Preview">
                Password reset form validated locally. Backend token verification is pending Firebase Auth.
              </Alert>
            )}
            <Button type="submit" variant="primary" fullWidth>
              Update Password
            </Button>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: 'var(--color-primary-navy)' }}>
              <ArrowLeft size={14} />
              <span>Return to Login Portal</span>
            </Link>
          </form>
        </Card>
      </div>
    </Container>
  );
};

export default ResetPassword;
