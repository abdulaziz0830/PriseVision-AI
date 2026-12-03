import { useState, type ReactElement } from 'react';
import { Activity, Database, Lock, Search } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components';
import { useDocumentTitle } from '@/hooks';
import './DashboardPage.scss';

export function DashboardPage(): ReactElement {
  useDocumentTitle('Overview — NarxRadar AI Admin');
  const [filterText, setFilterText] = useState('');

  return (
    <div className="nr-admin-dashboard">
      <div className="nr-admin-dashboard__header">
        <div>
          <h1 className="nr-admin-dashboard__title">Admin Console Foundation</h1>
          <p className="nr-admin-dashboard__subtitle">
            Operational shell for NarxRadar AI catalog moderation, merchant governance, and
            pricing intelligence workflows. Configured with shared SCSS design tokens and
            strict TypeScript boundaries.
          </p>
        </div>

        <Badge variant="secondary" size="md" showDot>
          Design System Ready
        </Badge>
      </div>

      <section className="nr-admin-dashboard__grid" aria-label="System foundation modules">
        <Card>
          <div className="nr-admin-dashboard__stat-top">
            <span className="nr-admin-dashboard__stat-label">Shared Token Layer</span>
            <Activity size={16} color="#024323" />
          </div>
          <p className="nr-admin-dashboard__stat-value nr-mono">100% Synced</p>
          <p className="nr-admin-dashboard__stat-note">
            Consumes canonical tokens from frontend/shared/styles without variable duplication.
          </p>
        </Card>

        <Card>
          <div className="nr-admin-dashboard__stat-top">
            <span className="nr-admin-dashboard__stat-label">API Transport</span>
            <Database size={16} color="#0DA85D" />
          </div>
          <p className="nr-admin-dashboard__stat-value nr-mono">Axios + RQ v5</p>
          <p className="nr-admin-dashboard__stat-note">
            Normalized ApiError handling and query cache defaults ready for backend endpoints.
          </p>
        </Card>

        <Card>
          <div className="nr-admin-dashboard__stat-top">
            <span className="nr-admin-dashboard__stat-label">Code Governance</span>
            <Lock size={16} color="#024323" />
          </div>
          <p className="nr-admin-dashboard__stat-value nr-mono">Strict TS + ESLint</p>
          <p className="nr-admin-dashboard__stat-note">
            Zero-any enforcement, consistent type imports, and isolated feature domains.
          </p>
        </Card>
      </section>

      <Card variant="default" padding="md">
        <div className="nr-admin-dashboard__controls">
          <Input
            label="Admin Component & Focus Verification"
            placeholder="Test input focus ring, error state, and button hierarchy..."
            value={filterText}
            onChange={(event) => {
              setFilterText(event.target.value);
            }}
            leftIcon={<Search size={16} />}
            hint="Foundation verification control (no backend requests)."
          />

          <div className="nr-admin-dashboard__buttons">
            <Button variant="primary">Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button
              variant="danger"
              onClick={() => {
                setFilterText('');
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
