import React from 'react';
import { presentEvidence, type ChipShape } from '../presenters/present-evidence.js';

const shapeGlyph: Record<ChipShape, string> = {
  'half-filled': '◐',
  'dashed-outline': '▱',
  'open-square': '□',
  'filled-square': '■',
  'ringed-circle': '◉',
  hourglass: '⌛',
  triangle: '▲',
  circle: '○',
  dash: '—',
};

/** A standing indicator that remains understandable without its colour. */
export function EvidenceStandingChip({ standing }: { readonly standing: string }): React.ReactElement {
  const presentation = presentEvidence(standing);
  return (
    <span
      className="finding-status"
      data-shape={presentation.shape}
      role="img"
      aria-label={`${presentation.ariaDescription}; ${presentation.shape} icon`}
    >
      <span aria-hidden="true" className="finding-status-shape">{shapeGlyph[presentation.shape]}</span>
      <span>{presentation.text}</span>
    </span>
  );
}
