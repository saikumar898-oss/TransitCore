import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { Container } from '../../components/common';
import { Alert } from '../../components/feedback';
import { Button, Input, Select, Textarea } from '../../components/ui';

const TRANSPORT_FAQS = [
  {
    q: 'Do students need a smartphone to record boarding attendance?',
    a: 'No. Every student has a unique passenger QR identifier associated with their institutional ID card. The Bus Incharge scans it on boarding or uses audited manual verification.',
  },
  {
    q: 'What happens if both onboard GPS devices lose internet connectivity?',
    a: 'TransitCore displays the last known stop and timestamp and clearly labels the state as offline. It never presents stale coordinates as confirmed live tracking.',
  },
  {
    q: 'How are student and faculty seat capacities managed?',
    a: 'Each vehicle has configurable student and faculty seat pools (for example, 60 student seats and 10 faculty seats including the bus incharge) enforced independently.',
  },
  {
    q: 'Can a driver start a trip if a critical safety check fails?',
    a: 'No. Mandatory pre-trip inspection items and unresolved critical maintenance records block trip dispatch until resolved.',
  },
];

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('route_schedule');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (!name.trim()) nextErrors.name = 'Full name is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid institutional email address.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please enter at least 10 characters describing your inquiry.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div>
      <section className="tc-pub-hero" style={{ padding: '48px 0' }}>
        <Container>
          <div style={{ maxWidth: '680px' }}>
            <div className="tc-pub-eyebrow">Campus Transport Support</div>
            <h1 className="tc-pub-hero-title" style={{ fontSize: 'clamp(1.875rem, 3vw, 2.5rem)' }}>
              Contact &amp; Institutional Support
            </h1>
            <p className="tc-body-text" style={{ color: 'var(--color-text-secondary)' }}>
              Submit route inquiries, QR pass questions, or portal onboarding requests. This form
              runs in local demonstration mode until backend ticket submission is connected.
            </p>
          </div>
        </Container>
      </section>

      <section className="tc-pub-section">
        <Container>
          <div className="tc-pub-split" style={{ alignItems: 'start' }}>
            <div className="tc-pub-panel">
              <h2 className="tc-card-heading" style={{ marginBottom: '4px' }}>
                Transport Inquiry Form (Demonstration)
              </h2>
              <p className="tc-supporting-text" style={{ marginBottom: '18px' }}>
                Validates inputs locally without transmitting data to an external server.
              </p>

              <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="Enter your full name"
                  error={errors.name}
                  required
                />
                <Input
                  label="Institutional Email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="Enter your institutional email"
                  error={errors.email}
                  required
                />
                <Select
                  label="Inquiry Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={[
                    { value: 'route_schedule', label: 'Route & Pickup Schedule' },
                    { value: 'qr_boarding', label: 'Student QR Pass & Attendance' },
                    { value: 'portal_access', label: 'Role Access & Portal Support' },
                    { value: 'safety_incident', label: 'Safety & Operational Feedback' },
                  ]}
                />
                <Textarea
                  label="Message"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="Describe your transport inquiry or support request..."
                  error={errors.message}
                  required
                />
                {submitted && (
                  <Alert variant="info" title="Demonstration Submission Validated">
                    Form validation succeeded locally. Backend inquiry persistence is pending
                    server integration.
                  </Alert>
                )}
                <Button type="submit" variant="primary">
                  Validate &amp; Submit Preview
                </Button>
              </form>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="tc-pub-panel">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, marginBottom: '10px' }}>
                  <Info size={17} color="var(--color-primary-navy)" />
                  <span>Institutional Support Channels</span>
                </div>
                <p className="tc-supporting-text" style={{ marginBottom: '12px' }}>
                  In a live campus deployment, this panel displays your institution’s verified
                  Transport Control Desk office location, control room extension, and official
                  support email configured by the Transport Admin.
                </p>
                <div className="tc-pub-list-row">
                  <span className="tc-supporting-text">Authenticated Users</span>
                  <span style={{ fontSize: '13.5px', fontWeight: 500 }}>
                    Use Feedback &amp; Complaints inside Student Portal
                  </span>
                </div>
                <div className="tc-pub-list-row">
                  <span className="tc-supporting-text">Emergency Coordination</span>
                  <span style={{ fontSize: '13.5px', fontWeight: 500 }}>
                    Handled via Driver / Incharge Incident Reporting
                  </span>
                </div>
              </div>

              <div className="tc-pub-panel">
                <h2 className="tc-card-heading" style={{ marginBottom: '12px' }}>
                  Frequently Asked Transport Questions
                </h2>
                <div>
                  {TRANSPORT_FAQS.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={item.q} className="tc-pub-list-row" style={{ flexDirection: 'column', gap: '6px' }}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            background: 'none',
                            border: 0,
                            padding: 0,
                            textAlign: 'left',
                            fontWeight: 600,
                            fontSize: '14px',
                            color: 'var(--color-text-primary)',
                            cursor: 'pointer',
                          }}
                        >
                          <span>{item.q}</span>
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        {isOpen && (
                          <p className="tc-supporting-text" style={{ marginTop: '4px' }}>
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default Contact;
