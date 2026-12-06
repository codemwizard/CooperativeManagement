import React, { useEffect, useRef } from 'react';

export interface ProvenanceFacts {
  readonly audience: 'cooperative' | 'verifier' | 'institutional';
  readonly source: { readonly reference: string; readonly version: string; readonly suppliedAt: string | null } | null;
  readonly assessment: { readonly state: string; readonly assessedAt: string | null; readonly scope: string | null; readonly assuranceClass: string | null } | null;
  readonly verifier: { readonly name: string | null; readonly institution: string | null } | null;
  readonly institutionalDecision: { readonly decision: string; readonly decidedAt: string | null } | null;
  readonly disputes: readonly string[] | null;
  readonly history: readonly { readonly label: string; readonly occurredAt: string | null }[] | null;
  readonly dutyProcess: string | null;
  readonly limitation: string | null;
}

interface ProvenanceDrawerProps {
  readonly facts?: ProvenanceFacts;
  readonly onClose: () => void;
}

export function ProvenanceDrawer({ facts, onClose }: ProvenanceDrawerProps): React.ReactElement {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable?.length) {
          e.preventDefault();
          closeRef.current?.focus();
          return;
        }
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !dialogRef.current?.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !dialogRef.current?.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div ref={dialogRef} role="dialog" aria-labelledby="provenance-heading" aria-modal="true" style={styles.drawer}>
      <div style={styles.header}>
        <h2 id="provenance-heading" style={styles.title}>Provenance</h2>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close provenance drawer" style={styles.closeBtn}>✕</button>
      </div>
      <div style={styles.body}>
        {!facts ? <p>No record is selected. Open provenance from a record to see its available history.</p> : <ProvenanceContent facts={facts} />}
      </div>
    </div>
  );
}

function ProvenanceContent({ facts }: { readonly facts: ProvenanceFacts }): React.ReactElement {
  const mayShowVerifier = facts.audience !== 'institutional';
  return (
    <div>
      <section aria-labelledby="provenance-source-heading">
        <h3 id="provenance-source-heading">Source evidence — supplied</h3>
        <dl>
          <Fact label="Reference" value={facts.source?.reference ?? null} />
          <Fact label="Version" value={facts.source ? `Version ${facts.source.version}` : null} />
          <Fact label="Supplied" value={facts.source?.suppliedAt ? readableTime(facts.source.suppliedAt) : null} />
        </dl>
      </section>
      <section aria-labelledby="provenance-submission-heading">
        <h3 id="provenance-submission-heading">Admitted or submitted</h3>
        <p>Unavailable.</p>
      </section>
      <section aria-labelledby="provenance-approval-heading">
        <h3 id="provenance-approval-heading">Officially approved</h3>
        <p>Unavailable.</p>
      </section>
      <section aria-labelledby="provenance-assessment-heading">
        <h3 id="provenance-assessment-heading">Assessment</h3>
        <dl>
          <Fact label="State" value={facts.assessment ? assessmentLabel(facts.assessment.state) : null} />
          <Fact label="Assessed" value={facts.assessment?.assessedAt ? readableTime(facts.assessment.assessedAt) : null} />
          <Fact label="Scope" value={facts.assessment?.scope ?? null} />
          <Fact label="Assurance class" value={facts.assessment?.assuranceClass ?? null} />
        </dl>
      </section>
      <section aria-labelledby="provenance-verified-heading">
        <h3 id="provenance-verified-heading">Verified (class, scope, version)</h3>
        <dl>
          <Fact label="State" value={facts.assessment ? assessmentLabel(facts.assessment.state) : null} />
          <Fact label="Class" value={facts.assessment?.assuranceClass ?? null} />
          <Fact label="Scope" value={facts.assessment?.scope ?? null} />
          <Fact label="Version" value={facts.source ? `Version ${facts.source.version}` : null} />
        </dl>
      </section>
      <section aria-labelledby="provenance-verifier-heading">
        <h3 id="provenance-verifier-heading">Verifier action</h3>
        <dl>
          <Fact label="Actor" value={mayShowVerifier ? facts.verifier?.name ?? null : null} />
          <Fact label="Institution" value={mayShowVerifier ? facts.verifier?.institution ?? null : null} />
        </dl>
      </section>
      <section aria-labelledby="provenance-institution-heading">
        <h3 id="provenance-institution-heading">Institutional decision</h3>
        <dl>
          <Fact label="Decision" value={facts.institutionalDecision?.decision ?? null} />
          <Fact label="Decided" value={facts.institutionalDecision?.decidedAt ? readableTime(facts.institutionalDecision.decidedAt) : null} />
        </dl>
      </section>
      <section aria-labelledby="provenance-disputes-heading">
        <h3 id="provenance-disputes-heading">Disputes</h3>
        {facts.disputes === null ? <p>Unavailable.</p> : facts.disputes.length ? <ul>{facts.disputes.map((dispute) => <li key={dispute}>{dispute}</li>)}</ul> : <p>None recorded.</p>}
      </section>
      <section aria-labelledby="provenance-history-heading">
        <h3 id="provenance-history-heading">History</h3>
        {facts.history === null ? <p>Unavailable.</p> : facts.history.length ? <ol>{facts.history.map((item, index) => <li key={`${item.label}-${index}`}>{item.label}{item.occurredAt ? ` — ${readableTime(item.occurredAt)}` : ''}</li>)}</ol> : <p>None recorded.</p>}
      </section>
      <section aria-labelledby="provenance-duty-heading">
        <h3 id="provenance-duty-heading">Duty process</h3>
        <p>{facts.dutyProcess ?? 'Unavailable.'}</p>
      </section>
      <section aria-labelledby="provenance-limitation-heading">
        <h3 id="provenance-limitation-heading">Limitation</h3>
        <p>{facts.limitation ?? 'Unavailable.'}</p>
      </section>
    </div>
  );
}

function Fact({ label, value }: { readonly label: string; readonly value: string | null }): React.ReactElement {
  return <div><dt>{label}</dt><dd>{value ?? 'Unavailable'}</dd></div>;
}

function assessmentLabel(state: string): string {
  if (state === 'supports_claim') return 'Supports the claim';
  if (state === 'does_not_support_claim') return 'Does not support the claim';
  if (state === 'inconclusive') return 'Inconclusive';
  return 'Unavailable';
}

function readableTime(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'Unavailable' : parsed.toLocaleString();
}

const styles = {
  drawer: { width: '320px', minWidth: '320px', background: '#ffffff', borderLeft: '1px solid #dee2e6', display: 'flex', flexDirection: 'column' as const, overflow: 'hidden' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid #dee2e6' },
  title: { margin: 0, fontSize: '1rem', fontWeight: 600 },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '0.25rem', color: '#495057' },
  body: { padding: '1rem', flex: 1, overflow: 'auto' },
};
