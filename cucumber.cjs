module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: [],
    import: [
      'packages/testkit/src/step-definitions/world.ts',
      'packages/testkit/src/step-definitions/kernel-steps.ts',
      'packages/testkit/src/step-definitions/auth-steps.ts',
      'packages/testkit/src/step-definitions/authz-steps.ts',
      'tools/wp16-command-live-steps.ts',
      'packages/testkit/src/step-definitions/privacy-steps.ts',
      'packages/testkit/src/step-definitions/data-mode-steps.ts',
      'packages/testkit/src/step-definitions/workspace-steps.ts',
    ],
    format: ['progress'],
    tags: 'not @wip',
  },
  phase1: {
    paths: ['features/**/*.feature'],
    requireModule: [],
    import: [
      'packages/testkit/src/step-definitions/world.ts',
      'packages/testkit/src/step-definitions/kernel-steps.ts',
      'packages/testkit/src/step-definitions/auth-steps.ts',
      'packages/testkit/src/step-definitions/authz-steps.ts',
      'tools/wp16-command-live-steps.ts',
      'tools/wp3_2-privacy-live-steps.ts',
      'packages/testkit/src/step-definitions/privacy-steps.ts',
      'packages/testkit/src/step-definitions/data-mode-steps.ts',
      'packages/testkit/src/step-definitions/workspace-steps.ts',
    ],
    format: ['progress'],
    tags: 'not @wip',
  },
  wip: {
    paths: ['features/**/*.feature'],
    requireModule: [],
    import: [],
    format: ['progress'],
    tags: '@wip',
    dryRun: true,
  },
  wp61: {
    paths: ['features/10_workspace_and_capabilities.feature'],
    requireModule: [],
    import: [
      'packages/testkit/src/step-definitions/world.ts',
      'packages/testkit/src/step-definitions/workspace-live-steps.ts',
    ],
    format: ['progress'],
    tags: '(@BDD-UXW-001 or @BDD-UXW-002 or @BDD-UXW-003 or @BDD-UXW-004) and not @wip',
  },
  telemetry: {
    paths: ['features/09_commands_audit_and_integrity.feature'],
    requireModule: [],
    import: [
      'packages/testkit/src/step-definitions/world.ts',
      'packages/testkit/src/step-definitions/kernel-steps.ts',
      'packages/testkit/src/step-definitions/workspace-live-steps.ts',
    ],
    format: ['progress'],
    tags: '@BDD-AUD-007 and not @wip',
  },
  wp25: {
    paths: ['features/02_identity_privacy_and_access.feature'],
    requireModule: [],
    import: [
      'packages/testkit/src/step-definitions/world.ts',
      'packages/testkit/src/step-definitions/auth-steps.ts',
      'tools/wp16-command-live-steps.ts',
    ],
    format: ['progress'],
    // The mapped WP2.5 runner supplies the selected canonical scenario IDs.
    // This profile deliberately does not add execution-only feature tags.
    tags: '(@BDD-UNI-001 or @BDD-UNI-002)',
  },
  wp32: {
    paths: ['features/02_identity_privacy_and_access.feature'],
    requireModule: [],
    import: [
      'packages/testkit/src/step-definitions/world.ts',
      'tools/wp3_2-privacy-live-steps.ts',
    ],
    format: ['progress'],
    tags: '(@BDD-PRV-001 or @BDD-PRV-002 or @BDD-PRV-003 or @BDD-PRV-004)',
    parallel: 1,
  },
  wp31: {
    paths: ['features/02_identity_privacy_and_access.feature'],
    requireModule: [],
    import: [
      'packages/testkit/src/step-definitions/world.ts',
      'tools/wp3_2-privacy-live-steps.ts',
    ],
    format: ['progress'],
    tags: '(@BDD-PRV-006 or @BDD-PRV-009)',
    parallel: 1,
  },
};
