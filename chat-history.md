# Conversation Transcript

**Date:** 2026-12-06  
**Workspace:** `c:\Workspace\GitHub\Prototype`

---

## Turn 1

### User
Explain in detail how the UI rendering is to be achieved in the Symphony project directory. Look especially at the docs/PHASE5/6* directories to see what the plan is

### Assistant
In the `C:\Workspace\GitHub\Symphony` project directory, UI rendering is governed by a strict **Phase 5 → Phase 6A/6B/6C** separation of concerns, with no-local-truth enforcement across both web and mobile surfaces.

---

#### 1. Phase Boundaries: Why UI Lives in Phase 6 (Not Phase 5)
* **Phase 5** ([PHASE5_CAPABILITY_BOUNDARY.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE5/PHASE5_CAPABILITY_BOUNDARY.md#L96-L115), [PHASE5_CONTRACT.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE5/PHASE5_CONTRACT.md#L76)): Explicitly excludes UI and field-capture surfaces, deferring all operator and field UI work to Phase 6.
* **Phase 6A**: Owns all canonical backend/service truth (API Runtime, Evidence Processing, Queue Runtime, Workflow/Orchestration, Replay Runtime, Sync/Conflict, Verifier Runtime).
* **Phase 6B** ([PHASE6B_SCREEN_INVENTORY.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6B/PHASE6B_SCREEN_INVENTORY.md), [PHASE6B_UI_DESIGN_SYSTEM_REQUIREMENTS.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6B/PHASE6B_UI_DESIGN_SYSTEM_REQUIREMENTS.md)): Defines the technology-neutral UI/UX specifications, 23 planned screens (`P6B-SCR-001` through `P6B-SCR-023`), state-visualization rules, and design-system requirements (`P6B-DS-001` through `P6B-DS-013`).
* **Phase 6C** ([PHASE6C_MASTER_IMPLEMENTATION_PLAN.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6C/PHASE6C_MASTER_IMPLEMENTATION_PLAN.md)): Owns the operator application runtime and UI rendering architecture, consuming Phase 6A services and Phase 6B requirements.

---

#### 2. Approved UI Rendering Stack
Per [ADR-0016-phase6c-implementation-stack.md](file:///C:/Workspace/GitHub/Symphony/docs/decisions/ADR-0016-phase6c-implementation-stack.md#L15-L40) and [PHASE6C_TECHNICAL_ARCHITECTURE.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6C/PHASE6C_TECHNICAL_ARCHITECTURE.md#L16-L48), rendering is split by surface and risk profile:

| Surface / Layer | Approved Technology | Intended Use & Constraints |
|---|---|---|
| **Backend / API Authority** | **ASP.NET Core** | Phase 6A service contracts; Phase 6C consumes typed clients only. |
| **Connected Desktop / Browser Operator UI** | **Blazor Server** | VVB portal, corporate workspace, government/regulator workspace, auditor workspace, and connected operator workbenches. |
| **Light Mobile Review Surfaces** | **Blazor WebAssembly PWA** | Read-only or low-risk mobile viewing/review where offline behavior is occasional. |
| **Regulated Field Evidence Capture** | **Native Android / Kotlin** (`Jetpack Compose`) | Required for GPS/camera acquisition, durable offline capture queues, Android Keystore secure storage, and WorkManager background sync. |

* **Explicit Prohibition**: Android mobile PWA is explicitly prohibited as the sole regulated field-capture strategy ([ADR-0016](file:///C:/Workspace/GitHub/Symphony/docs/decisions/ADR-0016-phase6c-implementation-stack.md#L68)).

In the codebase, this is already scaffolded in:
* **Web (Blazor Server on `.NET 10`)**: [Program.cs](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/Program.cs#L7-L33) registers `AddRazorComponents().AddInteractiveServerComponents()` and maps `App` with `AddInteractiveServerRenderMode()`, while [App.razor](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/Components/App.razor#L14) loads `_framework/blazor.web.js`.
* **Mobile (Android / Jetpack Compose)**: [MainActivity.kt](file:///C:/Workspace/GitHub/Symphony/mobile/Symphony.FieldApp/app/src/main/java/com/symphony/field/MainActivity.kt) and feature packages under `mobile/Symphony.FieldApp/app/src/main/java/com/symphony/field/`.

---

#### 3. Core Rendering Architecture: "No-Local-Truth" & Projection-Only State
Both web and mobile UIs are strictly **projection-only** ([PHASE6C_TECHNICAL_ARCHITECTURE.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6C/PHASE6C_TECHNICAL_ARCHITECTURE.md#L62-L89)):
* **Display, Cache, Filter, Paginate Only**: Clients may project server-provided state, but must never create, mutate, infer, reconcile, or originate canonical truth (identity, authorization, evidence state, queue state, workflow state, replay state, sync state, device trust, VVB findings, regulator scope, AI admissibility, or forensic packages).
* **Contract Preservation**: Clients consume Phase 6A typed contracts and must preserve server-provided IDs and temporal fields (`occurred_at` must never be overwritten by `sync_received_at` or `admitted_at`).
* **Descriptor-Driven Mobile Rendering** ([PHASE6C_MOBILE_EDGE_IMPLEMENTATION_PLAN.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6C/PHASE6C_MOBILE_EDGE_IMPLEMENTATION_PLAN.md#L46-L102)): The Android client is methodology-agnostic. It renders server/API-governed descriptor projections and runs descriptor-provided pre-submission UX checks (required fields, format, length, readiness), while all admissibility and compliance authority remains server-side.

---

#### 4. Design System, Component Structure, and Action Semantics
Defined in [PHASE6C_DESIGN_SYSTEM_IMPLEMENTATION_MODEL.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6C/PHASE6C_DESIGN_SYSTEM_IMPLEMENTATION_MODEL.md) and [PHASE6B_UI_DESIGN_SYSTEM_REQUIREMENTS.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6B/PHASE6B_UI_DESIGN_SYSTEM_REQUIREMENTS.md):

* **Component Packaging**: `CAP-001` owns shared primitives and design tokens, while domain areas are separated into dedicated component folders under `src/Symphony.Phase6C.Web/Components/` (`Layout`, `DesignSystem`, `Evidence`, `Replay`, `Ai`, `Devices`, `Queue`, `Vvb`, `Regulator`, `AuthorityActions`, `EvidencePacks`, `Forensics`, `Intake`, `Notices`, `Offline`, `Sovereignty`, `Audit`, `Pages`).
* **Design Tokens** ([DesignTokens.cs](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/DesignSystem/DesignTokens.cs)): Cover color, typography, spacing, motion, state, severity, trust, authority, warning, queue, replay, evidence, and accessibility semantics.
* **Strict Visual Separation**:
  * Draft, admitted, rejected, buffered, and conflict evidence states cannot share ambiguous styling (`P6B-DS-001`).
  * AI-assisted values must display uncertainty/confidence metadata and never look like deterministic facts (`P6B-DS-003`).
  * Replay-derived views must indicate replay source and timestamp so they cannot be confused with live mutable state (`P6B-DS-004`).
  * Device trust indicators must separate identity, certificate, calibration, and tamper states (`P6B-DS-006`).
* **5-Class Authority Action Taxonomy**: UI affordances must visually distinguish **Informational**, **Operational**, **Authority**, **Constitutional** (irreversible, with doctrine reference and confirmation), and **Regulatory** actions, showing disabled states when server authority is absent.
* **Accessibility Target**: `WCAG 2.2 AA` across web and mobile (keyboard navigation, focus order, screen-reader labels, high contrast, touch targets, multilingual layout resilience, and low-literacy field support).

---

#### 5. Performance, Scalability, and Sync Projection
* **Large-Data Rendering** ([PHASE6C_PERFORMANCE_AND_SCALABILITY_MODEL.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6C/PHASE6C_PERFORMANCE_AND_SCALABILITY_MODEL.md#L16-L52)): Requires server-driven pagination, virtualization, bounded filtering, and progressive disclosure for large evidence rooms, replay timelines, dense queues, and inference logs. Replay/lineage views render server-provided Phase 6A replay outputs directly rather than computing replay locally.
* **Sync & Offline State Projection** ([PHASE6C_SYNC_INTERACTION_AND_PROJECTION_MODEL.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6C/PHASE6C_SYNC_INTERACTION_AND_PROJECTION_MODEL.md#L40-L80)): Offline storage is projection-only (aside from the bounded, non-authoritative native Android field-capture queue). The UI explicitly projects sync states (`offline capture`, `pending transmission`, `queued for sync`, `syncing`, `confirmed`, `failed`, `retry scheduled`, `retry exhausted`, `duplicate warning`, `conflict entry`, `gap-period visibility`, `server accepted/rejected/unavailable`) with upstream service attribution.

---

## Turn 2

### User
How does this differ from the UI/UX design that is planned in the re-design of the Symphony platform as defined in the Symphony/rearchitecture/,  Symphony/architecture/implementation_baseline/SYMPHNY-AIRB-001/rearchitecture/ and the Symphony/implementation/ directories.

### Assistant
The UI/UX approach in `Symphony/rearchitecture/`, `Symphony/architecture/implementation_baseline/SYMPHONY-AIRB-001/rearchitecture/`, and `Symphony/implementation/` does **not** replace the `Blazor Server` + `Blazor WASM PWA` + `Native Android (Jetpack Compose)` stack from `docs/PHASE6C/`—in fact, `rearchitecture/Implementation/PHASE6C/` carries the same Phase 6C technical architecture forward, and `implementation/` actively writes code into `src/Symphony.Phase6C.Web/`.

Instead, the difference is **how UI/UX is modeled, decomposed, and governed** across the three directories:

---

#### 1. Screen/Stack-First (`docs/PHASE6B/6C`) vs. Responsibility/Projection-First (`rearchitecture/` & `SYMPHONY-AIRB-001`)
* **`docs/PHASE6B` & `docs/PHASE6C`**: Plan top-down from **screens, user journeys, and UI stacks**:
  * 23 named screens (`P6B-SCR-001`–`023` in [PHASE6B_SCREEN_INVENTORY.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6B/PHASE6B_SCREEN_INVENTORY.md)), `WCAG 2.2 AA` accessibility, semantic design tokens (`P6B-DS-001`–`013`), and explicit rendering technologies (`ADR-0016`).
* **`rearchitecture/` & `SYMPHONY-AIRB-001`**: Model UI purely as a **technology-neutral physical responsibility** (`DERIVED_ONLY`) under the 7-Landmark Architecture Framework:
  * In [WP3-D_TARGET_PHYSICAL_ARCHITECTURE_SPECIFICATION.md](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/WP3-D_TARGET_PHYSICAL_ARCHITECTURE_SPECIFICATION.md#L207-L211), UI is abstracted into **`PS-019 Operator Projection`**:
    * `D3-PAT-019A`: role-bounded queue projection responsibility
    * `D3-PAT-019B`: operator workspace projection responsibility
    * `D3-PAT-019C`: governed workflow projection responsibility
  * Concrete UI shapes, types, and files are **not** prescribed in the baseline; they are deferred to **task-scoped Technical Design/Specification (TDS)** at execution time (`TDS_REQUIRED` vs. `TDS_NOT_REQUIRED` in [29A_L7K_TECHNICAL_DESIGN_REQUIREMENT_REGISTER.jsonl](file:///C:/Workspace/GitHub/Symphony/architecture/implementation_baseline/SYMPHONY-AIRB-001/rearchitecture/reconciliation/l7_k_runs/L7-K-RUN-001/29A_L7K_TECHNICAL_DESIGN_REQUIREMENT_REGISTER.jsonl)).

---

#### 2. Phase 6C Work Packages (`TSK-P6-*`) vs. 18 DeliveryUnits & Atomic Tasks (`AT-xxxx`)
* **`docs/PHASE6C`**: Decomposes UI into 8 capability aliases (`TSK-P6C-CAP-001`–`008`) and numeric `TSK-P6-*` work packages aligned to Phase 6A services.
* **`rearchitecture/` (`L7-G` → `L7-I`)**: Replaces that with **18 `DeliveryUnits`** across 6 workstreams derived from 77 `TargetRealizations` (preserving 108 Requirements, 49 GICs, and 78 Capabilities `CAP-001`–`CAP-078`), further decomposed into `ImplementationUnits` and **`AT-xxxx` atomic tasks** ([41_L7G_CANONICAL_IMPLEMENTATION_MASTER_PLAN.md](file:///C:/Workspace/GitHub/Symphony/rearchitecture/reconciliation/l7_g_runs/L7-G-RUN-001/41_L7G_CANONICAL_IMPLEMENTATION_MASTER_PLAN.md#L7-L17)).

---

#### 3. Visual/Component Implementation (`docs/PHASE6C`) vs. Invariant-First Projection Types (`implementation/`)
* **`docs/PHASE6C`** emphasizes Razor components, `AppShell`, `MainLayout`, `DesignTokens`, and Jetpack Compose field screens.
* **`implementation/`** (Process V1, consuming `SYMPHONY-AIRB-001` per [IMPLEMENTATION_SYSTEM.json](file:///C:/Workspace/GitHub/Symphony/implementation/IMPLEMENTATION_SYSTEM.json)) targets `src/Symphony.Phase6C.Web/`, **but** the tasks executed so far (`AT-0001`–`AT-0006` in `IMP-001` and `IMP-002`, recorded in [ACCEPTED_PRODUCT_BASELINE.json](file:///C:/Workspace/GitHub/Symphony/implementation/accepted_history/ACCEPTED_PRODUCT_BASELINE.json)) are **pure C# projection & boundary-enforcement models** rather than Razor/visual rendering components:
  * **AI Advisory Projections** (`AT-0001`–`AT-0003`): `AiResultEnvelope.cs`, `AiInferenceResult.cs`, and [AiAdvisoryEvidenceProjection.cs](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/Ai/AiAdvisoryEvidenceProjection.cs) — enforcing `IsAuthoritative => false`, defensive cloning of provenance arrays, and non-substitutable lineage.
  * **Idempotency & Admission Gates** (`AT-0004`–`AT-0006`): `LiveEffectDeduplicationKey.cs`, `LiveEffectAdmissionGate.cs`, and `DuplicateNeutralizationRecord.cs`, paired with xUnit tests in `tests/Symphony.Phase6C.Web.Tests/`.

---

#### 4. Authority & Lifecycle Governance
| Workspace | Authority Role |
|---|---|
| `docs/PHASE6B/6C` | Planning/architecture docs for **runtime** no-local-truth UI behavior. |
| `rearchitecture/` | **`CLOSED_FROZEN`** historical design & qualification provenance (Sequence 209); cannot be used as live implementation authority ([rearchitecture/README.md](file:///C:/Workspace/GitHub/Symphony/rearchitecture/README.md#L4-L25)). |
| `SYMPHONY-AIRB-001/rearchitecture/` | The **byte-identical admitted baseline** (`IOB-001`) consumed by Process V1; defines `LANDMARK-7-IMPLEMENTATION-READY-BASELINE` rev 1 ([BASELINE_MANIFEST.json](file:///C:/Workspace/GitHub/Symphony/rearchitecture/LANDMARK_7_IMPLEMENTATION_READY_BASELINE/BASELINE_MANIFEST.json)). |
| `implementation/` | The **`OFFICIAL_ACTIVE`** execution root ([CURRENT_STATE.yml](file:///C:/Workspace/GitHub/Symphony/implementation/CURRENT_STATE.yml)). Every UI/projection change must go through `D1` compilation (`AGENT_EXECUTION_PACKAGE.json`), explicit human/process authorization, independent verification, and baseline admission. |

---

## Turn 3

### User
What I want to know is the design patterns that the two UI designs use. Are they fundamentally the same? Are they Server Driven UI/Descriptor / Adapter driven patterns? Is this a Composable Rule-Driven Descriptor system we are using?

### Assistant
#### 1. Are the two UI designs fundamentally the same?

**Yes, at the architectural boundary level—they share the same core pattern: `No-Local-Truth Read-Model Projection + Server-Owned Command Authority`.**

Both `docs/PHASE5/6*` and `rearchitecture/` + `SYMPHONY-AIRB-001` + `implementation/` enforce the same rule: the UI never originates, mutates, or reconciles canonical truth. Every UI surface is a **read-only projection** over server state, and every mutation is a **command/intent** sent back to server-side authority.

Where they differ is **how that projection is expressed**:
* **`docs/PHASE6B/6C`**: Expresses it as **screen- and component-level patterns** (23 named screens, `Blazor Server` + `Blazor WASM PWA` + `Native Android / Jetpack Compose`, `IProjectionSource<T>`, `RoleNavigationService`, and mobile descriptor contracts).
* **`rearchitecture/` (`WP3-D`) + `SYMPHONY-AIRB-001`**: Abstracts it into **technology-neutral physical responsibility patterns**—specifically **`PS-019 Operator Projection`** (`D3-PAT-019A` queue projection, `D3-PAT-019B` workspace projection, `D3-PAT-019C` workflow projection), classified as `DERIVED_ONLY` in [WP3-D_TARGET_PHYSICAL_ARCHITECTURE_SPECIFICATION.md](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/WP3-D_TARGET_PHYSICAL_ARCHITECTURE_SPECIFICATION.md#L60-L211)—and **`PS-020 Vertical Extension`** (`ADAPTER_ONLY` methodology/regulatory adapters).
* **`implementation/` (`AT-0001`–`AT-0006`)**: Realizes those projections inside `src/Symphony.Phase6C.Web/` as **strict, invariant-enforcing C# value/projection objects** (e.g., [AiAdvisoryEvidenceProjection.cs](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/Ai/AiAdvisoryEvidenceProjection.cs) with `IsAuthoritative => false`, defensive array cloning, and `From(result)` binding that prevents detached/spoofed lineage).

---

#### 2. Are they Server-Driven UI (SDUI) / Descriptor / Adapter driven?

**It is a hybrid split by surface—not pure SDUI everywhere:**

| Surface | Pattern Used | How It Works |
|---|---|---|
| **Regulated Mobile Field Capture** (`Android / Kotlin / Compose`) | **Server-Driven UI (Descriptor-Driven) + Adapter** | Explicitly specified in [PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6/PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md#L52-L90): `methodology/form authority source → server-side policy or adapter projection → API-governed descriptor contract → Android descriptor consumer`. Separates **`truth-bearing descriptor semantics`** (required fields, allowed evidence types, validation constraints, policy/authority refs, workflow steps) from **`presentation-only metadata`** (labels, grouping, order, icons, help text). |
| **Connected Web Operator UI** (`Blazor Server` in `Symphony.Phase6C.Web`) | **Projection-Driven Typed Components** (not layout SDUI) | Uses strongly typed Razor components per domain (`Components/Evidence`, `Components/Replay`, `Components/Vvb`, `Components/Queue`, etc.) fed by [IProjectionSource&lt;T&gt;](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/Projections/IProjectionSource.cs) read models and server-claim filtering ([RoleNavigationService.cs](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/Navigation/RoleNavigationService.cs)). The server drives *data, visibility, and allowed actions*, not generic JSON-to-widget layout trees. |
| **Vertical / Methodology Extensions** (`WP3-D` `PS-020`) | **Adapter Pattern (`ADAPTER_ONLY`)** | `D3-PAT-020A` (methodology package adapter) and `D3-PAT-020C` (regulatory reporting adapter) translate external/vertical rules into Symphony projections without owning canonical truth. |

---

#### 3. Is this a Composable Rule-Driven Descriptor system?

**Not as a general-purpose runtime UI engine—only partially, and scoped to mobile capture:**

1. **Where it *is* rule- and descriptor-driven**: The **Android mobile capture** contract is designed to be capability-based and methodology-agnostic (`P6-CONSTRAINT-012`: no hardcoded methodology branching), where server-side policy/methodology adapters project capture steps, required fields, and pre-submission UX validation rules as descriptors.
2. **Why it is *not* a full Composable Rule-Driven Descriptor system**:
   * **No runtime descriptor authority exists yet**: [PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6/PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md#L42-L60) explicitly records that the repository does not yet expose an accepted runtime methodology/form authority source or descriptor route—it is a contract baseline, not an active rule-to-UI compiler.
   * **Web UI is statically typed and compiled**: `Symphony.Phase6C.Web` and the `implementation/` tasks (`AT-0001`–`AT-0006`) build **compiled C# projection types and Razor components**, not dynamically composed rule-driven UI descriptors.
   * **Strict separation of Rules, Adapters, and Projections**: In `WP3-D`, policy/requirement interpretation (`PS-007`), vertical adapters (`PS-020`), and operator UI projections (`PS-019`) are kept as **separate architectural surfaces** rather than a single composable rule-driven UI engine.

---

## Turn 4

### User
But isn't this the opposite of what is required? The project needs to be platform agnostic especially based on the findings of C:\Workspace\GitHub\Symphony\rearchitecture\models\TARGET_DOMAIN_ARCHITECTURE.md. The whole evidence derivation and extraction is based on the arrangements defined upstream. So how will the platform based on your analysis be able to create different evidence gathering workflows for the different enterprises for each separate project

### Assistant
**You’ve hit on the exact architectural tension in the codebase.**

If `Symphony.Phase6C.Web` remains a set of static, role-hardcoded Razor pages (`Components/Vvb`, `Components/Regulator`, `Components/Intake`), it **does** contradict `TARGET_DOMAIN_ARCHITECTURE.md`. In [TARGET_DOMAIN_ARCHITECTURE.md](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/TARGET_DOMAIN_ARCHITECTURE.md#L110-L147), `BAD-001` (**LOCKED**) explicitly states:
* *"No customer, programme, geography, methodology, UI-derivation process... is the universal root."*
* *"Client-specific programme, project, cohort, facility, portfolio, and engagement structures are contextual arrangements. They must not be hard-coded as the target architecture's universal hierarchy."*

A **`Project`** exists independently of any **`Arrangement`** ([Section 7.12](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/TARGET_DOMAIN_ARCHITECTURE.md#L611-L643)), multiple **Arrangements** (loans, certifications, programmes) can concern the same Project simultaneously (`S-005`), and each participating **Organization** evaluates **Evidence Admission** independently per-recipient, per-purpose, and per-**Participation Function** ([Section 10](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/TARGET_DOMAIN_ARCHITECTURE.md#L712-L737)).

---

#### How the Platform Creates Different Evidence-Gathering Workflows per Enterprise & per Project

Based on `TARGET_DOMAIN_ARCHITECTURE.md` and `WP3-D`, the platform achieves this **not** by building custom UI per enterprise/project, but by driving all UI surfaces from an **upstream Arrangement → Policy → Descriptor pipeline**:

```text
1. Project / Subject (exists independently)
        │
        ▼ concerns (1..N)
2. Arrangement(s) + Organization Participation + Participation Function
   (e.g., Enterprise A = Borrower in Loan X; Enterprise B = Financier in Loan X & Programme Y)
        │
        ▼ governed by
3. Policy → Requirement Interpretation → Applicability & Operational Requirement
   (compiled by PS-007 Requirement Source + PS-020 Methodology/Regulatory Adapters)
        │
        ▼ projects
4. Versioned Workflow / Capture Descriptor
   (truth-bearing semantics: required evidence, validation rules, step order, authority refs
    + presentation-only metadata: labels, grouping, help text)
        │
        ├──▶ Mobile (Android / Compose): Descriptor-driven intake & offline capture
        └──▶ Web (Blazor Server): PS-019 Operator Projection (workspaces, queues, review)
```

##### How each layer enables per-Enterprise, per-Project workflows:
1. **Arrangement-Contextual Scoping (Domain Plane)**:
   * Because `Participation Function` (Borrower, Financier, Verifier, Programme Operator) is bound to a specific `Arrangement` and is separate from `RuntimeRole` ([Section 7.8](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/TARGET_DOMAIN_ARCHITECTURE.md#L501-L520)), the same Organization can have completely different workflows on two different Projects—or even two different workflows on the **same** Project under two different Arrangements.
   * **Evidence Admission** ([Section 10](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/TARGET_DOMAIN_ARCHITECTURE.md#L716-L731)) is per-recipient and per-purpose, so two enterprises reviewing the same underlying `evidence_nodes` see different admission workflows and requirement states.
2. **Server-Side Adapter & Rule Compilation (`WP3-D` `PS-007` + `PS-020`)**:
   * Instead of hardcoding enterprise/methodology logic in the UI, `PS-007` (Requirement Source) and `PS-020` (`D3-PAT-020A` Methodology Package Adapter, `D3-PAT-020C` Regulatory Reporting Adapter) translate the Arrangement's governing policy into **API-governed Descriptors**.
3. **Platform-Agnostic UI Consumption (`PS-019` + `PHASE6C`)**:
   * **On Mobile**: [PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6/PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md#L62-L103) already specifies this exact model—Android is a methodology-agnostic descriptor consumer that renders capture steps, required fields, and pre-submission UX checks from the server descriptor.
   * **On Web (`Symphony.Phase6C.Web`)**: Blazor Server must use its `IProjectionSource<T>` and `DesignSystem` primitives to render **Arrangement-projected workflows and descriptor-driven forms** rather than static, single-programme screens.

---

#### What Is Currently Missing to Make This Real
Three specific gaps identified in the docs explain why the current scaffolding looks static compared to the target domain architecture:

1. **The `OPEN` D-04 / D-06 Anchor Coupling** ([TARGET_DOMAIN_ARCHITECTURE.md §11](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/TARGET_DOMAIN_ARCHITECTURE.md#L742-L763)): Currently `evidence_nodes.project_id` and `interpretation_packs.project_id` are both coupled via mandatory FKs to `public.projects`. Loosening both to a `RequirementSource` / Arrangement-scoped anchor is explicitly marked **`OPEN`** and is required before one Project can cleanly drive multiple independent Arrangement workflows.
2. **Missing Runtime Descriptor Authority**: [PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6/PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md#L42-L60) explicitly notes that no runtime methodology/form authority source or descriptor route exists yet in the repository.
3. **Web Descriptor Parity**: While descriptor-driven rendering is contracted for **Android**, `Symphony.Phase6C.Web` currently only scaffolds static domain folders and `RoleNavigationService` (which filters by flat `roleClaims` rather than `(Organization, Arrangement, ParticipationFunction, RuntimeRole)`). To be truly platform- and arrangement-agnostic, the web UI must consume the same server-compiled workflow/capture descriptors as mobile.

---

## Turn 5

### User
The rearchitecture project supersedes the PHASE5/6* implementations. The question then is, what is required or missing from the rearchitecture project's design to accomplish this dynamic descriptor driven model for the main web interface. Or does the architecture that has been designed have it all covered and implementing it will meet the stated goal of per-Enterprise, per-Project workflows that you outlined

### Assistant
**Implementing the `rearchitecture/` baseline as currently written will give you the *backend domain substrate* for per-Enterprise, per-Project workflows, but it will NOT automatically give you a dynamic, descriptor-driven web UI.**

The `rearchitecture/` design deliberately stops at **technology-neutral responsibility boundaries** (`WP3-D` / `L7-K`), leaving the concrete web descriptor mechanism unspecified.

---

#### 1. What `rearchitecture/` *Already* Covers (The Domain & Schema Prerequisites)
In [WP3-D_SCHEMA_AND_INTERFACE_SPECIFICATION_PACK.md](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/WP3-D_SCHEMA_AND_INTERFACE_SPECIFICATION_PACK.md#L53-L120), the rearchitecture **does** resolve the structural blockers from `TARGET_DOMAIN_ARCHITECTURE.md`:
* **Breaks the universal `Project` root (`D4-CON-001`, `D4-SCH-002`, `D4-IF-002`)**: Replaces `public.projects` as a universal root with typed Subject Context Bindings (keeping legacy project-root bindings via an additive bridge).
* **Arrangement & Participation Topology (`D4-SCH-001`)**: Models `Arrangement`, `Participation`, and `Participation Function` with as-of-time reconstructability.
* **Symphony-Owned Policy & Requirement Interpretation (`D4-SCH-007`, `D4-IF-006`, `D4-SCH-008`)**: Owns `RequirementSource`, `Interpretation`, applicability, and immutable normative succession without external PKS dependency.
* **Operator Projection & Vertical Extensions (`D4-SCH-019` / `D4-IF-011` and `D4-SCH-020` / `D4-IF-012`)**: Defines role-bounded queues, workspaces, workflow projections, and vertical/methodology payload boundaries.

So the **data and authority model** to support different workflows per Enterprise × Project × Arrangement is covered.

---

#### 2. What Is *Missing* in `rearchitecture/` to Achieve a Dynamic Descriptor-Driven Web UI

Because `WP3-D` explicitly states that its interface families are *"not an API route, transport protocol, queue, event payload schema, service boundary or implementation contract"* ([WP3-D_SCHEMA_AND_INTERFACE_SPECIFICATION_PACK.md](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/WP3-D_SCHEMA_AND_INTERFACE_SPECIFICATION_PACK.md#L78)), four things are still required to make the main web interface (`Symphony.Phase6C.Web`) dynamically descriptor-driven:

1. **A Web Descriptor Contract on `D4-IF-011` (`Operator Projection`)**
   * Mobile has [PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md](file:///C:/Workspace/GitHub/Symphony/docs/PHASE6/PHASE6C_DESCRIPTOR_DRIVEN_MOBILE_CAPTURE_CONTRACT.md#L76-L90), which defines `truth-bearing descriptor semantics` vs. `presentation-only metadata`.
   * **Web has no equivalent contract.** Without one, `implementation/` tasks (`D1_DERIVED_TASK_LOCAL_DESIGN`) default to static C# projection types and static Razor pages per domain area rather than descriptor-driven rendering.

2. **A Policy-to-Descriptor Compiler / Projector (`D4-SCH-007` + `D4-SCH-020` → `D4-IF-011`)**
   * `rearchitecture/` defines where `RequirementSource` (`D4-SCH-007`), vertical payloads (`D4-SCH-020`), and operator projections (`D4-SCH-019`) live, **but does not define the compilation/projection contract** that takes `(Organization, Project/Subject, Arrangement, ParticipationFunction, PolicyVersion)` and emits a versioned UI workflow descriptor (capture steps, required evidence types, field schemas, validation rules, and permitted authority actions).

3. **A Generic Descriptor-Renderer Layer in Blazor Server (`Symphony.Phase6C.Web`)**
   * `Symphony.Phase6C.Web` currently scaffolds domain-named component folders (`Components/Intake`, `Components/Vvb`, `Components/Regulator`, etc.) and `IProjectionSource<T>`.
   * To support arbitrary per-Enterprise / per-Project workflows without writing new Razor pages per client, Blazor Server needs a **generic Descriptor-Driven Workflow & Form Renderer** (analogous to the Jetpack Compose descriptor consumer planned for Android) that composes `DesignSystem` primitives from the server-emitted descriptor at runtime.

4. **Arrangement-Contextual Session & Navigation Binding**
   * Currently, [RoleNavigationService.cs](file:///C:/Workspace/GitHub/Symphony/src/Symphony.Phase6C.Web/Navigation/RoleNavigationService.cs#L9-L24) only filters navigation items by flat `RequiredRoleClaims`.
   * Per [TARGET_DOMAIN_ARCHITECTURE.md §7.7–7.8](file:///C:/Workspace/GitHub/Symphony/rearchitecture/models/TARGET_DOMAIN_ARCHITECTURE.md#L477-L520), the web shell must bind navigation and workspace projections to **`(Organization, Project/Subject, Arrangement, ParticipationFunction, RuntimeRole)`**, so the same enterprise user switching between two Arrangements on the same Project gets the corresponding Arrangement's workflow.

#### Bottom Line
`rearchitecture/` gives you the **domain foundation** (Arrangements, `ParticipationFunction`, `RequirementSource`, `PS-019`/`PS-020`), **not** the dynamic web UI engine. To meet your goal for the main web interface, you need to **extend the `PHASE6C` mobile descriptor pattern (`D4-IF-011` descriptor contract + Policy-to-Descriptor projector + generic Blazor descriptor renderer)** to `Symphony.Phase6C.Web`, scoped by `(Arrangement, ParticipationFunction, RuntimeRole)`.
