const SHA = /^[0-9a-f]{40}$/i;

export function allowsHostedCandidateWithoutLocalObject(taskId, evidence) {
  if (taskId !== 'REM-WP7.1' || !SHA.test(evidence?.commit ?? '')) return false;
  const recordsDetachedCiSha = (evidence.claims?.coverage_limitations ?? [])
    .some((text) => typeof text === 'string' && text.includes('CI SHA is not present in the local Git object database'));
  const hostedContractArtifact = (evidence.commands ?? []).some((entry) => entry.result === 'passed'
    && /GitHub Actions run \d+: mandatory WP7\.1 npm run verify:phase1:contracts/.test(entry.command ?? '')
    && entry.artifact === `CI-Results/WP7.1/phase1-command-contract-${evidence.commit}.zip`);
  return recordsDetachedCiSha && hostedContractArtifact;
}

export function closureProofArtifact(evidence, verifierScript) {
  return evidence?.commands?.filter((entry) => entry.result === 'passed'
    && typeof entry.command === 'string' && entry.command.includes(verifierScript)).at(-1)?.artifact;
}
