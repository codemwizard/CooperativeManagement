/**
 * apps/workspace/src/shell/AppShell.tsx
 *
 * Main workspace layout: left nav, org header, content area, provenance drawer.
 * WP-1.9.2
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LeftNav } from './LeftNav.js';
import { OrgHeader } from './OrgHeader.js';
import { ProvenanceDrawer, type ProvenanceFacts } from './ProvenanceDrawer.js';
import { CapabilityGapPage } from './CapabilityGapPage.js';
import { EvidenceRegisterPage } from '../routes/EvidenceRegisterPage.js';
import { InstitutionalFindingsPage } from '../routes/InstitutionalFindingsPage.js';
import { MembersPage } from '../routes/MembersPage.js';
import { DemoPanel } from '../demo/DemoPanel.js';
import { readDemoResetAvailability, resetDemoFixture } from '../api/auth-client.js';
import { publishUiTelemetry } from '../telemetry/ui-telemetry.js';
import { readWorkspaceContext } from '../api/workspace-client.js';
import { isOrganizationInContext, presentWorkspaceContexts, selectWorkspaceContext } from '../presenters/present-workspace-context.js';
import type { WorkspaceContextFactsContract } from '@symphony/contracts';
import './workspace-shell.css';

const DEMO_CONTROLS_ENABLED = import.meta.env.VITE_DEMO === 'true';


export function AppShell(): React.ReactElement {
  const [demoResetAvailable, setDemoResetAvailable] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [provenanceFacts, setProvenanceFacts] = useState<ProvenanceFacts | undefined>();
  const [workspaceFacts, setWorkspaceFacts] = useState<WorkspaceContextFactsContract | null>(null);
  const [contextLoadFailed, setContextLoadFailed] = useState(false);
  const [selectedContextId, setSelectedContextId] = useState<string | null>(null);
  const provenanceTriggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { cooperativeId } = useParams<{ cooperativeId?: string }>();
  const contexts = React.useMemo(() => workspaceFacts ? presentWorkspaceContexts(workspaceFacts) : [], [workspaceFacts]);

  useEffect(() => {
    if (!DEMO_CONTROLS_ENABLED) return;
    let mounted = true;
    void readDemoResetAvailability().then((available) => { if (mounted) setDemoResetAvailable(available); });
    return () => { mounted = false; };
  }, []);
  const requestedContextId = new URLSearchParams(location.search).get('context');
  const selectedContext = selectWorkspaceContext(contexts, {
    requestedContextId,
    selectedContextId,
    cooperativeId,
    pathname: location.pathname,
  });
  const requestedOrganizationAllowed = cooperativeId && selectedContext
    ? isOrganizationInContext(selectedContext, cooperativeId)
    : true;
  const activeOrganizationId = cooperativeId && requestedOrganizationAllowed
    ? cooperativeId
    : selectedContext?.organizationId;
  const basePath = activeOrganizationId ? `/coop/${encodeURIComponent(activeOrganizationId)}` : '/workspace';
  const requestedPath = location.pathname === basePath || location.pathname === `${basePath}/`
    ? ''
    : location.pathname.startsWith(`${basePath}/`) ? location.pathname.slice(basePath.length + 1) : '';
  const directMembersAccessAllowed = requestedPath === 'members'
    && (selectedContext?.persona === 'secretary' || selectedContext?.persona === 'internal_verifier');
  const requestedRouteAllowed = !registeredWorkspacePaths.has(requestedPath)
    || directMembersAccessAllowed
    || Boolean(selectedContext?.navigation.some((area) => area.path === requestedPath));
  const closeProvenance = useCallback(() => {
    setDrawerOpen(false);
    setProvenanceFacts(undefined);
  }, []);
  const openProvenance = useCallback(() => setDrawerOpen(true), []);

  useEffect(() => {
    let mounted = true;
    void readWorkspaceContext().then((facts) => {
      if (mounted) {
        setWorkspaceFacts(facts);
      }
    }).catch(() => { if (mounted) setContextLoadFailed(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const area = selectedContext?.navigation.find((candidate) => location.pathname.endsWith(`/${candidate.path}`));
    const isWorkspaceRoot = location.pathname === basePath || location.pathname === `${basePath}/`;
    document.title = `${area?.label ?? (isWorkspaceRoot ? 'Overview' : 'Page not found')} | Symphony Workspace`;
    document.querySelector<HTMLElement>('#main-content h1')?.focus({ preventScroll: true });
  }, [basePath, location.pathname, selectedContext?.id,
    selectedContext?.navigation.find((candidate) => location.pathname.endsWith(`/${candidate.path}`))?.label]);

  useEffect(() => {
    if (import.meta.env.VITE_ENABLE_UI_TELEMETRY === 'true' && selectedContext) {
      publishUiTelemetry(location.pathname);
    }
  }, [location.pathname, selectedContext?.id]);

  const selectContext = (contextId: string): void => {
    const next = contexts.find((context) => context.id === contextId);
    if (!next) return;
    setSelectedContextId(next.id);
    const contextOrganizationId = next.persona === 'pfi_analyst' ? next.scopeOrganizationIds[0] : next.organizationId;
    const rootPath = contextOrganizationId ? `/coop/${encodeURIComponent(contextOrganizationId)}` : '/workspace';
    navigate(`${rootPath}?context=${encodeURIComponent(next.id)}`);
  };

  if (!workspaceFacts && !contextLoadFailed) return <main id="main-content" aria-busy="true"><p role="status">Loading your workspace context…</p></main>;
  if (contextLoadFailed) return <WorkspaceMessage heading="Workspace unavailable" message="Your current workspace context could not be loaded. Refresh the page or sign in again." />;
  if (!selectedContext) return <WorkspaceMessage heading="No active workspace context" message="Your account has no current cooperative membership or assigned work context." />;
  if (!requestedOrganizationAllowed) return <WorkspaceMessage heading="Workspace context unavailable" message="This organization is outside your current workspace authority." />;
  if (!requestedRouteAllowed) return <WorkspaceMessage heading="Workflow unavailable" message="Your current workspace authority does not include this workflow." />;

  const routeContent = (() => {
    switch (requestedPath) {
      case '': case 'overview': return <CapabilityGapPage module="Overview" />;
      case 'identity': return <CapabilityGapPage module="Identity" />;
      case 'enrolment': return <CapabilityGapPage module="Enrolment and authority" />;
      case 'bylaws': return <CapabilityGapPage module="By-laws and requirements" blockedAction={selectedContext.persona === 'secretary'} />;
      case 'governance': return <CapabilityGapPage module="Governance" />;
      case 'people': return <CapabilityGapPage module="People and appointments" />;
      case 'meetings': return <CapabilityGapPage module="Meetings and resolutions" />;
      case 'financial-records': return <CapabilityGapPage module="Financial records" />;
      case 'committees': return <CapabilityGapPage module="Committees" />;
      case 'audit': return <CapabilityGapPage module="Audit and education" />;
      case 'evidence': return activeOrganizationId
        ? <EvidenceRegisterPage organizationId={activeOrganizationId} onOpenProvenance={(facts) => {
          setProvenanceFacts(facts);
          setDrawerOpen(true);
        }} />
        : <CapabilityGapPage module="Evidence register" />;
      case 'institutional-findings': return activeOrganizationId && selectedContext.persona === 'pfi_analyst'
        ? <InstitutionalFindingsPage organizationId={activeOrganizationId} />
        : <CapabilityGapPage module="Institutional findings" />;
      case 'members': return activeOrganizationId && ['secretary', 'internal_verifier'].includes(selectedContext.persona)
        ? <MembersPage organizationId={activeOrganizationId} />
        : <CapabilityGapPage module="Members" />;
      case 'findings': return <CapabilityGapPage module="Findings and next actions" />;
      case 'verification-queue': return <CapabilityGapPage module="Verification queue" />;
      case 'pipeline': return <CapabilityGapPage module="Pipeline" />;
      case 'cohort': return <CapabilityGapPage module="Cohort" />;
      case 'directory': return <CapabilityGapPage module="Directory" />;
      case 'legal-catalogue': return <CapabilityGapPage module="Legal catalogue review" />;
      case 'delegations': return <CapabilityGapPage module="Delegations" />;
      case 'capability-gaps': return <CapabilityGapPage module="Capability gaps" />;
      case 'certificate-details': return <CapabilityGapPage module="Certificate details" />;
      case 'create-officer-accounts': return <CapabilityGapPage module="Create officer accounts" />;
      case 'hand-over': return <CapabilityGapPage module="Hand over" />;
      case 'my-activities': return <CapabilityGapPage module="My activities" />;
      case 'my-household': return <CapabilityGapPage module="My household" />;
      default: return <WorkspaceNotFound />;
    }
  })();

  return (
    <div className="app-shell" style={styles.shell}>
      <a className="workspace-skip-link" href="#main-content">Skip to main content</a>
      <OrgHeader {...(selectedContext.organizationName ? { orgName: selectedContext.organizationName } : {})}
        provenanceButtonRef={provenanceTriggerRef} onOpenProvenance={openProvenance} />
      <div className="app-shell-body" style={styles.body}>
        <aside aria-label="Current workflow and navigation" style={styles.navigationColumn}>
          <label style={styles.contextLabel} htmlFor="workspace-context-select">Current workflow</label>
          <select
            id="workspace-context-select"
            value={selectedContext.id}
            onChange={(event) => selectContext(event.currentTarget.value)}
            style={styles.contextSelect}
          >
            {contexts.map((context) => <option key={context.id} value={context.id}>{context.label}</option>)}
          </select>
          <LeftNav basePath={basePath} contextId={selectedContext.id} items={selectedContext.navigation} />
        </aside>
        <main id="main-content" style={styles.main} tabIndex={-1}>
          {routeContent}
        </main>
        {drawerOpen && (
          <ProvenanceDrawer {...(provenanceFacts ? { facts: provenanceFacts } : {})} onClose={closeProvenance} />
        )}
      </div>
      {DEMO_CONTROLS_ENABLED && demoResetAvailable && <DemoPanel onReset={resetDemoFixture} />}
    </div>
  );
}

function WorkspaceMessage({ heading, message }: { heading: string; message: string }): React.ReactElement {
  return <main id="main-content" tabIndex={-1}><h1 tabIndex={-1}>{heading}</h1><p>{message}</p></main>;
}

function WorkspaceNotFound(): React.ReactElement {
  return (
    <section aria-labelledby="workspace-not-found-heading">
      <h1 id="workspace-not-found-heading" tabIndex={-1}>Page not found</h1>
      <p>This workspace route is not available.</p>
      <Link to="/workspace/overview">Return to Overview</Link>
    </section>
  );
}

const styles = {
  shell: {
    display: 'flex',
    flexDirection: 'column' as const,
    minHeight: '100vh',
    fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
    color: '#212529',
    background: '#f8f9fa',
  },
  body: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  navigationColumn: { width: '264px', minWidth: '264px', background: '#ffffff', borderRight: '1px solid #dee2e6' },
  contextLabel: { display: 'block', padding: '0.75rem 1rem 0.25rem', color: '#495057', fontSize: '0.75rem', fontWeight: 600 },
  contextSelect: { boxSizing: 'border-box' as const, width: 'calc(100% - 2rem)', margin: '0 1rem 0.5rem', padding: '0.5rem', border: '1px solid #adb5bd', borderRadius: '0.25rem', background: '#ffffff', color: '#212529' },
  main: {
    flex: 1,
    padding: '2rem',
    overflow: 'auto',
    outline: 'none',
  },
};

const registeredWorkspacePaths = new Set([
  'overview', 'identity', 'enrolment', 'bylaws', 'governance', 'people', 'meetings', 'committees',
  'audit', 'evidence', 'findings', 'verification-queue', 'pipeline', 'cohort', 'directory',
  'legal-catalogue', 'delegations', 'capability-gaps', 'certificate-details',
  'create-officer-accounts', 'hand-over', 'my-activities', 'my-household', 'financial-records',
  'institutional-findings', 'members',
]);

