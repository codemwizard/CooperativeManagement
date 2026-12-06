import React, { useEffect, useState } from 'react';

interface MemberProjection {
  readonly membershipId: string;
  readonly memberReference: string;
  readonly identifierDisplay: string;
}

export function MembersPage({ organizationId }: { readonly organizationId: string }): React.ReactElement {
  const [members, setMembers] = useState<readonly MemberProjection[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let mounted = true;
    const query = new URLSearchParams({ organizationId });
    void fetch(`/privacy/members?${query.toString()}`, { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('MEMBER_LIST_UNAVAILABLE');
        const body = await response.json() as { data?: unknown };
        if (!Array.isArray(body.data)) throw new Error('MEMBER_LIST_INVALID');
        return body.data as MemberProjection[];
      })
      .then((data) => { if (mounted) setMembers(data); })
      .catch(() => { if (mounted) setFailed(true); });
    return () => { mounted = false; };
  }, [organizationId]);
  if (failed) return <section><h1 tabIndex={-1}>Members</h1><p role="alert">Member information is unavailable in this workflow.</p></section>;
  if (members === null) return <section><h1 tabIndex={-1}>Members</h1><p role="status">Loading member information…</p></section>;
  return <section aria-labelledby="members-heading">
    <h1 id="members-heading" tabIndex={-1}>Members</h1>
    {members.length === 0
      ? <p>No member information is available in this workflow.</p>
      : <ul aria-label="Member list">{members.map((member) => <li key={member.membershipId}>
        <span>{member.memberReference}</span><span>National identifier: {member.identifierDisplay}</span>
      </li>)}</ul>}
  </section>;
}
