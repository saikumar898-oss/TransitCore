import React from 'react';
import { PageScaffold } from '../../components/common';

export const FeedbackComplaints: React.FC = () => (
  <PageScaffold
    title="Feedback & Complaints"
    portal="Student Portal"
    route="/student/feedback"
    description="Submit transportation feedback, stop requests, or service complaints to the Transport Admin."
  />
);
export default FeedbackComplaints;
