import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { Container } from '../../components/common';
import { Card } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input } from '../../components/ui';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <Container>
      <div style={{ maxWidth: '460px', margin: 'var(--space-12) auto' }}>
        <Card
          title="Forgot Password"
          subtitle="Enter your registered institutional email to receive a password reset link."
        >
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Input
              label="Institutional Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@campus.edu"
              leftIcon={<Mail size={15} />}
              required
            />
            {sent && (
              <Alert variant="info" title="UI Preview">
                Firebase password reset email delivery is not connected yet. No email was sent.
              </Alert>
            )}
            <Button type="submit" variant="primary" fullWidth>
              Send Reset Instructions
            </Button>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: 'var(--color-primary-navy)' }}>
              <ArrowLeft size={14} />
              <span>Back to Login Portal</span>
            </Link>
          </form>
        </Card>
      </div>
    </Container>
  );
};

export default ForgotPassword;
