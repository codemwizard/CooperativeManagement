import React, { useState } from 'react';

export interface BlockedActionMessageProps {
  readonly actionLabel: string;
  readonly reason: string;
  readonly capability: string;
  readonly ruleCode: string;
}

/** A keyboard-focusable action that can only announce why the requested action is blocked. */
export function BlockedActionMessage({
  actionLabel,
  reason,
  capability,
  ruleCode,
}: BlockedActionMessageProps): React.ReactElement {
  const [attempted, setAttempted] = useState(false);
  const reasonId = React.useId();

  return (
    <div className="blocked-action">
      <button
        type="button"
        aria-disabled="true"
        aria-describedby={reasonId}
        onClick={() => setAttempted(true)}
      >
        {actionLabel}
      </button>
      <p id={reasonId}>{reason}</p>
      <p>Required authority: {capability}</p>
      {attempted && (
        <p role="alert">
          {reason} <code>{ruleCode}</code>
        </p>
      )}
    </div>
  );
}
