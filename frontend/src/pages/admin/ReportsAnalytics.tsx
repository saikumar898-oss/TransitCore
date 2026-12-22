import React, { useCallback, useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, ProgressBar, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Button, Input, Select } from '../../components/ui';
import { AnimatedCounter, SpotlightCard } from '../../components/visuals';
import {
  analyticsService,
  type AnalyticsSummaryDTO,
  type ReportPeriod,
} from '../../services/analyticsService';
import { isMockApiEnabled } from '../../services/apiClient';

export const ReportsAnalytics: React.FC = () => {
  const isMock = isMockApiEnabled();
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [summary, setSummary] = useState<AnalyticsSummaryDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await analyticsService.getSummary(
        period,
        period === 'custom' ? startDate : undefined,
        period === 'custom' ? endDate : undefined
      );
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [period, startDate, endDate]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    setExporting(format);
    setError(null);
    try {
      await analyticsService.exportReport(
        format,
        period,
        period === 'custom' ? startDate : undefined,
        period === 'custom' ? endDate : undefined
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to export ${format.toUpperCase()} report.`);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Card
        title={isMock ? 'Reports & Analytics (Demo)' : 'Reports & Analytics'}
        subtitle="Deterministic fleet, attendance, GPS reliability, route delay, and feedback analytics"
        action={
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
            <Select
              aria-label="Report period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as ReportPeriod)}
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
                { value: 'monthly', label: 'Monthly' },
                { value: 'custom', label: 'Custom Range' },
              ]}
            />
            {period === 'custom' && (
              <>
                <Input
                  aria-label="Start date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                  aria-label="End date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </>
            )}
          </div>
        }
      >
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <Button
            variant="primary"
            size="sm"
            isLoading={exporting === 'pdf'}
            leftIcon={<FileText size={15} />}
            onClick={() => handleExport('pdf')}
          >
            Download PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            isLoading={exporting === 'excel'}
            leftIcon={<FileSpreadsheet size={15} />}
            onClick={() => handleExport('excel')}
          >
            Download Excel
          </Button>
          <Button
            variant="secondary"
            size="sm"
            isLoading={exporting === 'csv'}
            leftIcon={<Download size={15} />}
            onClick={() => handleExport('csv')}
          >
            Download CSV
          </Button>
        </div>
      </Card>

      {error && <Alert variant="danger">{error}</Alert>}

      <ResponsiveGrid columns={4}>
        <SpotlightCard>
          <div className="tc-supporting-text">Tracked Trips</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary-navy)', marginTop: '4px' }}>
            <AnimatedCounter value={summary?.routePerformance.totalTrips ?? 0} />
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            {summary?.routePerformance.onTimeRatePct ?? 0}% on-time
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <div className="tc-supporting-text">Total Boardings</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-status-success)', marginTop: '4px' }}>
            <AnimatedCounter value={summary?.attendanceAnalytics.totalBoardings ?? 0} />
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            {summary?.attendanceAnalytics.studentBoardings ?? 0} Stu • {summary?.attendanceAnalytics.facultyBoardings ?? 0} Fac
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <div className="tc-supporting-text">GPS Reliability</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-primary-navy)', marginTop: '4px' }}>
            <AnimatedCounter value={summary?.gpsReliability.reliabilityRatePct ?? 0} />%
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            {summary?.gpsReliability.dualConsistent ?? 0} dual • {summary?.gpsReliability.mismatch ?? 0} mismatch
          </div>
        </SpotlightCard>

        <SpotlightCard>
          <div className="tc-supporting-text">Feedback &amp; Risk</div>
          <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-status-warning)', marginTop: '4px' }}>
            <AnimatedCounter value={(summary?.feedbackAnalysis.openFeedback ?? 0) + (summary?.maintenanceRisk.criticalOpen ?? 0)} />
          </div>
          <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
            {summary?.feedbackAnalysis.openFeedback ?? 0} open feedback • {summary?.maintenanceRisk.criticalOpen ?? 0} critical maint.
          </div>
        </SpotlightCard>
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card title="Route Delay Analysis" subtitle="Average delay in minutes by AITAM corridor">
          {loading ? (
            <div className="tc-supporting-text">Loading route metrics...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {(summary?.routePerformance.byRoute ?? []).map((r) => (
                <ProgressBar
                  key={r.routeId}
                  label={`${r.code} — ${r.name} (${r.avgDelayMinutes} min avg)`}
                  value={Math.min(30, r.avgDelayMinutes)}
                  max={30}
                  showValue={false}
                  tone={r.avgDelayMinutes > 10 ? 'danger' : r.avgDelayMinutes > 5 ? 'warning' : 'success'}
                />
              ))}
              {summary?.routePerformance.byRoute.length === 0 && (
                <div className="tc-supporting-text">No route delay records found for this period.</div>
              )}
            </div>
          )}
        </Card>

        <Card title="Historical Demand Forecast" subtitle="Deterministic trend projection (requires ≥ 5 service days)">
          {summary?.demandForecast.available ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <StatusBadge label="Forecast Ready" tone="success" />
                <span className="tc-supporting-text">
                  {summary.demandForecast.serviceDaysAnalyzed} service days analyzed
                </span>
              </div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary-navy)' }}>
                {summary.demandForecast.projectedDailyPassengers} projected passengers/day
              </div>
              <div className="tc-supporting-text">{summary.demandForecast.confidenceNote}</div>
            </div>
          ) : (
            <Alert variant="warning" title="Insufficient Historical Data">
              {summary?.demandForecast.reason ??
                'At least 5 distinct service days of trip & attendance records are required before generating passenger demand forecasts.'}
            </Alert>
          )}
        </Card>
      </ResponsiveGrid>
    </div>
  );
};

export default ReportsAnalytics;
