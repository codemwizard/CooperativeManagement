import { readTrackedV5Evidence, validateV5EvidenceEntries } from './v5-evidence-policy.mjs';

const report = validateV5EvidenceEntries(readTrackedV5Evidence());
console.log(`PASS V5 evidence policy: ${report.file_count} permitted files, ${report.total_bytes} bytes across ${Object.keys(report.work_packages).length} WP(s).`);
