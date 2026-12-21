import React from 'react';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumb?: React.ReactNode;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  breadcrumb,
  actions,
}) => {
  return (
    <header>
      {breadcrumb}
      <div className="tc-page-header">
        <div>
          <h1 className="tc-page-heading">{title}</h1>
          {subtitle && (
            <p className="tc-supporting-text" style={{ marginTop: '4px' }}>
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            {actions}
          </div>
        )}
      </div>
    </header>
  );
};
