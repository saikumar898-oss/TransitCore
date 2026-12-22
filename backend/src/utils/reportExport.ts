import type { AnalyticsSummaryDTO } from '../models/analytics.model';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapePdfText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

export function buildAnalyticsCsv(summary: AnalyticsSummaryDTO): string {
  const rows: string[][] = [
    ['Section', 'Metric', 'Value'],
    ['Report', 'Scope', summary.roleScope],
    ['Report', 'Period', `${summary.reportingPeriod.period} (${summary.reportingPeriod.startDate} to ${summary.reportingPeriod.endDate})`],
    ['Report', 'Freshness', summary.dataFreshness],
    ['Fleet', 'Total Vehicles', String(summary.fleetUtilization.totalVehicles)],
    ['Fleet', 'Active Vehicles', String(summary.fleetUtilization.active)],
    ['Fleet', 'Utilization Rate %', String(summary.fleetUtilization.utilizationRatePct)],
    ['Attendance', 'Total Boardings', String(summary.attendanceAnalytics.totalBoardings)],
    ['Attendance', 'Student Boardings', String(summary.attendanceAnalytics.studentBoardings)],
    ['Attendance', 'Faculty Boardings', String(summary.attendanceAnalytics.facultyBoardings)],
    ['Attendance', 'Pending Offline Sync', String(summary.attendanceAnalytics.pendingOfflineSync)],
    ['GPS', 'Dual Consistent', String(summary.gpsReliability.dualConsistent)],
    ['GPS', 'Reliability Rate %', String(summary.gpsReliability.reliabilityRatePct)],
    ['Routes', 'Total Trips', String(summary.routePerformance.totalTrips)],
    ['Routes', 'On-Time Rate %', String(summary.routePerformance.onTimeRatePct)],
    ['Routes', 'Average Delay (min)', String(summary.routePerformance.averageDelayMinutes)],
    ['Maintenance', 'Open Critical Issues', String(summary.maintenanceRisk.criticalOpen)],
    ['Incidents', 'Open Incidents', String(summary.incidentAnalysis.openIncidents)],
    ['Feedback', 'Total Feedback', String(summary.feedbackAnalysis.totalFeedback)],
  ];
  return rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
}

export function buildAnalyticsExcelXml(summary: AnalyticsSummaryDTO): string {
  const metrics: Array<[string, string, string]> = [
    ['Report Scope', summary.roleScope, summary.reportingPeriod.period],
    ['Reporting Window', `${summary.reportingPeriod.startDate} to ${summary.reportingPeriod.endDate}`, summary.dataFreshness],
    ['Total Vehicles', String(summary.fleetUtilization.totalVehicles), `${summary.fleetUtilization.utilizationRatePct}% utilization`],
    ['Active / Available / Maintenance', `${summary.fleetUtilization.active} / ${summary.fleetUtilization.available} / ${summary.fleetUtilization.maintenance}`, `${summary.fleetUtilization.breakdown} breakdown`],
    ['Total Boardings', String(summary.attendanceAnalytics.totalBoardings), `${summary.attendanceAnalytics.studentBoardings} Stu / ${summary.attendanceAnalytics.facultyBoardings} Fac`],
    ['QR / Manual / Pending Sync', `${summary.attendanceAnalytics.qrBoardings} / ${summary.attendanceAnalytics.manualBoardings}`, `${summary.attendanceAnalytics.pendingOfflineSync} pending`],
    ['GPS Reliability', `${summary.gpsReliability.reliabilityRatePct}%`, `${summary.gpsReliability.dualConsistent} dual-verified`],
    ['Route On-Time Rate', `${summary.routePerformance.onTimeRatePct}%`, `Avg delay ${summary.routePerformance.averageDelayMinutes} min`],
    ['Open Critical Maintenance', String(summary.maintenanceRisk.criticalOpen), `${summary.maintenanceRisk.openRecords} total open`],
    ['Open Incidents', String(summary.incidentAnalysis.openIncidents), `${summary.incidentAnalysis.breakdowns} breakdowns`],
  ];

  const rowsXml = metrics
    .map(
      ([label, val, notes]) =>
        `<Row><Cell><Data ss:Type="String">${escapeXml(label)}</Data></Cell><Cell><Data ss:Type="String">${escapeXml(val)}</Data></Cell><Cell><Data ss:Type="String">${escapeXml(notes)}</Data></Cell></Row>`
    )
    .join('');

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="TransitCore Analytics">
  <Table>
   <Row>
    <Cell><Data ss:Type="String">Metric</Data></Cell>
    <Cell><Data ss:Type="String">Value</Data></Cell>
    <Cell><Data ss:Type="String">Details</Data></Cell>
   </Row>
   ${rowsXml}
  </Table>
 </Worksheet>
</Workbook>`;
}

export function buildAnalyticsPdf(summary: AnalyticsSummaryDTO): Buffer {
  const lines = [
    'TransitCore Fleet Intelligence & Analytics Report',
    `Institution: AITAM, K. Kotturu | Scope: ${summary.roleScope}`,
    `Period: ${summary.reportingPeriod.period} (${summary.reportingPeriod.startDate} to ${summary.reportingPeriod.endDate})`,
    `Generated: ${summary.dataFreshness}`,
    '----------------------------------------------------------------',
    `Fleet Utilization: ${summary.fleetUtilization.active}/${summary.fleetUtilization.totalVehicles} active (${summary.fleetUtilization.utilizationRatePct}%)`,
    `Attendance: ${summary.attendanceAnalytics.totalBoardings} total (${summary.attendanceAnalytics.studentBoardings} students, ${summary.attendanceAnalytics.facultyBoardings} faculty)`,
    `GPS Reliability: ${summary.gpsReliability.reliabilityRatePct}% (${summary.gpsReliability.dualConsistent} dual-consistent)`,
    `Route Performance: ${summary.routePerformance.onTimeRatePct}% on-time across ${summary.routePerformance.totalTrips} trips`,
    `Average Delay: ${summary.routePerformance.averageDelayMinutes} min | Open Incidents: ${summary.incidentAnalysis.openIncidents}`,
    `Maintenance Risk: ${summary.maintenanceRisk.criticalOpen} critical open (${summary.maintenanceRisk.openRecords} total open)`,
    `Demand Forecast: ${summary.demandForecast.available ? `${summary.demandForecast.projectedDailyPassengers} projected/day` : summary.demandForecast.reason}`,
  ];

  const textOps = lines
    .map((line, idx) => `BT /F1 11 Tf 48 ${750 - idx * 22} Td (${escapePdfText(line)}) Tj ET`)
    .join('\n');

  const objects: string[] = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
    `4 0 obj << /Length ${Buffer.byteLength(textOps, 'utf8')} >> stream\n${textOps}\nendstream endobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}
