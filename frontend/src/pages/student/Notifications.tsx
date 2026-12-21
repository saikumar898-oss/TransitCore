import React from 'react';
import { Bell, Check } from 'lucide-react';
import { Card, EmptyState, StatusBadge } from '../../components/data-display';
import { Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';

export const StudentNotifications: React.FC = () => {
  const { notifications, markNotificationRead } = useDemoState();
  const list = notifications.filter((n) => n.targetRoles.includes('student'));

  return (
    <Card title="Student Notifications" subtitle="Trip updates, delays, and route notices">
      {list.length === 0 ? (
        <EmptyState title="No notifications" description="You have no route or delay alerts." icon={<Bell size={20} />} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {list.map((item) => (
            <div
              key={item.id}
              style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border-default)',
                backgroundColor: item.read ? 'var(--color-white)' : 'var(--color-soft-blue)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 'var(--space-4)',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 600 }}>{item.title}</span>
                  <StatusBadge label={item.category} tone="info" showDot={false} />
                </div>
                <p className="tc-supporting-text" style={{ marginTop: '4px' }}>
                  {item.message}
                </p>
                <div className="tc-supporting-text" style={{ fontSize: '12px', marginTop: '4px' }}>
                  {item.timestamp}
                </div>
              </div>
              {!item.read && (
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Check size={14} />}
                  onClick={() => markNotificationRead(item.id)}
                >
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default StudentNotifications;
