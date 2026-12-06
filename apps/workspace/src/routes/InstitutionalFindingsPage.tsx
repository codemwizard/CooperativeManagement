import React, { useEffect, useState } from 'react';
import { institutionalFindingListSchema, type InstitutionalFindingProjection } from '@symphony/contracts';
import { EvidenceStandingChip } from '../components/EvidenceStandingChip.js';
import { presentInstitutionalEvidence } from '../presenters/present-institutional-evidence.js';

export function InstitutionalFindingsPage({ organizationId }: { readonly organizationId: string }): React.ReactElement {
  const [findings, setFindings] = useState<readonly InstitutionalFindingProjection[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    const query = new URLSearchParams({ organizationId });
    void fetch(`/workspace/institutional-findings?${query.toString()}`, { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('INSTITUTIONAL_FINDINGS_UNAVAILABLE');
        const envelope = await response.json() as { data?: unknown };
        return institutionalFindingListSchema.parse(envelope.data);
      })
      .then((rows) => { if (mounted) setFindings(rows); })
      .catch(() => { if (mounted) setFailed(true); });
    return () => { mounted = false; };
  }, [organizationId]);

  if (failed) return <section><h1 tabIndex={-1}>Institutional findings</h1><p role="alert">Institutional findings are unavailable for this authorized scope.</p></section>;
  if (findings === null) return <section><h1 tabIndex={-1}>Institutional findings</h1><p role="status">Loading institutionally scoped findings…</p></section>;

  return (
    <section aria-labelledby="institutional-findings-heading">
      <h1 id="institutional-findings-heading" tabIndex={-1}>Institutional findings</h1>
      <p>Only currently assigned cooperative records with an eligible internal finding are shown.</p>
      <p>{presentInstitutionalEvidence({ standing: 'verified_internal' }).label}</p>
      {findings.length === 0 ? <p>No institutionally scoped verified claims are available.</p> : (
        <ul aria-label="Institutionally scoped findings">
          {findings.map((finding) => {
            return <li key={finding.findingId}>
              <details>
                <summary>
                  Evidence item, version {finding.versionNumber}{' '}
                  <EvidenceStandingChip standing={finding.standing} />
                </summary>
                <dl>
                  <div><dt>Scope</dt><dd>{finding.scope}</dd></div>
                  <div><dt>Finding recorded</dt><dd><time dateTime={finding.findingAt}>{new Date(finding.findingAt).toLocaleString()}</time></dd></div>
                </dl>
              </details>
            </li>;
          })}
        </ul>
      )}
    </section>
  );
}
