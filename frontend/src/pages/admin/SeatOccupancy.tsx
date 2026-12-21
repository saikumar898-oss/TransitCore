import React from 'react';
import { Card, DataTable, ProgressBar } from '../../components/data-display';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_VEHICLES } from '../../data/demoData';
import type { DemoVehicle } from '../../types/domain';

export const AdminSeatOccupancy: React.FC = () => {
  const { trips } = useDemoState();

  return (
    <Card title="Fleet Seat Occupancy (Demo)" subtitle="Separate student and faculty seat utilization per vehicle" flush>
      <DataTable<DemoVehicle>
        data={DEMO_VEHICLES}
        rowKey={(v) => v.id}
        columns={[
          { key: 'bus', header: 'Vehicle', render: (v) => <span style={{ fontWeight: 600 }}>{v.busNumber}</span> },
          {
            key: 'student',
            header: 'Student Seats',
            render: (v) => {
              const trip = trips.find((t) => t.vehicleId === v.id && t.shift === 'Morning');
              const occ = trip?.occupiedStudentSeats ?? 0;
              return (
                <div style={{ minWidth: '160px' }}>
                  <ProgressBar label={`${occ} / ${v.studentSeats}`} value={occ} max={v.studentSeats} tone="info" />
                </div>
              );
            },
          },
          {
            key: 'faculty',
            header: 'Faculty Seats',
            render: (v) => {
              const trip = trips.find((t) => t.vehicleId === v.id && t.shift === 'Morning');
              const occ = trip?.occupiedFacultySeats ?? 0;
              return (
                <div style={{ minWidth: '160px' }}>
                  <ProgressBar label={`${occ} / ${v.facultySeats}`} value={occ} max={v.facultySeats} tone="success" />
                </div>
              );
            },
          },
          { key: 'total', header: 'Total Capacity', render: (v) => `${v.totalSeats} seats` },
        ]}
      />
    </Card>
  );
};

export default AdminSeatOccupancy;
