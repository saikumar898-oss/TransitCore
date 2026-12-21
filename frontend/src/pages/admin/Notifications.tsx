import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import type { UserRole } from '../../types/auth';

export const AdminNotifications: React.FC = () => {
  const { notifications, addBroadcastNotification } = useDemoState();
  const [targetRole, setTargetRole] = useState<'all' | UserRole>('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const targetRoles: UserRole[] =
      targetRole === 'all' ? ['student', 'driver', 'incharge', 'admin'] : [targetRole];

    addBroadcastNotification({
      targetRoles,
      title: `${title.trim()} (Demo)`,
      message: message.trim(),
      category: 'trip',
    });
    setTitle('');
    setMessage('');
    setSent(true);
  };

  return (
    <ResponsiveGrid columns={2}>
      <Card title="Broadcast Notice (Demo)" subtitle="Adds an in-app notification to selected role portals in local state.">
        <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Select
            label="Target Audience"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value as 'all' | UserRole)}
            options={[
              { value: 'all', label: 'All Portals' },
              { value: 'student', label: 'Students Only' },
              { value: 'driver', label: 'Drivers Only' },
              { value: 'incharge', label: 'Bus Incharges Only' },
            ]}
          />
          <Input
            label="Notification Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Evening departure rescheduled by 15 mins"
            required
          />
          <Textarea
            label="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter operational announcement..."
            required
          />
          {sent && <Alert variant="success">Broadcast added to local demonstration notifications.</Alert>}
          <Button type="submit" variant="primary" leftIcon={<Send size={15} />}>
            Send Demo Broadcast
          </Button>
        </form>
      </Card>

      <Card title="Recent System Notifications">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 600 }}>{n.title}</span>
                <StatusBadge label={n.category} tone="info" showDot={false} />
              </div>
              <p className="tc-supporting-text" style={{ marginTop: '4px' }}>
                {n.message}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </ResponsiveGrid>
  );
};

export default AdminNotifications;
