import Ajv2020 from 'ajv/dist/2020.js';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WP0_IDS = Array.from({ length: 13 }, (_, index) => `REM-WP0.${index + 1}`);
const MANDATORY_GATE_SCRIPTS = [
  'verify:phase0', 'verify:phase1:contracts', 'verify:phase1:predecessors', 'verify:wp1.7', 'typecheck:v4', 'build:workspace', 'verify:arch', 'test:unit',
  'test:db:migrations', 'test:db --workspace @symphony/db', 'test:api',
  'test:workspace', 'test:wp6.1', 'test:bdd:phase1', 'verify:wp6.1', 'verify:trace', 'test:a11y',
  'test:login:api', 'verify:legacy-floor', 'test:e2e',
];
const SECRET_FIELD = /(?:password|passphrase|secret|token|api[_-]?key|private[_-]?key|connection[_-]?string|credential|nrc|national[_-]?id)/i;
const SENSITIVE_VALUE = /(?:postgres(?:ql)?:\/\/[^\s]+|bearer\s+[^\s]+|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:password|token|secret)\s*[:=]\s*[^\s]+)/i;

function readJson(relativePath) {
  return JSON.parse(readFileSync(path.join(ROOT, relativePath), 'utf8'));
}

function collectUnsafeEvidence(value, location = '$', errors = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectUnsafeEvidence(item, `${location}[${index}]`, errors));
    return errors;
  }
  if (value && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      if (SECRET_FIELD.test(key)) errors.push(`${location}.${key} is not permitted in evidence`);
      collectUnsafeEvidence(nested, `${location}.${key}`, errors);
    }
    return errors;
  }
  if (typeof value === 'string' && SENSITIVE_VALUE.test(value)) errors.push(`${location} contains a secret or unrestricted connection value`);
  return errors;
}

export function validateEvidence(record, schema) {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const errors = validate(record) ? [] : (validate.errors ?? []).map((error) => `${error.instancePath || '$'} ${error.message ?? 'is invalid'}`);
  errors.push(...collectUnsafeEvidence(record));
  const commandGroups = [
    ['commands', record?.commands ?? []],
    ...((record?.sub_gates ?? []).map((gate, gateIndex) => [`sub_gates[${gateIndex}].commands`, gate?.commands ?? []])),
  ];
  for (const [group, commands] of commandGroups) {
    for (const [index, command] of commands.entries()) {
      if (typeof command?.artifact === 'string') {
        const segments = command.artifact.split(/[\\/]/);
        const resolved = path.resolve(ROOT, command.artifact);
        const relative = path.relative(ROOT, resolved);
        const escapesRoot = relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
        if (path.isAbsolute(command.artifact) || path.posix.isAbsolute(command.artifact) || path.win32.isAbsolute(command.artifact)
          || segments.some((segment) => segment === '.' || segment === '..') || escapesRoot) {
          errors.push(`$.${group}[${index}].artifact must resolve to a repository-relative path`);
        }
      }
      if (typeof command?.command === 'string' && SENSITIVE_VALUE.test(command.command)) {
        errors.push(`$.${group}[${index}].command contains a secret or connection string`);
      }
    }
  }
  return [...new Set(errors)];
}

function validPassingRecord(record) {
  const status = record?.status;
  if (!status || status.implementation !== 'complete') return false;
  const passed = new Set(['passed', 'not_applicable']);
  return ['unit_test', 'integration_test', 'bdd_ui_test', 'gate_verified'].every((key) => passed.has(status[key]))
    && Array.isArray(record.unresolved_decisions)
    && record.unresolved_decisions.length === 0;
}

function graphErrors(graph) {
  const errors = [];
  if (!graph || graph.version !== 1 || !graph.tasks || typeof graph.tasks !== 'object') return ['dependency graph must contain version 1 and a tasks map'];
  for (const id of WP0_IDS) if (!(id in graph.tasks)) errors.push(`required task ${id} is missing from dependency graph`);
  for (const [id, task] of Object.entries(graph.tasks)) {
    if (!/^REM-WP\d+(?:\.\d+)?$/.test(id)) errors.push(`invalid task ID ${id}`);
    const allowedTaskSources = [
      'Implementation-Plan-V4/implementation/PHASE-1-REMEDIATION-PLAN-v2.md',
      ...(id === 'REM-WP2.6' ? ['Implementation-Plan-V4/implementation/PROTOTYPE-14-REMEDIATION-RESYNCHRONIZATION-PLAN.md'] : []),
    ];
    if (task?.plan_id !== 'phase1-remediation' || typeof task?.title !== 'string' || task.title.trim().length < 3 || !allowedTaskSources.includes(task?.source)) {
      errors.push(`${id} must identify the remediation plan, task title, and authoritative source document`);
    }
    if (!task || !Array.isArray(task.depends_on) || !task.edge_reasons || typeof task.edge_reasons !== 'object') {
      errors.push(`${id} must declare depends_on and edge_reasons`);
      continue;
    }
    if (new Set(task.depends_on).size !== task.depends_on.length) errors.push(`${id} repeats a predecessor`);
    for (const predecessor of task.depends_on) {
      if (!(predecessor in graph.tasks)) errors.push(`${id} has unknown predecessor ${predecessor}`);
      const reason = task.edge_reasons[predecessor];
      if (typeof reason !== 'string' || reason.trim().length < 30 || /chronology.only|sequence.only|because it is earlier/i.test(reason)) {
        errors.push(`${id} edge from ${predecessor} has no substantive prerequisite reason`);
      }
    }
    for (const predecessor of Object.keys(task.edge_reasons)) {
      if (!task.depends_on.includes(predecessor)) errors.push(`${id} has an edge reason for non-predecessor ${predecessor}`);
    }
  }

  const visiting = new Set();
  const visited = new Set();
  const visit = (id, stack = []) => {
    if (visiting.has(id)) {
      errors.push(`dependency cycle: ${[...stack, id].join(' -> ')}`);
      return;
    }
    if (visited.has(id) || !graph.tasks[id]) return;
    visiting.add(id);
    for (const predecessor of graph.tasks[id].depends_on ?? []) visit(predecessor, [...stack, id]);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of Object.keys(graph.tasks)) visit(id);
  const aggregateDeps = graph.tasks['REM-WP0.13']?.depends_on ?? [];
  for (const id of WP0_IDS.slice(0, 12)) if (!aggregateDeps.includes(id)) errors.push(`REM-WP0.13 must depend on ${id}`);
  return [...new Set(errors)];
}

export function validateTaskIdRegistry(registry, graph) {
  const errors = [];
  if (!registry || registry.version !== 1 || !Array.isArray(registry.original_tasks)
    || !Array.isArray(registry.remediation_tasks) || !Array.isArray(registry.crosswalks)) {
    return ['task ID registry must declare original tasks, remediation tasks, and crosswalks'];
  }
  const checkUnique = (entries, pattern, label) => {
    const seen = new Set();
    for (const entry of entries) {
      if (!pattern.test(entry?.id ?? '')) errors.push(`${label} has invalid canonical ID ${entry?.id}`);
      if (seen.has(entry?.id)) errors.push(`${label} repeats ID ${entry.id}`);
      seen.add(entry?.id);
      if (typeof entry?.title !== 'string' || entry.title.trim().length < 3) errors.push(`${label} ${entry?.id} has no task title`);
      if (typeof entry?.source !== 'string' || !existsSync(path.join(ROOT, entry.source))) errors.push(`${label} ${entry?.id} has no existing source document`);
    }
    return seen;
  };
  const originalIds = checkUnique(registry.original_tasks, /^IMP-P\d+-WP\d+\.\d+$/, 'original task registry');
  // REM-WP8 is the single phase-closure review milestone; implementation tasks use REM-WPx.y.
  const remediationIds = checkUnique(registry.remediation_tasks, /^REM-WP(?:\d+\.\d+|8)$/, 'remediation task registry');
  const originalPlanPath = path.join(ROOT, 'Implementation-Plan-V4/06-phased-plan.md');
  if (!existsSync(originalPlanPath)) {
    errors.push('original task source Implementation-Plan-V4/06-phased-plan.md is missing');
  } else {
    const source = readFileSync(originalPlanPath, 'utf8');
    const sourceTaskIds = new Set(
      [...source.matchAll(/\b([0-7])\.(\d{1,2})\b/g)].map(([, phase, task]) => `IMP-P${phase}-WP${phase}.${task}`),
    );
    for (const id of sourceTaskIds) if (!originalIds.has(id)) errors.push(`original task ${id} from 06-phased-plan.md is absent from the registry`);
    for (const id of originalIds) if (!sourceTaskIds.has(id)) errors.push(`registry original task ${id} is absent from 06-phased-plan.md`);
  }
  const graphIds = new Set(Object.keys(graph?.tasks ?? {}));
  for (const id of graphIds) if (!remediationIds.has(id)) errors.push(`dependency graph task ${id} is absent from the registry`);
  for (const id of remediationIds) if (!graphIds.has(id)) errors.push(`registry remediation task ${id} is absent from the dependency graph`);
  for (const entry of registry.remediation_tasks) {
    const node = graph?.tasks?.[entry.id];
    if (node && (node.title !== entry.title || node.source !== entry.source || node.plan_id !== entry.plan_id)) {
      errors.push(`registry metadata for ${entry.id} differs from its dependency graph node`);
    }
  }
  for (const [index, crosswalk] of registry.crosswalks.entries()) {
    if (!Array.isArray(crosswalk.remediation_tasks) || crosswalk.remediation_tasks.length === 0
      || !Array.isArray(crosswalk.original_tasks) || crosswalk.original_tasks.length === 0
      || typeof crosswalk.relationship !== 'string' || crosswalk.relationship.trim().length < 20
      || typeof crosswalk.source !== 'string') errors.push(`crosswalk ${index} must state both ID sets, relationship, and source`);
    for (const id of crosswalk.remediation_tasks ?? []) if (!remediationIds.has(id)) errors.push(`crosswalk ${index} names unknown remediation task ${id}`);
    for (const id of crosswalk.original_tasks ?? []) if (!originalIds.has(id)) errors.push(`crosswalk ${index} names unknown original task ${id}`);
  }
  return [...new Set(errors)];
}

export function validateDeferredFollowups(records, graph) {
  const errors = [];
  const knownTasks = new Set(Object.keys(graph?.tasks ?? {}));
  for (const record of records ?? []) {
    for (const [index, followup] of (record?.deferred_followups ?? []).entries()) {
      if (followup?.task_id === record.task_id) {
        errors.push(`${record.task_id} deferred follow-up ${index} cannot be owned by the same task`);
      } else if (!knownTasks.has(followup?.task_id)) {
        errors.push(`${record.task_id} deferred follow-up ${index} names unknown owner ${followup?.task_id}`);
      }
    }
    if (/^REM-WP0\.(?:[1-9]|1[01])$/.test(record?.task_id ?? '')
      && ['integration_test', 'bdd_ui_test'].some((level) => record.status?.[level] === 'not_applicable')
      && !(record.deferred_followups?.length > 0)) {
      errors.push(`${record.task_id} marks a product-path test not_applicable without naming downstream acceptance evidence`);
    }
  }
  return [...new Set(errors)];
}

function collectAncestors(graph, target) {
  const ancestors = new Set();
  const visit = (id) => {
    for (const predecessor of graph.tasks[id]?.depends_on ?? []) {
      if (!ancestors.has(predecessor)) {
        ancestors.add(predecessor);
        visit(predecessor);
      }
    }
  };
  visit(target);
  return ancestors;
}

export function validateDependencyGraph(graph, records, targetTask, closureReadiness) {
  const errors = graphErrors(graph);
  if (!targetTask) return errors;
  if (!graph?.tasks?.[targetTask]) return [...errors, `unknown target task ${targetTask}`];
  for (const predecessor of collectAncestors(graph, targetTask)) {
    if (!validPassingRecord(records?.[predecessor])) errors.push(`${predecessor} has no passing completion record`);
  }
  if (targetTask === 'REM-WP0.13') {
    const required = ['project_owner_signed', 'phase0_candidate_passed', 'all_contract_decisions_resolved', 'independent_reviewer_named', 'reviewer_independent', 'reviewer_available'];
    for (const key of required) if (closureReadiness?.[key] !== true) errors.push(`REM-WP0.13 closure readiness ${key} is not confirmed`);
    if (closureReadiness?.phase0_candidate_worktree_dirty !== false) errors.push('REM-WP0.13 Phase 0 candidate must be a clean exact commit');
    if (!/^[0-9a-f]{40}$/i.test(String(closureReadiness?.phase0_candidate_commit ?? ''))) errors.push('REM-WP0.13 Phase 0 candidate commit must be a full Git SHA');
  }
  return [...new Set(errors)];
}

export function validatePhase1BddReport(report, manifest) {
  const errors = [];
  const expected = manifest?.scenarios ?? [];
  if (expected.length === 0) errors.push('Phase 1 BDD scenario manifest is empty');
  const elements = (report ?? []).flatMap((feature) => feature.elements ?? []);
  const actual = new Map();
  for (const element of elements) {
    for (const tag of element.tags ?? []) {
      const id = String(tag.name ?? '').replace(/^@/, '');
      if (id.startsWith('BDD-')) actual.set(id, element);
    }
  }
  for (const scenario of expected) {
    const element = actual.get(scenario.id);
    if (!element) {
      errors.push(`${scenario.id} was not executed (missing, filtered, or still @wip)`);
      continue;
    }
    if ((element.steps ?? []).some((step) => step.result?.status !== 'passed')) errors.push(`${scenario.id} did not pass every step`);
  }
  return errors;
}

export function validateBddOwnerMap(mapping, manifest, graph, taskRegistry) {
  const errors = [];
  const expected = new Map((manifest?.scenarios ?? []).map((scenario) => [scenario.id, scenario]));
  const mapped = mapping?.scenarios ?? [];
  const ids = mapped.map((scenario) => scenario?.id);
  if (new Set(ids).size !== ids.length) errors.push('BDD owner map contains duplicate scenario IDs');
  for (const [id, scenario] of expected) {
    const entries = mapped.filter((entry) => entry?.id === id);
    if (entries.length !== 1) { errors.push(`${id} must have exactly one owner/path mapping`); continue; }
    const entry = entries[0];
    if (entry.feature !== scenario.feature) errors.push(`${id} feature path differs from the frozen manifest`);
    if (!Array.isArray(entry.requirements) || entry.requirements.length === 0) errors.push(`${id} has no normative requirement mapping`);
    if (!Array.isArray(entry.owner_tasks) || entry.owner_tasks.length === 0) errors.push(`${id} has no owning work package`);
    const registeredOriginalTasks = new Set((taskRegistry?.original_tasks ?? []).map((task) => task.id));
    for (const owner of entry.owner_tasks ?? []) if (!(owner in (graph?.tasks ?? {})) && !registeredOriginalTasks.has(owner)) errors.push(`${id} names unknown owner ${owner}`);
    if (typeof entry.required_path !== 'string' || entry.required_path.trim().length < 20) errors.push(`${id} lacks a concrete required test path`);
    if (typeof entry.assertion_rule !== 'string' || !/observable assertions/i.test(entry.assertion_rule)) errors.push(`${id} does not require observable assertions`);
  }
  for (const id of ids) if (!expected.has(id)) errors.push(`${id} is not in the frozen BDD manifest`);
  return [...new Set(errors)];
}

export function validateRuntimeMode(matrix, config) {
  const profile = matrix?.profiles?.find((candidate) => candidate.id === config?.RUNTIME_PROFILE);
  if (!profile) return [`unsupported or missing RUNTIME_PROFILE: ${config?.RUNTIME_PROFILE ?? '<missing>'}`];
  const errors = [];
  if (profile.APP_ENV !== config?.APP_ENV || profile.DATA_MODE !== config?.DATA_MODE) {
    errors.push(`${profile.id} requires APP_ENV=${profile.APP_ENV} and DATA_MODE=${profile.DATA_MODE}`);
  }
  if (profile.key_provider !== config?.key_provider) {
    errors.push(`${profile.id} requires key_provider=${profile.key_provider}`);
  }
  if (profile.DATA_MODE === 'test' && config.synthetic_only !== true) errors.push(`${profile.id} requires synthetic_only=true`);
  if (profile.DATA_MODE === 'real' && config.residency_approved !== true) errors.push(`${profile.id} requires approved residency before startup`);
  if (profile.DATA_MODE === 'real' && /^(?:local|test)/i.test(String(config.key_provider ?? ''))) errors.push(`${profile.id} cannot use a local/test key provider`);
  if (config.database_isolated_disposable !== true && profile.database.includes('disposable')) errors.push(`${profile.id} requires an isolated disposable database`);
  if (config.app_role_least_privilege !== true) errors.push(`${profile.id} requires a least-privilege application role`);
  if (profile.DATA_MODE === 'real' && config.persistent_database !== true) errors.push(`${profile.id} requires a persistent database`);
  if (profile.demo === 'disabled' && config.demo_controls === true) errors.push(`${profile.id} prohibits demo controls`);
  if (profile.demo === 'designated-actor-and-tenant-only' && config.demo_controls === true && config.demo_actor_tenant_configured !== true) errors.push(`${profile.id} requires configured demo actor and tenant`);
  if (profile.purge === 'disabled' && config.purge_enabled === true) errors.push(`${profile.id} prohibits purge`);
  if (profile.purge === 'dedicated-purge-role-only' && config.purge_enabled === true && config.purge_role_dedicated !== true) errors.push(`${profile.id} purge requires a dedicated purge role`);
  if (config.key_provider && config.key_provider !== profile.key_provider) errors.push(`${profile.id} requires key provider ${profile.key_provider}`);
  return errors;
}

export function validateTenantTableInventory(inventory, migrationTexts) {
  const errors = [];
  const entries = [...(inventory?.tables ?? []), ...(inventory?.planned_phase1_tables ?? []), ...(inventory?.post_phase1_tables ?? [])];
  const names = entries.map((entry) => entry.table);
  if (new Set(names).size !== names.length) errors.push('tenant table inventory contains duplicate table names');
  const allowedClasses = new Set(['tenant_scoped', 'global_catalogue_read_only', 'control_plane_restricted', 'authority_scope_control_plane', 'shared_security_store']);
  for (const entry of entries) {
    if (!allowedClasses.has(entry.classification)) errors.push(`${entry.table} has an invalid classification`);
    if (typeof entry.scope_basis !== 'string' || entry.scope_basis.trim().length < 20) errors.push(`${entry.table} lacks a concrete scope basis`);
    if (typeof entry.rls_current !== 'boolean') errors.push(`${entry.table} lacks an RLS inventory value`);
  }
  const created = new Set();
  const enabled = new Set();
  const forced = new Set();
  // rls_current records the historical catalog through 0012. Migration 0013
  // owns the later rollout and must not rewrite that baseline assertion.
  for (const source of migrationTexts.filter((text) => !/^-- WP1\.5: complete tenant isolation and least-privilege runtime grants\./m.test(text))) {
    for (const match of source.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:symphony\.)?([a-z_][a-z0-9_]*)/gi)) created.add(match[1].toLowerCase());
    for (const match of source.matchAll(/ALTER\s+TABLE\s+(?:symphony\.)?([a-z_][a-z0-9_]*)\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY/gi)) enabled.add(match[1].toLowerCase());
    for (const match of source.matchAll(/ALTER\s+TABLE\s+(?:symphony\.)?([a-z_][a-z0-9_]*)\s+FORCE\s+ROW\s+LEVEL\s+SECURITY/gi)) forced.add(match[1].toLowerCase());
    // Resolve migrations that apply RLS through EXECUTE format over a declared
    // table array, so policy accounting includes those tables as well.
    const v5PostPhase1Tables = new Set(entries
      .filter((entry) => /^WP-V5-0[5-6] migration\b/.test(entry.origin ?? ''))
      .map((entry) => entry.table));
    for (const match of source.matchAll(/FOREACH\s+[a-z_][a-z0-9_]*\s+IN\s+ARRAY\s+ARRAY\s*\[([\s\S]*?)\]\s+LOOP([\s\S]*?)END\s+LOOP/gi)) {
      const loopTables = [...match[1].matchAll(/'([a-z_][a-z0-9_]*)'/gi)]
        .map((entry) => entry[1].toLowerCase())
        .filter((table) => table.startsWith('evidence_') || v5PostPhase1Tables.has(table));
      if (/ENABLE\s+ROW\s+LEVEL\s+SECURITY/i.test(match[2])) for (const table of loopTables) enabled.add(table);
      if (/FORCE\s+ROW\s+LEVEL\s+SECURITY/i.test(match[2])) for (const table of loopTables) forced.add(table);
    }
  }
  // The successful purge ledger is a separate control-plane classification in
  // purge-table-policy-matrix.json, not part of the tenant RLS inventory.
  for (const name of created) if (name !== 'purge_audit' && !names.includes(name)) errors.push(`migration table ${name} is not classified`);
  for (const name of names) if (!created.has(name)) errors.push(`inventory table ${name} does not exist in migrations`);
  for (const entry of entries) {
    const effectiveRls = enabled.has(entry.table) && forced.has(entry.table);
    // Keep the migration-through-0012 baseline snapshots unchanged. Later
    // WP5.3 sessions introduce a temporary FORCE RLS disable/enable for an
    // owner-only backfill of the private user/tenant lookup index.
    const baselineUserSnapshot = entry.table === 'users' && migrationTexts.some((text) => /^-- REM-WP5\.3:/m.test(text));
    if (!baselineUserSnapshot && entry.rls_current !== effectiveRls) errors.push(`${entry.table} RLS status disagrees with migration ENABLE/FORCE statements`);
  }
  return [...new Set(errors)];
}

export function validateTenantPolicyMatrix(matrix, inventory) {
  const errors = [];
  const entries = [...(matrix?.tables ?? []), ...(matrix?.planned_phase1_tables ?? []), ...(matrix?.post_phase1_tables ?? [])];
  const byName = new Map(entries.map((entry) => [entry.table, entry]));
  const matrixPostPhase1Names = new Set((matrix?.post_phase1_tables ?? []).map((entry) => entry.table));
  const sourceEntries = [
    ...(inventory?.tables ?? []),
    ...(inventory?.planned_phase1_tables ?? []),
    ...(inventory?.post_phase1_tables ?? []).filter((entry) => matrixPostPhase1Names.has(entry.table)),
  ];
  const source = new Map(sourceEntries.map((entry) => [entry.table, entry]));
  if (byName.size !== entries.length) errors.push('tenant policy matrix contains duplicate table names');
  if (byName.size !== source.size) errors.push('tenant policy matrix does not cover the complete migration inventory');
  for (const [name, sourceEntry] of source) {
    const entry = byName.get(name);
    if (!entry) { errors.push(`${name} has no proposed access policy`); continue; }
    if (entry.classification !== sourceEntry.classification) errors.push(`${name} classification differs from migration inventory`);
    if (entry.current_rls_enabled_and_forced !== sourceEntry.rls_current) errors.push(`${name} current RLS evidence differs from migration inventory`);
    if (entry.delete_grant !== false) errors.push(`${name} must not grant unrestricted DELETE to ordinary application role`);
    if (sourceEntry.classification === 'tenant_scoped') {
      if (entry.required_rls !== 'ENABLE+FORCE') errors.push(`${name} tenant policy must require both ENABLE and FORCE RLS`);
      if (entry.explicit_tenant_predicate !== true) errors.push(`${name} requires an explicit tenant predicate in addition to RLS`);
      if (typeof entry.scope_resolution !== 'string' || entry.scope_resolution.trim().length < 20) errors.push(`${name} lacks a tenant resolution path`);
      if (name === 'security_attempts') {
        if (JSON.stringify(entry.permitted_sql_operations) !== '["INSERT"]') errors.push(`${name} must be INSERT-only for the ordinary application role`);
        if (!String(entry.access_policy ?? '').includes('No SELECT')) errors.push(`${name} must explicitly prohibit ordinary application reads`);
      } else if (!(entry.permitted_sql_operations ?? []).includes('SELECT')
        && !((entry.permitted_sql_operations ?? []).length === 1
          && entry.permitted_sql_operations[0] === 'INSERT'
          && String(entry.access_policy ?? '').includes('No SELECT'))) {
        errors.push(`${name} lacks an explicit tenant read grant`);
      }
    } else if (sourceEntry.classification === 'global_catalogue_read_only') {
      if (JSON.stringify(entry.permitted_sql_operations) !== '["SELECT"]') errors.push(`${name} global catalogue must be SELECT-only`);
    } else if (sourceEntry.classification === 'shared_security_store') {
      if (entry.ordinary_runtime_role !== 'symphony_app' || JSON.stringify(entry.permitted_sql_operations) !== JSON.stringify(sourceEntry.permitted_sql_operations)) {
        errors.push(`${name} shared security-store access must match its narrowly documented application grant`);
      }
    } else if (sourceEntry.classification === 'authority_scope_control_plane') {
      if (entry.ordinary_runtime_role !== 'symphony_app' || JSON.stringify(entry.permitted_sql_operations) !== '["SELECT"]') {
        errors.push(`${name} must expose table SELECT plus only the D-16 column grants documented for the authority lock service`);
      }
      if (entry.required_rls !== 'ENABLE+FORCE' || entry.current_rls_enabled_and_forced !== true) {
        errors.push(`${name} requires ENABLE+FORCE RLS before runtime use`);
      }
    } else if ((entry.permitted_sql_operations ?? []).length !== 0 || entry.ordinary_runtime_role !== 'no ordinary application grant') {
      errors.push(`${name} control-plane table must have no ordinary application-role grant`);
    }
  }
  for (const name of byName.keys()) if (!source.has(name)) errors.push(`${name} is not present in the migration inventory`);
  return [...new Set(errors)];
}

export function validateTenantPolicyManifest(manifest, matrix) {
  const errors = [];
  const rows = [...(matrix?.tables ?? []), ...(matrix?.planned_phase1_tables ?? [])];
  const required = rows.filter((row) => row.classification === 'tenant_scoped').map((row) => row.table).sort();
  const entries = manifest?.policy_entries ?? [];
  const names = entries.map((entry) => entry.table).sort();
  if (manifest?.table_count !== required.length || entries.length !== required.length) {
    errors.push(`policy manifest must contain exactly ${required.length} tenant-scoped table entries`);
  }
  if (JSON.stringify(names) !== JSON.stringify(required)) errors.push('policy manifest table set differs from tenant-scoped matrix rows');
  if (!['candidate_frozen_pending_restricted_role_integration_and_review', 'candidate_verified_pending_independent_review', 'accepted'].includes(manifest?.status)) {
    errors.push('policy manifest must declare candidate or accepted status');
  }
  for (const entry of entries) {
    if (typeof entry.tenant_resolution_sql !== 'string' || entry.tenant_resolution_sql.trim().length < 20) errors.push(`${entry.table} lacks exact tenant-resolution SQL`);
    if (entry.insert_with_check !== entry.tenant_resolution_sql) errors.push(`${entry.table} INSERT policy differs from its frozen tenant expression`);
    if (entry.update_using !== entry.tenant_resolution_sql || entry.update_with_check !== entry.tenant_resolution_sql) errors.push(`${entry.table} UPDATE policy does not enforce both old and new tenant scope`);
    if (typeof entry.missing_parent_behavior !== 'string' || !entry.missing_parent_behavior.includes('false')) errors.push(`${entry.table} does not define fail-closed missing-parent behavior`);
    if (typeof entry.cross_tenant_parent_behavior !== 'string' || !entry.cross_tenant_parent_behavior.includes('false')) errors.push(`${entry.table} does not define fail-closed cross-tenant behavior`);
    if (typeof entry.mismatch_fixture !== 'string' || typeof entry.missing_parent_fixture !== 'string') errors.push(`${entry.table} lacks named mismatch fixtures`);
  }
  const outbox = manifest?.outbox_policy;
  if (!outbox || outbox.table !== 'event_outbox') errors.push('outbox policy specification must cover event_outbox');
  if (outbox?.rls_enabled !== true || outbox?.rls_forced !== true) errors.push('outbox policy must require ENABLE and FORCE RLS');
  if (outbox?.name !== 'event_outbox_pending_writer_insert' || outbox?.permissive !== true || outbox?.command !== 'INSERT') {
    errors.push('outbox policy must be the named pending-writer INSERT policy');
  }
  if (JSON.stringify(outbox?.roles) !== '["symphony_outbox_writer"]' || outbox?.using !== null) {
    errors.push('outbox policy must grant only the writer role and have no USING predicate');
  }
  if (outbox?.with_check !== "status = 'pending' AND EXISTS (SELECT 1 FROM symphony.domain_events e WHERE e.id = event_id AND e.tenant_id::text = NULLIF(current_setting('app.tenant_id', true), ''))") {
    errors.push('outbox policy must enforce pending status and active-tenant event membership');
  }
  const outboxFunction = outbox?.function;
  if (
    outboxFunction?.signature !== 'symphony.enqueue_command_outbox_message(uuid, uuid)'
    || outboxFunction?.owner !== 'symphony_outbox_writer'
    || outboxFunction?.security_definer !== true
    || outboxFunction?.search_path !== 'pg_catalog, symphony'
    || outboxFunction?.public_execute !== false
    || outboxFunction?.app_execute !== true
  ) {
    errors.push('outbox function must retain its restricted owner, fixed search_path, and exact EXECUTE boundary');
  }
  return [...new Set(errors)];
}

export function validateAuthorityDependencyInventory(inventory, migrationInventory) {
  const required = new Set([
    'tenant-membership', 'platform-role-assignment', 'appointment-and-source-status',
    'capacity-grant-and-revocation', 'ta-scope-delegation-and-revocation', 'reconciliation-inbox-takeover', 'organization-and-cohort-scope',
    'identity-conflict-and-ineligibility-facts', 'policy-and-configuration-version',
  ]);
  const errors = [];
  const expectedLockOrder = ['command_aggregate', 'global_policy', 'organization', 'tenant', 'actor_tenant', 'actor'];
  const expectedScopes = ['global_policy', 'organization', 'tenant', 'actor_tenant', 'actor'];
  if (inventory?.version !== 3 || inventory?.authority_contract !== 'phase1-authorization-capacity-v3') {
    errors.push('authority inventory must use version 3 and phase1-authorization-capacity-v3');
  }
  const serialization = inventory?.serialization;
  if (serialization?.table !== 'symphony.authority_scope_versions') errors.push('authority serialization must use symphony.authority_scope_versions');
  if (JSON.stringify(serialization?.lock_order) !== JSON.stringify(expectedLockOrder)) errors.push('authority serialization lock_order must match the canonical D-16 order');
  if (JSON.stringify(serialization?.scope_types_in_lock_order) !== JSON.stringify(expectedScopes)) errors.push('authority serialization scope types must match the Phase 1 D-16 scopes');
  if (!/FOR SHARE/.test(serialization?.protected_command_lock_mode ?? '')) errors.push('protected commands must use FOR SHARE scope locks');
  if (!/FOR UPDATE/.test(serialization?.authority_mutation_lock_mode ?? '')) errors.push('authority mutations must use FOR UPDATE scope locks');
  const canonicalKeys = serialization?.canonical_scope_keys ?? {};
  const expectedCanonicalKeys = {
    global_policy: '(global_policy, NULL, fixed sentinel UUID 00000000-0000-0000-0000-000000000001)',
    organization: '(organization, tenant_id UUID, organization scope_id UUID)',
    tenant: '(tenant, tenant_id UUID, same tenant scope_id UUID)',
    actor_tenant: '(actor_tenant, tenant_id UUID, actor_user_id scope_id UUID)',
    actor: '(actor, NULL, actor_user_id scope_id UUID)',
  };
  for (const [scope, key] of Object.entries(expectedCanonicalKeys)) {
    if (canonicalKeys[scope] !== key) errors.push(`authority serialization canonical key for ${scope} must match the D-16 tuple`);
  }
  if (!/UNIQUE NULLS NOT DISTINCT/.test(serialization?.database_identity ?? '')) errors.push('authority scope database identity must preserve nullable tuple uniqueness');
  if (!/COALESCE\(tenant_id::text.*COLLATE C.*scope_id::text.*COLLATE C/.test(serialization?.lock_order_rule ?? '')) errors.push('authority lock key order must sort tenant and scope UUID tuple components with C collation');
  if (!/ENABLE.*FORCE ROW LEVEL SECURITY/i.test(serialization?.rls_and_privilege_contract ?? '')) errors.push('authority scope table must require enabled and forced RLS');
  if (!/UPDATE \(version\)/.test(serialization?.rls_and_privilege_contract ?? '')) errors.push('authority scope app role must receive version-only update privilege');
  if (!/may INSERT only tenant, organization, and actor_tenant.*migration\/bootstrap owner seeds.*global_policy.*actor.*fails closed/i.test(serialization?.row_provisioning ?? '')) errors.push('authority scope row provisioning must separate tenant-owned runtime inserts from preseeded global/actor rows');
  if (/person.shared.identity/i.test((serialization?.lock_order ?? []).join(' '))) errors.push('person/shared-identity must not appear in the Phase 1 lock order');
  if (!/protected commands? do not increment/i.test(serialization?.version_update_policy ?? '')) errors.push('scope version policy must prohibit increments for read-only protected commands');
  const rows = inventory?.dependencies ?? [];
  const ids = rows.map((row) => row.id);
  if (new Set(ids).size !== ids.length) errors.push('authority dependency inventory has duplicate IDs');
  for (const id of required) if (!ids.includes(id)) errors.push(`authority dependency ${id} is missing`);
  const tables = new Set((migrationInventory?.tables ?? []).map((table) => table.table));
  for (const row of rows) {
    if (!row.mutable) errors.push(`${row.id} must explicitly classify mutability`);
    if (!Array.isArray(row.mutation_paths) || row.mutation_paths.length === 0) errors.push(`${row.id} lacks mutation/change paths`);
    if (row.phase1_authorization_dependency === false) {
      if (row.phase_scope !== 'original-phase-2-carry-forward') errors.push(`${row.id} must name its later-phase carry-forward scope`);
      if (row.proof_owner !== 'REM-WP2.4 (Phase 1 exclusion classification only); IMP-P2-WP2.7 (Phase 2 race evidence)')
        errors.push(`${row.id} must separate Phase 1 scope classification from its Phase 2 race-evidence owner`);
      if (row.scope_types?.some((scope) => expectedScopes.includes(scope))) errors.push(`${row.id} Phase 2-only dependency must not declare Phase 1 scope rows`);
      if (Array.isArray(row.required_race_cases)) errors.push(`${row.id} Phase 2 race cases must not be treated as REM-WP2.4 Phase 1 gates`);
      if (!Array.isArray(row.phase2_required_race_cases) || row.phase2_required_race_cases.length === 0) errors.push(`${row.id} must retain its Phase 2 race cases separately`);
    } else {
      if (!Array.isArray(row.scope_types) || row.scope_types.length === 0 || row.scope_types.some((scope) => !expectedScopes.includes(scope)))
        errors.push(`${row.id} must declare only valid Phase 1 authority scope types`);
      if (!['supported', 'frozen'].includes(row.phase1_mutation_disposition)) errors.push(`${row.id} must be classified as supported or frozen in Phase 1`);
      if (typeof row.proof_owner !== 'string'
        || !row.proof_owner.includes('REM-WP2.6')
        || !row.proof_owner.includes('REM-WP2.4')) {
        errors.push(`${row.id} Phase 1 proof ownership must assign infrastructure/freeze proof to REM-WP2.6 and race/exclusion proof to REM-WP2.4`);
      }
      if (row.phase1_mutation_disposition === 'supported' && !row.proof_owner.includes('REM-WP2.3')) {
        errors.push(`${row.id} supported writer proof must identify REM-WP2.3 as the mutation owner`);
      }
      if (row.phase1_mutation_disposition === 'supported') {
        if (!Array.isArray(row.required_race_cases) || !row.required_race_cases.some((test) => test.startsWith('protected-command-first-')))
          errors.push(`${row.id} lacks a protected-command-first race case`);
        if (!Array.isArray(row.required_race_cases) || !row.required_race_cases.some((test) => test.includes('first-then-protected-command')))
          errors.push(`${row.id} lacks a mutation-first race case`);
        if (Array.isArray(row.required_freeze_proofs)) errors.push(`${row.id} supported mutation cannot be marked runtime-frozen`);
      } else {
        if (!Array.isArray(row.required_freeze_proofs) || row.required_freeze_proofs.length < 2)
          errors.push(`${row.id} frozen path requires PostgreSQL privilege and registry/startup negative proofs`);
        if (Array.isArray(row.required_race_cases)) errors.push(`${row.id} frozen writer must not demand race tests for nonexistent runtime mutations`);
      }
    }
    if (row.phase1_authorization_dependency !== false && row.scope_types?.includes('person/shared-identity')) errors.push(`${row.id} improperly includes Phase 2 person/shared-identity in Phase 1 scopes`);
    for (const table of row.source_tables ?? []) if (!tables.has(table)) errors.push(`${row.id} references unknown source table ${table}`);
    if (typeof row.serialization_target !== 'string' || row.serialization_target.trim().length < 20) errors.push(`${row.id} lacks a precise serialization target`);
  }
  return [...new Set(errors)];
}

export function validatePurgeTablePolicyMatrix(matrix, inventory) {
  const errors = [];
  const plannedPreserveRows = matrix?.planned_preserve_tables ?? [];
  const plannedPreserve = new Set(plannedPreserveRows.map((entry) => entry.table));
  const inventoryTables = [...(inventory?.tables ?? []), ...(inventory?.planned_phase1_tables ?? []), ...(inventory?.post_phase1_tables ?? [])];
  const expectedDelete = new Set(inventoryTables.filter((entry) => entry.classification === 'tenant_scoped' && !plannedPreserve.has(entry.table)).map((entry) => entry.table));
  for (const name of ['event_outbox', 'enroller_assignments', 'requirement_definitions', 'enforcement_policies', 'duty_matrix_rows', 'precedence_policies', 'membership_rules', 'acceptance_policies', 'meeting_rules', 'resolution_class_rules']) expectedDelete.add(name);
  const expectedPreserve = new Set(inventoryTables.filter((entry) => entry.classification === 'global_catalogue_read_only').map((entry) => entry.table));
  for (const entry of plannedPreserveRows) {
    if (!entry.disposition?.includes('preserve')) errors.push(`${entry.table} lacks a preserve disposition`);
    if (typeof entry.reason !== 'string' || entry.reason.trim().length < 20) errors.push(`${entry.table} lacks a preserve rationale`);
    if (plannedPreserve.has(entry.table) && !inventoryTables.some((table) => table.table === entry.table)) errors.push(`${entry.table} is absent from migration inventory`);
    expectedPreserve.add(entry.table);
  }
  const preservedOperations = matrix?.preserve_table_operations ?? [];
  const sessionOperation = preservedOperations.filter((entry) => entry.table === 'auth_sessions');
  if (sessionOperation.length !== 1 || !/revoke and unlink only rows for the fixed synthetic tenant/i.test(sessionOperation[0]?.operation ?? '') || !/retain hashes and timestamps/i.test(sessionOperation[0]?.operation ?? '')) {
    errors.push('auth_sessions must remain preserved and have one fixed-tenant revoke/unlink operation retaining history');
  }
  const tenantAnchorOperation = preservedOperations.filter((entry) => entry.table === 'tenants');
  if (tenantAnchorOperation.length !== 1 || !/fixed synthetic tenant anchor/i.test(tenantAnchorOperation[0]?.operation ?? '') || !/cannot update or delete tenant rows/i.test(tenantAnchorOperation[0]?.operation ?? '')) {
    errors.push('tenants must retain the fixed synthetic scope anchor without purge-role update/delete');
  }
  for (const name of ['legal_sources', 'position_combination_rules', 'retention_policies', 'requirement_sources']) expectedPreserve.add(name);
  const deleteRows = matrix?.delete_tables ?? [];
  const order = matrix?.delete_dependency_order ?? [];
  const deletes = deleteRows.map((entry) => entry.table);
  const preserve = matrix?.preserve_tables ?? [];
  if (new Set(deletes).size !== deletes.length) errors.push('purge allowlist has duplicate tables');
  if (new Set(order).size !== order.length || order.length !== deletes.length || JSON.stringify([...order].sort()) !== JSON.stringify([...deletes].sort())) errors.push('purge deletion order must include every allowed table exactly once');
  for (const name of expectedDelete) if (!deletes.includes(name)) errors.push(`${name} is missing from the purge delete policy`);
  for (const name of deletes) if (!expectedDelete.has(name)) errors.push(`${name} is not approved for purge deletion`);
  const effectivePreserve = [...preserve, ...plannedPreserveRows.map((entry) => entry.table)];
  if (new Set(effectivePreserve).size !== effectivePreserve.length) errors.push('purge preservation policy contains duplicate tables');
  if (JSON.stringify([...effectivePreserve].sort()) !== JSON.stringify([...expectedPreserve].sort())) errors.push('purge preservation set differs from the approved global/control catalogue and audit set');
  if (deletes.includes(matrix?.audit_ledger?.table)) errors.push('purge audit ledger must never be in the delete allowlist');
  for (const entry of deleteRows) {
    if (typeof entry.predicate !== 'string' || entry.predicate.trim().length < 10) errors.push(`${entry.table} lacks an explicit deletion predicate`);
    if (entry.table === 'requirement_definitions' && !entry.predicate.includes('cooperative_id')) errors.push('requirement_definitions must preserve global definitions and delete only test-tenant definitions');
    if (['enforcement_policies', 'duty_matrix_rows', 'precedence_policies', 'membership_rules', 'acceptance_policies', 'meeting_rules', 'resolution_class_rules'].includes(entry.table) && !entry.predicate.includes('organization_id')) errors.push(`${entry.table} must delete only organization-scoped test rows`);
  }
  if (matrix?.target?.database !== 'symphony_phase1_test' || matrix?.target?.schema !== 'symphony') errors.push('purge target must be the explicitly isolated symphony_phase1_test.symphony target');
  if (matrix?.target?.database_marker !== 'symphony-disposable-test:v1') errors.push('purge target marker value is missing or incorrect');
  if (matrix?.purge_role_contract?.name !== 'symphony_phase1_purger' || matrix?.purge_role_contract?.status !== 'capability contract proposed; role not provisioned') errors.push('dedicated purge role contract must be explicit and must not claim provisioning');
  if ((matrix?.execution_constraints ?? []).some((line) => /CASCADE|TRUNCATE|DROP SCHEMA|dynamic all-table/i.test(line)) === false) errors.push('purge contract must explicitly prohibit broad destructive SQL');
  if (new Set([...deletes, ...effectivePreserve]).size !== inventoryTables.length) errors.push('purge policy must classify every migration table as delete or preserve');
  return [...new Set(errors)];
}

export function validatePhase1Gate(packageJson, repoRoot = ROOT) {
  const errors = [];
  const scripts = packageJson?.scripts ?? {};
  const aggregate = scripts['verify:phase1'] ?? '';
  if (!aggregate) return ['verify:phase1 script is missing'];
  if (/--if-present|\|\|\s*true|continue-on-error/.test(aggregate)) errors.push('verify:phase1 may not use optional-script or failure-swallowing semantics');
  const runnerPath = path.join(repoRoot, 'tools/run_phase1_gate.mjs');
  const runner = existsSync(runnerPath) ? readFileSync(runnerPath, 'utf8') : '';
  if (!aggregate.includes('tools/run_phase1_gate.mjs')) errors.push('verify:phase1 must invoke the explicit sequential Phase 1 gate runner');
  let previousIndex = -1;
  for (const required of MANDATORY_GATE_SCRIPTS) {
    const match = new RegExp(`['\"]${required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['\"]`).exec(runner);
    const index = match?.index ?? -1;
    if (index < 0) errors.push(`verify:phase1 runner omits mandatory check ${required}`);
    else if (index <= previousIndex) errors.push(`verify:phase1 runs ${required} out of required order`);
    else previousIndex = index;
  }
  if (!runner.includes('await run(') || !runner.includes('assert.match(candidate')) errors.push('verify:phase1 must run commands sequentially and require an exact candidate SHA');
  const contractGate = scripts['verify:phase1:contracts'] ?? '';
  const contractSteps = [
    'npm run test:phase1:contracts',
    'node tools/verify_phase1_feature_sync.mjs',
    'node tools/phase1-contracts.js',
  ];
  let previousContractStep = -1;
  for (const step of contractSteps) {
    const index = contractGate.indexOf(step);
    if (index <= previousContractStep) errors.push(`verify:phase1:contracts must run ${step} in failure-propagating order`);
    previousContractStep = index;
  }
  if (!contractGate.includes('&&')) {
    errors.push('verify:phase1:contracts must run the script/feature contract suite, feature sync and contract validator in failure-propagating order');
  }
  if (!String(scripts['test:phase1:contracts']).includes('tests/tooling/phase1_contracts.test.ts')) {
    errors.push('test:phase1:contracts must execute the Phase 1 contract tests');
  }
  if (!String(scripts['test:phase1:contracts']).includes('tests/tooling/phase1_scripts.test.ts')) {
    errors.push('test:phase1:contracts must execute the WP7.1 script and command contract tests');
  }
  const mustHaveScripts = ['verify:phase1:contracts', 'verify:phase1:predecessors', 'verify:wp1.7', 'verify:wp2.2', 'verify:wp5.3', 'test:api', 'test:workspace', 'test:wp6.1', 'test:bdd:phase1', 'test:login:api', 'test:wp5.5'];
  for (const name of mustHaveScripts) if (!scripts[name]) errors.push(`mandatory npm script ${name} is missing`);
  const targetFiles = [
    'tools/phase1-contracts.js', 'tools/phase1-predecessor-policy.mjs', 'tools/run_phase1_bdd.mjs', 'tools/phase1-command-contract-oracle.js',
    'tools/run_phase1_gate.mjs', 'tools/phase1-gate-runner.mjs', 'tools/run_wp1_7_candidate_verifier.mjs',
    'tools/run_wp5_5_live_bdd.mjs',
    'tools/run_wp5_4_browser.mjs',
    'tools/run_wp6_1_routes.mjs', 'playwright.wp6.1.config.ts', 'tests/workspace/routes.spec.ts',
    'apps/workspace/src/routes/ComponentsPage.tsx', 'apps/workspace/src/styles/workspace-accessibility.css',
    'tools/run_migration_test_gate.mjs',
    'tests/tooling/phase1_contracts.test.ts', 'tests/tooling/phase1_ci.test.ts', 'evidence/phase1/command-contract-vectors.json',
    'tests/workspace/login.spec.ts', 'tests/workspace/login-api.spec.ts', 'playwright.phase1.config.ts',
    'tests/workspace/a11y.spec.ts', 'features/09_commands_audit_and_integrity.feature',
    'features/02_identity_privacy_and_access.feature', 'features/10_workspace_and_capabilities.feature',
    'apps/api/package.json', 'apps/workspace/package.json', 'tools/verify-trace.ts',
    'docs/phase1/API_CONTRACT.md', 'docs/phase1/PHASE1_CONTRACT_BASELINE.md', 'docs/phase1/PHASE1_GATE_COMMAND_INVENTORY.md', 'evidence/phase1/runtime-mode-matrix.json',
    'evidence/phase1/bdd-work-package-map.json', 'evidence/phase1/authority-dependency-inventory.json',
    'evidence/phase1/privacy-field-requirement-map.json', 'evidence/phase1/tenant-table-policy-matrix.json',
    'evidence/phase1/authentication-session-policy-matrix.json',
    'evidence/phase1/purge-table-policy-matrix.json',
  ];
  for (const relativePath of targetFiles) if (!existsSync(path.join(repoRoot, relativePath))) errors.push(`mandatory target ${relativePath} is missing`);
  if (!String(scripts['test:api']).includes('@symphony/api')) errors.push('test:api must invoke the API workspace suite');
  if (!String(scripts['test:workspace']).includes('@symphony/workspace')) errors.push('test:workspace must invoke the workspace unit suite');
  const loginApiRunner = existsSync(path.join(repoRoot, 'tools/run_wp5_4_browser.mjs'))
    ? readFileSync(path.join(repoRoot, 'tools/run_wp5_4_browser.mjs'), 'utf8') : '';
  if (!String(scripts['test:login:api']).includes('tools/run_wp5_4_browser.mjs')
    || !loginApiRunner.includes('tests/workspace/login-api.spec.ts')
    || !loginApiRunner.includes('playwright.phase1.config.ts')) {
    errors.push('test:login:api must invoke its dedicated no-mock browser-to-API runner and composition config');
  }
  const routeSpec = readFileSync(path.join(repoRoot, 'tests/workspace/routes.spec.ts'), 'utf8');
  const routeConfig = readFileSync(path.join(repoRoot, 'playwright.wp6.1.config.ts'), 'utf8');
  if (!String(scripts['test:wp6.1']).includes('tools/run_wp6_1_routes.mjs')
    || !routeConfig.includes('testMatch: /routes\\.spec\\.ts/')
    || routeSpec.includes('page.setContent(')) {
    errors.push('test:wp6.1 must run served route acceptance through its dedicated config without static-page substitution');
  }
  if (!runner.includes("'test:wp5.5'")) errors.push('verify:phase1 must include the live WP5.5 auth BDD gate');
  if (!String(scripts['test:bdd:phase1']).includes('tools/run_phase1_bdd.mjs')) errors.push('test:bdd:phase1 must enforce the frozen scenario manifest and zero-discovery failure');
  const wp17Verifier = String(scripts['verify:wp1.7'] ?? '');
  if (!wp17Verifier.includes('tools/run_wp1_7_candidate_verifier.mjs')) {
    errors.push('verify:wp1.7 must invoke the exact-candidate verifier wrapper');
  }
  if (!runner.includes("'verify:wp1.7'")) {
    errors.push('verify:phase1 must include the exact-candidate WP1.7 predecessor verifier');
  }

  const workspaceApiScripts = readJson('apps/api/package.json').scripts ?? {};
  const workspaceScripts = readJson('apps/workspace/package.json').scripts ?? {};
  const domainScripts = readJson('packages/domain/package.json').scripts ?? {};
  const operationChecks = [
    [scripts['verify:phase0'], 'test:phase0-contract'],
    [scripts['verify:phase0'], 'verify:archive-hygiene'],
    [scripts['verify:phase1:predecessors'], 'tools/verify_phase1_predecessors.mjs'],
    [scripts['typecheck:v4'], 'tsc --build --force'],
    [scripts['build:workspace'], 'vite build'],
    [scripts['verify:arch'], 'depcruise'],
    [scripts['test:unit'], '@symphony/domain'],
    [domainScripts['test:unit'], 'tools/run_domain_unit_tests.mjs'],
    [scripts['test:db:migrations'], 'tools/run_migration_test_gate.mjs'],
    [scripts['verify:wp1.7'], 'tools/run_wp1_7_candidate_verifier.mjs'],
    [scripts['test:db'], '@symphony/db'],
    [scripts['test:api'], '@symphony/api'],
    [workspaceApiScripts['test:api'], 'vitest run'],
    [scripts['test:workspace'], '@symphony/workspace'],
    [workspaceScripts['test:unit'], 'vitest run'],
    [scripts['test:wp6.1'], 'tools/run_wp6_1_routes.mjs'],
    [scripts['test:bdd:phase1'], 'tools/run_phase1_bdd.mjs'],
    [scripts['verify:trace'], 'tools/verify-trace.ts'],
    [scripts['test:a11y'], 'tests/workspace/a11y.spec.ts'],
    [scripts['verify:legacy-floor'], 'npm run build'],
    [scripts['test:e2e'], 'tools/run_e2e.mjs'],
  ];
  if (!loginApiRunner.includes('tests/workspace/login-api.spec.ts')) errors.push('mandatory operation is missing or no-op; expected target tests/workspace/login-api.spec.ts');
  for (const [command, target] of operationChecks) {
    if (typeof command !== 'string' || !command.includes(target)) errors.push(`mandatory operation is missing or no-op; expected target ${target}`);
    if (typeof command === 'string' && /--if-present|(?:^|\s)(?:echo|Write-Output)\s/i.test(command)) errors.push(`mandatory operation for ${target} is optional or a no-op`);
  }
  const loginApiSpec = path.join(repoRoot, 'tests/workspace/login-api.spec.ts');
  if (existsSync(loginApiSpec) && /page\.route\s*\(|route\.fulfill\s*\(/.test(readFileSync(loginApiSpec, 'utf8'))) {
    errors.push('test:login:api may not intercept or fulfill the authentication request');
  }
  if (routeSpec.includes('page.route(') || routeSpec.includes('route.fulfill(')) errors.push('test:wp6.1 may not intercept workspace or authentication routes');

  const manifestPath = path.join(repoRoot, 'evidence/phase1/bdd-scenarios.json');
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    const seen = new Set();
    for (const scenario of manifest.scenarios ?? []) {
      if (seen.has(scenario.id)) errors.push(`duplicate Phase 1 BDD scenario ${scenario.id}`);
      seen.add(scenario.id);
      if (!existsSync(path.join(repoRoot, scenario.feature))) errors.push(`${scenario.id} feature source is missing: ${scenario.feature}`);
      else {
        const source = readFileSync(path.join(repoRoot, scenario.feature), 'utf8');
        if (!source.includes(`@${scenario.id}`)) errors.push(`${scenario.id} is not present in ${scenario.feature}`);
      }
      if (typeof scenario.proves !== 'string' || scenario.proves.trim().length < 20) errors.push(`${scenario.id} needs an observable acceptance purpose`);
    }
  } else errors.push('Phase 1 BDD scenario manifest is missing');
  return [...new Set(errors)];
}

export function validateWp17CandidateVerifier(source) {
  const errors = [];
  if (!/assert\.match\(candidate\s*\?\?\s*'',\s*\/\^\[0-9a-f\]\{40\}/.test(source)) errors.push('WP1.7 verifier must reject a missing or malformed candidate SHA');
  if (!/assert\.equal\(record\.commit,\s*candidate\)/.test(source)) errors.push('WP1.7 evidence must be bound to the requested candidate SHA');
  if (!source.includes("args.includes('--finalize')") || !source.includes('finalizeWp17Evidence({')
    || !source.includes('verificationPassed: true') || !source.includes("record.status.gate_verified, preflight || finalize ? 'pending' : 'passed'")) {
    errors.push('WP1.7 must finalize pending evidence only after exact-candidate validation succeeds');
  }
  if (!/assert\.equal\(command\.result,\s*'passed'/.test(source) || !/assert\.ok\(command\.artifact/.test(source)
    || !/await access\(command\.artifact\)/.test(source)) errors.push('WP1.7 evidence must contain existing command output artifacts for passed checks');
  if (!/summary\.candidate,\s*candidate/.test(source)) errors.push('WP1.7 BDD report must bind to the requested candidate SHA');
  if (!/summary\.passed,\s*true/.test(source) || !/summary\.selected_scenario_ids,\s*\['BDD-AUD-004'\]/.test(source)
    || !source.includes('All 1 selected REM-WP1') || !source.includes('scenarios were executed and passed')) {
    errors.push('WP1.7 BDD evidence must include the complete required scenario set with passing steps');
  }
    if (!/Object\.keys\(summary\.profile_exit_codes\),\s*\['default',\s*'live_auth',\s*'live_workspace',\s*'live_telemetry',\s*'live_purge'\]/.test(source)
      || !/Object\.values\(summary\.profile_exit_codes\),\s*\[0,\s*0,\s*0,\s*0,\s*0\]/.test(source)) {
      errors.push('WP1.7 BDD evidence must require all five named profile results to pass');
    }
    if (!source.includes('wp1.7-bdd.raw.log') || !/runnerRaw[\s\S]*?All 1 selected/.test(source)) {
      errors.push('WP1.7 BDD verifier must inspect the retained runner log for its mapped scenario summary');
    }
  return errors;
}

export function validatePhase1CommandContract(packageJson, workflowText, repoRoot = ROOT, runnerOverride) {
  const errors = [...validatePhase1Gate(packageJson, repoRoot)];
  const scripts = packageJson?.scripts ?? {};
  const dbScript = String(scripts['test:db'] ?? '');
  const dbWorkspace = JSON.parse(readFileSync(path.join(repoRoot, 'packages/db/package.json'), 'utf8'));
  const workspaceDbScript = String(dbWorkspace.scripts?.['test:db'] ?? '');
  const envFileFlags = ['--env-file-if-exists=../../.env.local', '--env-file-if-exists=../../.env'];
  for (const flag of envFileFlags) {
    if (!workspaceDbScript.includes(flag)) errors.push(`database suite must load root environment file ${flag} for direct and aggregate execution`);
  }
  if (!dbScript.includes('npm run test:db --workspace @symphony/db') || !/vitest(?:\.mjs)? run/.test(workspaceDbScript)) {
    errors.push('test:db must execute the actual @symphony/db Vitest suite');
  }
  if (!String(scripts['test:db:migrations']).includes('--env-file-if-exists=.env.local')
    || !String(scripts['test:db:migrations']).includes('--env-file-if-exists=.env')) {
    errors.push('migration gate must load root .env.local and .env before starting');
  }
  const verifier = existsSync(path.join(repoRoot, 'tools/run_wp1_7_candidate_verifier.mjs'))
    ? readFileSync(path.join(repoRoot, 'tools/run_wp1_7_candidate_verifier.mjs'), 'utf8') : '';
  if (!verifier.includes('PHASE1_CANDIDATE_SHA') || !verifier.includes('verify_wp1_7_closure.mjs')
    || !/\{40\}/.test(verifier)) {
    errors.push('WP1.7 verifier wrapper must require a full candidate SHA and call the exact-SHA verifier');
  }
  const wp17SourcePath = path.join(repoRoot, 'tools/verify_wp1_7_closure.mjs');
  const wp17Source = existsSync(wp17SourcePath) ? readFileSync(wp17SourcePath, 'utf8') : '';
  errors.push(...validateWp17CandidateVerifier(wp17Source));
  if (typeof workflowText !== 'string') errors.push('CI workflow source is missing');
  else {
    if (!/defaults:\s*\n\s+run:\s*\n\s+shell:\s*bash/m.test(workflowText)) errors.push('CI workflow must use bash with pipe-failure handling for required command logs');
    if (!/push:[\s\S]*?branches:\s*\[[^\]]*'codex\/\*\*'/.test(workflowText)) errors.push('CI workflow must run on codex feature-branch pushes');
    const job = workflowText.match(/  phase1-command-contract:[\s\S]*?(?=\n  [a-zA-Z0-9_-]+:|\s*$)/)?.[0] ?? '';
    if (!job.includes('npm run verify:phase1:contracts')) errors.push('CI workflow must run the mandatory Phase 1 command-contract gate');
    if (/continue-on-error\s*:\s*true/i.test(job)) errors.push('Phase 1 command-contract CI job may not continue after failure');
    if (!/if:\s*always\(\)[\s\S]*?upload-artifact@v4/i.test(job)) errors.push('CI must retain Phase 1 command-contract logs even after failure');
    if (!job.includes('artifacts/phase1-command-contract.raw.log')) errors.push('CI must retain the Phase 1 command-contract output log');
    if (!job.includes('tee artifacts/phase1-command-contract.raw.log')) errors.push('CI must tee command output into the retained Phase 1 gate log');
    const integrated = workflowText.match(/  phase1-integrated:[\s\S]*?(?=\n  [a-zA-Z0-9_-]+:|\s*$)/)?.[0] ?? '';
    if (!/uses:\s*actions\/checkout@v4\s*\n\s+with:\s*\n\s+fetch-depth:\s*0/.test(integrated)) {
      errors.push('integrated Phase 1 CI must fetch full Git history for predecessor ancestry verification');
    }
    if (!integrated.includes('npm run verify:phase1')) errors.push('CI must run the full Phase 1 aggregate in an integrated candidate job');
    if (!integrated.includes('PHASE1_CANDIDATE_SHA: ${{ github.sha }}')) errors.push('integrated Phase 1 CI must bind acceptance to the checked-out candidate SHA');
    if (!integrated.includes("node-version: '26.7.0'") || !integrated.includes('npm ci')) errors.push('integrated Phase 1 CI must use the pinned Node runtime and clean lockfile install');
    if (!integrated.includes('postgres:18.0-alpine') && !integrated.includes('npm run db:test:start')) errors.push('integrated Phase 1 CI must provision isolated PostgreSQL 18 test service');
    const roleBootstrap = integrated.indexOf('node tools/bootstrap_wp1_5_database.mjs');
    const migrationSetup = integrated.indexOf('npm run db:migrate:test');
    const aggregateGate = integrated.indexOf('npm run verify:phase1');
    if (roleBootstrap < 0 || migrationSetup <= roleBootstrap || aggregateGate <= migrationSetup) errors.push('integrated Phase 1 CI must bootstrap roles, apply candidate migrations and then run the aggregate in order');
    if (!integrated.includes('artifacts/phase1-db-migrate.raw.log')) errors.push('integrated Phase 1 CI must retain candidate migration output');
    if (!integrated.includes('PHASE1_SERVICE_HEALTH') || !/service health[\s\S]*?(?:unavailable|failure|failed)/i.test(integrated)) errors.push('integrated Phase 1 CI must classify service health failures separately');
    if (!integrated.includes('tee artifacts/phase1-gate.raw.log')) errors.push('integrated Phase 1 CI must retain the complete raw gate log');
    if (!/if:\s*always\(\)[\s\S]*?write_phase1_ci_evidence\.mjs/.test(integrated)
      || !/if:\s*always\(\)[\s\S]*?verify_phase1_ci_evidence\.mjs/.test(integrated)
      || !/if:\s*always\(\)[\s\S]*?upload-artifact@v4/.test(integrated)) errors.push('integrated Phase 1 CI must write, validate and retain evidence after either gate outcome');
    for (const relativePath of ['tools/write_phase1_ci_evidence.mjs', 'tools/verify_phase1_ci_evidence.mjs']) {
      if (!existsSync(path.join(repoRoot, relativePath))) errors.push(`integrated Phase 1 CI evidence tool is missing: ${relativePath}`);
    }
  }
  const inventoryPath = path.join(repoRoot, 'docs/phase1/PHASE1_GATE_COMMAND_INVENTORY.md');
  const inventory = existsSync(inventoryPath) ? readFileSync(inventoryPath, 'utf8') : '';
  for (const required of ['Owner and purpose', 'Prerequisites and environment', 'Expected output/evidence', 'Safe execution', 'PHASE1_CANDIDATE_SHA', '.env.local', 'test:wp5.5']) {
    if (!inventory.includes(required)) errors.push(`Phase 1 command inventory is missing ${required}`);
  }
  for (const required of [...MANDATORY_GATE_SCRIPTS, 'verify:wp1.6', 'test:wp5.5']) {
    if (!inventory.includes(required)) errors.push(`Phase 1 command inventory omits ${required}`);
  }
  const runner = runnerOverride ?? (existsSync(path.join(repoRoot, 'tools/run_phase1_gate.mjs'))
    ? readFileSync(path.join(repoRoot, 'tools/run_phase1_gate.mjs'), 'utf8') : '');
  let last = -1;
  for (const required of MANDATORY_GATE_SCRIPTS) {
    const index = runner.indexOf(`'${required}'`);
    if (index < 0) errors.push(`Phase 1 runner omits required command ${required}`);
    else if (index <= last) errors.push(`Phase 1 runner orders ${required} before a required predecessor check`);
    else last = index;
  }
  for (const forbidden of [/\|\|\s*true/, /continue-on-error/]) {
    if (forbidden.test(runner)) errors.push('Phase 1 gate runner contains a failure-swallowing path');
  }
  if (runner.includes('.catch(') && !/process\.exitCode\s*=\s*1/.test(runner)) {
    errors.push('Phase 1 runner may catch errors only when it sets a failing process exit code');
  }
  const typecheck = String(scripts['typecheck:v4'] ?? '');
  for (const workspace of ['@symphony/domain', '@symphony/contracts', '@symphony/db', '@symphony/testkit', '@symphony/api', '@symphony/workspace']) {
    if (!typecheck.includes(workspace)) errors.push(`typecheck:v4 omits required workspace ${workspace}`);
  }
  return [...new Set(errors)];
}

function main() {
  const schema = readJson('evidence/phase1/task-evidence.schema.json');
  const example = readJson('evidence/phase1/examples/wp0-12.example.json');
  const graph = readJson('evidence/phase1/task-dependencies.yml');
  const taskIdRegistry = readJson('Implementation-Plan-V4/task-id-registry.json');
  const records = readJson('evidence/phase1/tasks.json');
  const readiness = readJson('evidence/phase1/wp0-closure-readiness.json');
  const modeMatrix = readJson('evidence/phase1/runtime-mode-matrix.json');
  const tenantInventory = readJson('evidence/phase1/tenant-table-inventory.json');
  const tenantPolicyMatrix = readJson('evidence/phase1/tenant-table-policy-matrix.json');
  const tenantPolicyManifest = readJson('evidence/phase1/wp1.5-tenant-policy-manifest.json');
  const authorityInventory = readJson('evidence/phase1/authority-dependency-inventory.json');
  const purgeMatrix = readJson('evidence/phase1/purge-table-policy-matrix.json');
  const bddManifest = readJson('evidence/phase1/bdd-scenarios.json');
  const bddOwnerMap = readJson('evidence/phase1/bdd-work-package-map.json');
  const migrationFiles = readdirSync(path.join(ROOT, 'migrations')).filter((filename) => filename.endsWith('.sql'));
  const migrationTexts = migrationFiles.map((filename) => readFileSync(path.join(ROOT, 'migrations', filename), 'utf8'));
  const errors = [
    ...validateEvidence(example, schema).map((error) => `evidence example: ${error}`),
    ...records.flatMap((record) => validateEvidence(record, schema).map((error) => `${record.task_id}: ${error}`)),
    ...validateDeferredFollowups(records, graph).map((error) => `deferred follow-up: ${error}`),
    ...validateDependencyGraph(graph, {}).map((error) => `dependency graph: ${error}`),
    ...validateTaskIdRegistry(taskIdRegistry, graph).map((error) => `task ID registry: ${error}`),
    ...validatePhase1Gate(readJson('package.json')).map((error) => `Phase 1 gate: ${error}`),
    ...validateTenantTableInventory(tenantInventory, migrationTexts).map((error) => `tenant inventory: ${error}`),
    ...validateTenantPolicyMatrix(tenantPolicyMatrix, tenantInventory).map((error) => `tenant policy matrix: ${error}`),
    ...validateTenantPolicyManifest(tenantPolicyManifest, tenantPolicyMatrix).map((error) => `tenant policy manifest: ${error}`),
    ...validateAuthorityDependencyInventory(authorityInventory, tenantInventory).map((error) => `authority inventory: ${error}`),
    ...validatePurgeTablePolicyMatrix(purgeMatrix, tenantInventory).map((error) => `purge matrix: ${error}`),
    ...validateBddOwnerMap(bddOwnerMap, bddManifest, graph, taskIdRegistry).map((error) => `BDD owner map: ${error}`),
  ];
  if (records.length !== WP0_IDS.length || WP0_IDS.some((id) => !records.some((record) => record.task_id === id))) {
    errors.push('task evidence must include exactly one common-schema record for every REM-WP0.1-REM-WP0.13 task');
  }
  const recordMap = Object.fromEntries(records.map((record) => [record.task_id, record]));
  if (errors.length) {
    for (const error of errors) console.error(`FAIL ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log('Phase 1 REM-WP0 contract artifacts are structurally valid.');
  console.log(`Dependency graph: ${Object.keys(graph.tasks).length} task nodes; all edges are known, justified and acyclic.`);
  console.log('Phase 1 gate manifest: all mandatory commands and BDD scenario source IDs resolve.');
  console.log(`Runtime mode contract: ${modeMatrix.profiles.length} allowed profiles; every other pair is rejected.`);
  const rlsProtected = tenantInventory.tables.filter((entry) => entry.rls_current).length;
  const plannedTenantTables = tenantInventory.planned_phase1_tables ?? [];
  const postPhase1TenantTables = tenantInventory.post_phase1_tables ?? [];
  console.log(`Tenant inventory: ${tenantInventory.tables.length} baseline + ${plannedTenantTables.length} planned Phase 1 + ${postPhase1TenantTables.length} post-Phase-1 table(s) (${tenantInventory.tables.length + plannedTenantTables.length + postPhase1TenantTables.length} migration tables); ${rlsProtected} baseline tables currently have ENABLE+FORCE RLS.`);
  const closureBlockers = validateDependencyGraph(graph, recordMap, 'REM-WP0.13', readiness);
  const closureApproved = readiness.project_owner_signed
    && readiness.phase0_candidate_passed
    && readiness.all_contract_decisions_resolved
    && readiness.independent_reviewer_named
    && readiness.reviewer_independent
    && readiness.reviewer_available;
  console.log(`REM-WP0.13 is ${closureBlockers.length
    ? `BLOCKED (${closureBlockers.length} unmet prerequisites)`
    : closureApproved ? 'CLOSED (owner approval and candidate pass recorded)' : 'eligible for owner sign-off'}.`);
  for (const blocker of closureBlockers) console.log(`REM-WP0.13 unmet: ${blocker}`);
  console.log(`Project owner: ${readiness.project_owner_signed ? 'signed' : 'pending'}; independent reviewer: ${readiness.independent_reviewer_named ? 'identified' : 'not identified'}; Phase 1 task authorization and sequencing are governed by the decision register and dependency graph.`);
  console.log('This validates the gate structure only; it does not claim REM-WP0 acceptance or Phase 1 product behavior.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main();
