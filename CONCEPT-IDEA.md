# CONCEPT-IDEA: teardown - AMD Ryzen AI Halo example

> **Purpose:** capture what this next teardown example should explain and why,
> before choosing how to build it.
> Based on the [project-startup-guide concept template](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/CONCEPT-IDEA.md).

| Field | Value |
| --- | --- |
| Status | Draft - awaiting human review |
| Concept version | v0.4 |
| Author | @yorkerhodes3, with Copilot drafting assistance |
| Reviewer | @yorkerhodes3 |
| Created | 2026-12-12 |
| Last updated | 2026-12-12 |
| Repository / codename | `teardown-3D` / `teardown`; another example, not a new project |
| Starting example | [Lenovo AI rack](README.md#featured-lenovo-ai-rack-teardown) |
| Product reference | [AMD Ryzen AI Halo](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo.html) |

## 1. One-sentence pitch

The next teardown example helps developers and technical learners explore an AMD
Ryzen AI Halo desktop inside and out so they can understand its parts and how
they work together for local AI.

## 2. The problem

Developers evaluating a compact local-AI computer must connect product-page
specifications with an unfamiliar physical system: processing, memory, storage,
cooling, power, and external connections. Tables and exterior photos do not
necessarily show which functions share a package or what is physically separate.

Today a learner can piece together vendor pages, diagrams, and teardown videos.
That takes research time and can encourage misleading comparisons with rack
servers that use separate accelerator cards and replaceable memory modules.

**Evidence and limits:** this iteration was requested after the existing Lenovo
example, and AMD's linked page supplies the device reference. These establish
interest and a subject, not validated user demand. No interviews, measured time
savings, or verified physical teardown are available yet.

## 3. Who it is for

| Audience | What they care about | How they'd find us |
| --- | --- | --- |
| Primary: developers learning about a Halo-class local-AI desktop | Understand processing, shared memory, and connections without opening hardware | Repository README and a shared example link |
| Secondary: educators and technical presenters | A clear, inspectable explanation with honest source labels | Existing Lenovo demo and project demonstrations |
| Decision-maker: project maintainer | A useful next example without disrupting the Lenovo experience | Concept review PR in this repository |

## 4. The idea

Add a distinct AMD Ryzen AI Halo example alongside the Lenovo rack under the
existing teardown name. Carry forward the Lenovo experience: a recognizable
assembled machine, staged exploded views, selectable parts, explanatory panels,
and an idle tour that yields to user interaction.

The subject is a compact developer desktop, not a rack or a badge swap. Explain
CPU, integrated GPU, NPU, and shared memory as related functions without implying
that each is a removable card or module. Show enclosure, board, storage, cooling,
power, and ports only to the level supported by references; label any conceptual
placement or geometry as illustrative. An explanatory separation is not a
physical disassembly instruction.

Reuse the idea of one consistent component inventory feeding labels and views.
Do not assume the current rack-specific BOM format can represent this device
unchanged. Keep the existing Lenovo example and its published default intact.
Risk overlays, rack-row controls, and editable vendor presets are not prerequisites.

**Source boundary, checked 2026-12-12:** direct retrieval of AMD's site failed in
this session. Search-indexed excerpts of the linked official page describe a
local-AI developer platform with integrated processing and unified memory; an
[official Ryzen AI Max+ 395 configuration page](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html)
is a candidate reference, not a selected configuration. Reopen AMD's pages on
desktop before approving exact specifications or selecting a model. No exact
dimensions, component counts, internal layout, benchmark, price, or availability
claim is adopted here. Product specifications do not establish internal geometry.

**A day in the life (happy path):**

1. A developer opens the Halo example and sees the assembled desktop with its
   selected configuration and source/illustration disclaimer.
2. They advance the teardown, select processing, memory, storage, cooling, or
   connections, and read what each does and which details are source-supported.
3. They return to the assembled view or let the tour resume, able to explain
   shared memory and why this machine differs from the Lenovo rack.

If internal references remain unavailable, the experience must say so and use a
clearly labeled conceptual cutaway, rather than inventing a service-ready teardown.

## 5. What success looks like

These are proposed targets for human approval, not results already achieved.

| Signal | How we measure it | Target | By when |
| --- | --- | --- | --- |
| Learning value | Ask three target users to explain CPU/GPU/NPU roles and shared memory after exploring | At least two explain both correctly without prompting | First prototype review |
| Useful navigation | Observe the same users opening the device, inspecting storage, and restoring the assembled view | All three finish without facilitator intervention in three minutes each | First prototype review |
| Evidence honesty | Audit displayed factual claims and illustrated internals | Every claim has a source or an explicit illustrative/unknown label; no unsupported removability claims | Before publishing the Halo example |
| Existing example preserved | Review the Lenovo demo alongside the new example | Existing Lenovo entry point, teardown, dashboard, and tour remain usable | Before merging implementation |

## 6. Explicitly out of scope (for now)

- Not building hardware, purchasing a device, or physically disassembling one.
- Not producing vendor CAD, a repair manual, a certified BOM, or safe removal steps.
- Not running AI models, collecting benchmarks, estimating token rates, or claiming
  that advertised model sizes establish practical workload performance.
- Not simulating electrical behavior, airflow, thermals, or measured power draw;
  animation must not masquerade as those measurements.
- Not adding a multi-device comparison tool, rack deployment, risk feeds,
  configuration editor, or film/video deliverable to the initial Halo scope.
- Not replacing Lenovo, redesigning shared infrastructure, or writing the
  specification, plan, backlog, or implementation in this concept-only iteration.

## 7. Constraints and realities

- **Time:** this handoff stops at concept review. The maintainer will set an
  implementation timebox during desktop follow-up; no delivery date is promised.
- **Money:** no hardware purchase, paid assets, or paid services are authorized.
- **Skills:** the repository already demonstrates procedural geometry, inspection,
  and tours. Accurate compact-device geometry and source research remain new work.
- **Accuracy and rights:** prefer AMD documentation and permitted reference
  material. Do not copy proprietary CAD or assume permission to redistribute
  product imagery. Retain trademark and non-affiliation disclaimers.
- **Privacy and access:** intend a self-contained browser explainer without
  accounts, telemetry, or proprietary user data. Keyboard and small-screen use
  matter; detailed accessibility expectations belong in the specification.
- **Maintenance:** record the exact chosen configuration, source URLs, and check
  dates before implementation; do not silently mix specifications across variants.

## 8. Alternatives considered

| Option | Why not (yet) |
| --- | --- |
| AMD product page alone | Authoritative starting reference, but does not provide the proposed interactive learning journey |
| A static annotated diagram | Cheaper fallback if interaction does not improve understanding; validate before committing to a full example |
| Rename the Lenovo preset | Misrepresents a compact integrated platform as a rack-mounted PCIe server |
| Start a separate repository | Splits an example from the requested teardown home and existing patterns |
| An exact physical digital twin | Internal references, permissions, and validation are not established |

## 9. Open questions

- [ ] Which exact Halo configuration should be the first subject? Recheck the
  linked AMD page and choose one; do not merge variants into a fictional device.
- [ ] Are sufficient permitted internal references available? If not, is an
  explicitly conceptual cutaway acceptable, or should the example stay exterior-only?
- [ ] Which parts are actually separate or serviceable, and what evidence supports
  their position, count, dimensions, and removal relationships?
- [ ] Is the main learning goal hardware anatomy, shared-memory AI architecture,
  or both? Which explanations do the first three reviewers need most?
- [ ] Does the static-diagram alternative teach the same lesson just as well?
- [ ] What implementation timebox, browser/device baseline, and accessibility
  criteria can the maintainer support?
- [ ] Where should the eventual Halo entry point appear without replacing the
  Lenovo Pages default, and how should its inventory differ from the rack BOM?

## 10. Assumptions

- **High risk:** enough lawful reference material exists to explain the internals
  honestly. If false, reduce fidelity or stop at exterior/architecture explanation.
- **High risk:** users learn more from interaction than a static diagram. If the
  first user review finds no benefit, prefer the simpler artifact.
- **Medium risk:** the existing teardown interaction patterns transfer to a compact
  desktop; the rack geometry and rack inventory schema are not assumed reusable.
- **Low risk:** the maintainer wants the same repository and teardown identity;
  this is explicit in the request.

## Reviewer sign-off

Do not proceed to `SPECIFICATION.md` until a human completes this gate using the
[startup guide review checklist](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/REVIEW-CHECKLIST.md).

- [ ] The problem is real and clearly stated, independent of the solution
- [ ] The audience is specific
- [ ] Success criteria are measurable
- [ ] Out-of-scope list meaningfully limits the initial v0.4 example
- [ ] Risky assumptions are identified
- [ ] Open questions and source limitations are captured, not hidden

**Verdict:** Pending human review.

**Reviewer notes:** No human approval has been recorded.

**Desktop handoff:** review this concept PR, reopen the AMD reference, resolve the
configuration and fidelity questions, and record a verdict here. After approval,
continue the guide's `CONCEPT-IDEA -> SPECIFICATION -> PLAN -> BACKLOG` workflow,
with human review at each stage before building. Those later documents are
intentionally not created yet.
