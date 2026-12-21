import React, { useState } from 'react';
import { ResponsiveGrid } from '../../components/common';
import { Card, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07 } from '../../data/demoData';
import type { DemoFeedback } from '../../types/domain';

export const FeedbackComplaints: React.FC = () => {
  const { feedbackList, addFeedback } = useDemoState();
  const student = DEMO_PASSENGERS_BUS_07[0];

  const [category, setCategory] = useState<DemoFeedback['category']>('schedule');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    addFeedback({
      submittedBy: student.name,
      institutionalId: student.institutionalId,
      category,
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubject('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <ResponsiveGrid columns={2}>
      <Card title="Submit Feedback or Complaint (Demo)" subtitle="Sent to Transport Admin review queue in local state">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as DemoFeedback['category'])}
            options={[
              { value: 'schedule', label: 'Schedule & Timing' },
              { value: 'route_stop', label: 'Route / Stop Request' },
              { value: 'vehicle', label: 'Vehicle Cleanliness / Condition' },
              { value: 'staff', label: 'Staff / Service Feedback' },
            ]}
          />
          <Input
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of your feedback"
            required
          />
          <Textarea
            label="Details"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Provide route, stop, or trip details..."
            required
          />
          {submitted && <Alert variant="success">Feedback recorded in local demonstration state.</Alert>}
          <Button type="submit" variant="primary">
            Submit Feedback
          </Button>
        </form>
      </Card>

      <Card title="My Submitted Feedback" subtitle={`${feedbackList.length} record(s)`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {feedbackList.map((fb) => (
            <div
              key={fb.id}
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 600 }}>{fb.subject}</span>
                <StatusBadge
                  label={fb.status}
                  tone={fb.status === 'reviewed' ? 'success' : 'info'}
                />
              </div>
              <p className="tc-supporting-text" style={{ marginTop: '4px' }}>
                {fb.message}
              </p>
              <div className="tc-supporting-text" style={{ fontSize: '12px', marginTop: '4px' }}>
                Submitted {fb.submittedAt}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </ResponsiveGrid>
  );
};

export default FeedbackComplaints;
