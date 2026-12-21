import React from 'react';
import { Container, PageHeader, ResponsiveGrid } from './index';
import { Card } from '../data-display';
import { Badge } from '../ui';

export interface PageSectionSummary {
  title: string;
  summary: string;
}

export interface PageScaffoldProps {
  title: string;
  portal: string;
  route: string;
  description: string;
  sections?: PageSectionSummary[];
}

export const PageScaffold: React.FC<PageScaffoldProps> = ({
  title,
  portal,
  route,
  description,
  sections = [],
}) => {
  return (
    <Container>
      <div style={{ padding: 'var(--space-6) 0' }}>
        <PageHeader
          title={title}
          subtitle={description}
          actions={<Badge variant="info">{portal}</Badge>}
        />

        {sections.length > 0 ? (
          <ResponsiveGrid columns={sections.length === 2 ? 2 : 3}>
            {sections.map((section) => (
              <Card key={section.title} title={section.title}>
                <p className="tc-supporting-text">{section.summary}</p>
              </Card>
            ))}
          </ResponsiveGrid>
        ) : (
          <Card>
            <p className="tc-supporting-text">
              Route: <code>{route}</code>
            </p>
          </Card>
        )}
      </div>
    </Container>
  );
};
