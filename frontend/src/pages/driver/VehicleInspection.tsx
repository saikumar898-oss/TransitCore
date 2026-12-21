import React from 'react';
import { Card, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { useDemoState } from '../../context/DemoStateContext';
import type { DemoInspectionItem } from '../../types/domain';

export const VehicleInspection: React.FC = () => {
  const { bus07Inspection, updateInspectionItem } = useDemoState();
  const hasBlocked = bus07Inspection.some(
    (i) => i.mandatory && (i.status === 'critical' || i.status === 'pending')
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert
        variant={hasBlocked ? 'danger' : 'success'}
        title={hasBlocked ? 'Pre-Trip Safety Gate: Blocked' : 'Pre-Trip Safety Gate: Passed'}
      >
        {hasBlocked
          ? 'Mandatory inspection items are pending or marked critical. Trip start is blocked until resolved.'
          : 'All mandatory Bus 07 inspection checks passed.'}
      </Alert>

      <Card
        title="Mandatory Pre-Trip Inspection Checklist (Bus 07)"
        subtitle="Complete while vehicle is stationary prior to departure."
        action={
          <StatusBadge
            label={hasBlocked ? 'Action Required' : 'Ready'}
            tone={hasBlocked ? 'danger' : 'success'}
          />
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {bus07Inspection.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                padding: '12px',
                border: '1px solid var(--color-border-default)',
                borderRadius: 'var(--radius-control)',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{item.label}</div>
                <div className="tc-supporting-text">
                  Category: {item.category} • {item.mandatory ? 'Mandatory' : 'Optional'}
                </div>
              </div>
              <select
                aria-label={`Inspection status for ${item.label}`}
                className="tc-select"
                style={{ width: '150px' }}
                value={item.status}
                onChange={(e) =>
                  updateInspectionItem(item.id, e.target.value as DemoInspectionItem['status'])
                }
              >
                <option value="pass">Pass</option>
                <option value="attention">Needs Attention</option>
                <option value="critical">Critical Issue</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default VehicleInspection;
