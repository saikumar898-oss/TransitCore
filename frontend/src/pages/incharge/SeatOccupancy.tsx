import React from 'react';
import { Armchair, Users } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, ProgressBar, StatCard } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';

export const InchargeSeatOccupancy: React.FC = () => {
  const { trips } = useDemoState();
  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const trip = trips.find((t) => t.id === 'trip-07-am')!;

  const availableStudent = Math.max(0, vehicle.studentSeats - trip.occupiedStudentSeats);
  const availableFaculty = Math.max(0, vehicle.facultySeats - trip.occupiedFacultySeats);
  const totalOccupied = trip.occupiedStudentSeats + trip.occupiedFacultySeats;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {(availableStudent === 0 || availableFaculty === 0) && (
        <Alert variant="danger" title="Capacity Limit Reached">
          One or more seat pools on Bus 07 have reached maximum capacity.
        </Alert>
      )}

      <ResponsiveGrid columns={3}>
        <StatCard
          label="Total Occupied"
          value={`${totalOccupied} / ${vehicle.totalSeats}`}
          meta={`${vehicle.totalSeats - totalOccupied} total seats remaining`}
          tone="info"
          icon={<BusIcon />}
        />
        <StatCard
          label="Student Seats"
          value={`${trip.occupiedStudentSeats} / ${vehicle.studentSeats}`}
          meta={`${availableStudent} available`}
          tone={availableStudent === 0 ? 'danger' : 'success'}
          icon={<Users size={20} />}
        />
        <StatCard
          label="Faculty Seats (incl. Incharge)"
          value={`${trip.occupiedFacultySeats} / ${vehicle.facultySeats}`}
          meta={`${availableFaculty} available`}
          tone={availableFaculty === 0 ? 'danger' : 'info'}
          icon={<Armchair size={20} />}
        />
      </ResponsiveGrid>

      <Card title="Separate Seat Pool Allocation (Bus 07)" subtitle="Student and faculty quotas are enforced independently.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <ProgressBar
            label={`Student Allocation (${trip.occupiedStudentSeats} of ${vehicle.studentSeats})`}
            value={trip.occupiedStudentSeats}
            max={vehicle.studentSeats}
            tone={availableStudent === 0 ? 'danger' : 'info'}
          />
          <ProgressBar
            label={`Faculty Allocation (${trip.occupiedFacultySeats} of ${vehicle.facultySeats})`}
            value={trip.occupiedFacultySeats}
            max={vehicle.facultySeats}
            tone={availableFaculty === 0 ? 'danger' : 'success'}
          />
        </div>
      </Card>
    </div>
  );
};

function BusIcon() {
  return <Armchair size={20} />;
}

export default InchargeSeatOccupancy;
