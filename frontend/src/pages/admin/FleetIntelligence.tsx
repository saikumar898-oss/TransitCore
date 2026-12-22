import React, { useEffect, useState } from 'react';
import { RefreshCw, Send, Sparkles } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select } from '../../components/ui';
import { AnimatedCounter, SpotlightCard } from '../../components/visuals';
import {
  analyticsService,
  type AiInsightResponseDTO,
  type AnalyticsSummaryDTO,
  type ReportPeriod,
} from '../../services/analyticsService';
import { isMockApiEnabled } from '../../services/apiClient';

const PRESET_QUESTIONS = [
  'Summarize today’s fleet utilization, delays, and open incidents.',
  'Which routes have the highest average delay and why?',
  'Are there any critical maintenance risks or GPS reliability issues?',
];

export const FleetIntelligence: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [summary, setSummary] = useState<AnalyticsSummaryDTO | null>(null);
  const [question, setQuestion] = useState(PRESET_QUESTIONS[0]);
  const [insight, setInsight] = useState<AiInsightResponseDTO | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingSummary(true);
    analyticsService
      .getSummary(period)
      .then((res) => {
        if (active) setSummary(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load analytics.');
      })
      .finally(() => {
        if (active) setLoadingSummary(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const handleAsk = async (e?: React.FormEvent, overrideQ?: string) => {
    e?.preventDefault();
    const q = (overrideQ ?? question).trim();
    if (!q) return;
    setAsking(true);
    setError(null);
    try {
      const res = await analyticsService.askAssistant(q, period);
      setInsight(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to query Fleet Intelligence.');
    } finally {
      setAsking(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {error && <Alert variant="danger">{error}</Alert>}

      <ResponsiveGrid columns={4}>
        <SpotlightCard>
          <div className="tc-supporting-text">Active Fleet</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary-navy)', marginTop: '4px' }}>
            <AnimatedCounter value={summary?.fleetUtilization.active ?? 0} /> / {summary?.fleetUtilization.totalVehicles ?? 0}
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            {summary?.fleetUtilization.utilizationRatePct ?? 0}% utilization
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <div className="tc-supporting-text">Dual GPS Reliability</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-status-success)', marginTop: '4px' }}>
            <AnimatedCounter value={summary?.gpsReliability.reliabilityRatePct ?? 0} />%
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            {summary?.gpsReliability.dualConsistent ?? 0} dual-verified streams
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <div className="tc-supporting-text">On-Time Performance</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary-navy)', marginTop: '4px' }}>
            <AnimatedCounter value={summary?.routePerformance.onTimeRatePct ?? 0} />%
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            Avg delay {summary?.routePerformance.averageDelayMinutes ?? 0} min
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <div className="tc-supporting-text">Maintenance &amp; Incidents</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-status-warning)', marginTop: '4px' }}>
            <AnimatedCounter value={(summary?.maintenanceRisk.criticalOpen ?? 0) + (summary?.incidentAnalysis.openIncidents ?? 0)} />
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            {summary?.maintenanceRisk.criticalOpen ?? 0} critical • {summary?.incidentAnalysis.openIncidents ?? 0} open
          </div>
        </SpotlightCard>
      </ResponsiveGrid>

      <Card
        title={isMock ? 'AI Fleet Intelligence Assistant (Demo)' : 'AI Fleet Intelligence Assistant'}
        subtitle="Ask natural-language operational questions backed by deterministic Firestore metrics and Google Gemini"
        action={
          <div style={{ minWidth: '150px' }}>
            <Select
              aria-label="Reporting period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as ReportPeriod)}
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
                { value: 'monthly', label: 'Monthly' },
              ]}
            />
          </div>
        }
      >
        <form onSubmit={handleAsk} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {PRESET_QUESTIONS.map((pq) => (
              <Button
                key={pq}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuestion(pq);
                  handleAsk(undefined, pq);
                }}
              >
                {pq}
              </Button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '260px' }}>
              <Input
                label="Operational Question (No student PII is shared with Gemini)"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about delays, GPS reliability, attendance, or maintenance risk..."
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              isLoading={asking || loadingSummary}
              leftIcon={<Sparkles size={15} />}
              rightIcon={<Send size={14} />}
            >
              Analyze
            </Button>
          </div>
        </form>

        {insight && (
          <div
            className="tc-inline-card"
            style={{
              marginTop: 'var(--space-5)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-3)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontWeight: 700, color: 'var(--color-primary-navy)' }}>
                Fleet Intelligence Response
              </span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <StatusBadge
                  label={
                    insight.geminiStatus === 'ok'
                      ? insight.cached
                        ? 'Gemini (Cached)'
                        : 'Gemini Live'
                      : `Fallback (${insight.geminiStatus})`
                  }
                  tone={insight.geminiStatus === 'ok' ? 'success' : 'warning'}
                />
                <span className="tc-supporting-text" style={{ fontSize: '12px' }}>
                  Period: {insight.reportingPeriod.startDate} → {insight.reportingPeriod.endDate}
                </span>
              </div>
            </div>

            <p style={{ lineHeight: 1.6, fontSize: '14px' }}>{insight.answer}</p>

            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                Recommendations
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13.5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {insight.recommendations.map((rec) => (
                  <li key={rec}>{rec}</li>
                ))}
              </ul>
            </div>

            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '6px' }}>
                Deterministic Evidence &amp; Source Records
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--color-text-secondary)' }}>
                {insight.evidence.map((ev) => (
                  <li key={ev}>{ev}</li>
                ))}
              </ul>
              <div className="tc-supporting-text" style={{ marginTop: '8px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <RefreshCw size={12} />
                <span>Freshness: {new Date(insight.dataFreshness).toLocaleString()}</span>
                <span>•</span>
                <span>
                  Sources: {insight.sourceRecords.map((s) => `${s.collection}(${s.count})`).join(', ')}
                </span>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default FleetIntelligence;
