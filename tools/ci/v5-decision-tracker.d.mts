export interface CanonicalDecisionEntry {
  source_id: string;
  source_line: string;
  decision_or_approval_required: string;
  source_disposition: string;
}

export interface DecisionHistoryEvent {
  sequence: number;
  event_type: string;
  source_id: string;
  payload: Record<string, unknown>;
  payload_sha256: string;
  previous_hash: string;
  recorded_at: string;
  hash: string;
}

export function extractCanonicalDecisionEntries(source: string): CanonicalDecisionEntry[];
export function validateDecisionHistory(events: DecisionHistoryEvent[]): { event_count: number; head_hash: string };
export function validateDecisionTracker(options?: { root?: string }): {
  decision_count: number;
  history: { event_count: number; head_hash: string };
  source_sha256: string;
};
