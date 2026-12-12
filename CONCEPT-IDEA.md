# CONCEPT-IDEA: teardown client AI devices - AMD Ryzen AI Halo first

> **Purpose:** capture what the client AI devices category should explain and why,
> before choosing how to build it.
> Based on the [project-startup-guide concept template](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/CONCEPT-IDEA.md).

| Field | Value |
| --- | --- |
| Status | Draft - awaiting human review |
| Concept version | v0.4 (revision 2) |
| Author | @yorkerhodes3, with Copilot drafting assistance |
| Reviewer | @yorkerhodes3 |
| Created | 2026-12-12 |
| Last updated | 2026-12-12 |
| Repository / codename | `teardown-3D` / `teardown` |
| Category | Client AI devices: separate from the rack examples for users; shares only the codebase |
| First device | [AMD Ryzen AI Halo](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo.html) |
| Backlog | [BACKLOG.md](BACKLOG.md), seeded with review tasks and later work |

**Revision 2:** client devices are now a separate user-facing category with their own
URL. A master hub, more devices, and a live model-usage view are on the backlog; the
live view is designed in section 4.4 but not in initial scope.

---

## 1. One-sentence pitch

Teardown's client AI devices help developers and technical learners take apart a
desk-sized local-AI computer, starting with AMD Ryzen AI Halo, so they understand what
is inside and, in a later iteration, can watch which parts do the work when a model runs.

## 2. The problem

Developers evaluating a compact local-AI computer must connect product-page
specifications with an unfamiliar physical system: processing, memory, storage,
cooling, power, and external connections. Tables and exterior photos do not
necessarily show which functions share a package or what is physically separate.

Even people already running local models rarely see where the work happens.
Monitoring tools report numbers, such as utilization or tokens per second, without
showing which part of the machine is busy or why memory matters so much.

Today a learner pieces this together from vendor pages, diagrams, teardown videos,
and terminal monitors. That takes research time and invites misleading comparisons
with data-center servers built from separate accelerator cards and memory modules.

**Evidence and limits:** the maintainer requested this category, and AMD's linked page
supplies the first device reference. These establish interest and a subject, not
validated user demand. No interviews, measured time savings, verified physical
teardown, or device telemetry are available yet.

## 3. Who it is for

| Audience | What they care about | How they'd find us |
| --- | --- | --- |
| Primary: developers choosing or using a desk-sized local-AI computer | What is inside, how processing and shared memory relate, and later what is active while their model runs | The dedicated client devices URL; later the master hub |
| Secondary: educators and technical presenters | Clear, inspectable explanations with honest source labels; later, a live demonstration of a model running | Shared links and project demonstrations |
| Decision-maker: project maintainer | A distinct category that adds no rack concepts to client pages, and no client concepts to rack pages | Concept and backlog review in PR #3 |

## 4. The idea

### 4.1 A separate category for users; a shared codebase underneath

Users see two unrelated categories: **data-center racks** (the Lenovo rack and its
illustrative Dell, HPE, and Supermicro presets) and **client AI devices** (Halo first).
The client experience has its own URL, title, and interaction panel. It does not show
rack concepts such as the rack dashboard, rack row, rack BOM presets, or rack risk
feeds, and it does not present itself as an iteration on the Lenovo demo. Until the
master hub exists, neither category's page links to the other.

The relationship is in code only. Client devices use the repository's shared runtime,
build, capture, and teardown conventions (`sims/kit/`, `sims/build.mjs`,
`sims/capture.mjs`, `SKILL.md`). They may adopt proven patterns from the rack code,
such as one inventory as the single source of truth and the external-signal ingestion
used for risk highlights. Whether to share, generalize, or copy that code is a
planning decision; rack behavior and published rack URLs must not change as a side effect.

### 4.2 Entry points

| Page | URL | Status |
| --- | --- | --- |
| Rack examples | `https://yorkerhodes3.github.io/teardown-3D/` and `/lenovo-live.html` | Live; unchanged |
| Client AI devices, including their interaction panel | Proposed: `https://yorkerhodes3.github.io/teardown-3D/client/`, with Halo as the first device | Proposed; not built |
| Master hub above both categories | One common URL; location decided in backlog item T-050 | Backlog |

The current Pages workflow publishes one site artifact containing the Lenovo page, and
each Pages deployment replaces the whole site. Adding the client URL therefore means
building all published pages together; a separate workflow that uploads only client
pages would remove the rack pages.

### 4.3 First device: AMD Ryzen AI Halo

The client page shows the assembled device, staged exploded views, selectable parts,
explanatory panels, and an idle tour that yields to interaction: teardown's standard
pattern, applied to a compact desktop.

Explain CPU, integrated GPU, NPU, and shared memory as related functions without
implying that each is a removable card or module. Show enclosure, board, storage,
cooling, power, and ports only to the level supported by references; label conceptual
placement or geometry as illustrative. An explanatory separation is not a physical
disassembly instruction. Rack geometry, rack inventory format, and rack UI are not
assumed to fit this device.

**Source boundary, checked 2026-12-12:** direct retrieval of AMD's site failed in the
drafting environment. Search-indexed excerpts of the linked official page describe a
local-AI developer platform with integrated processing and unified memory, and indicate
more than one processor and memory configuration. An
[official Ryzen AI Max+ 395 configuration page](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html)
is a candidate reference, not a selected configuration. Reopen AMD's pages before
approving exact specifications; choose one configuration and do not merge variants.
No exact dimensions, component counts, internal layout, benchmark, price, or
availability claim is adopted here. Product specifications do not establish internal geometry.

### 4.4 Next iteration: live model-usage view (designed now, built later)

**Why.** Teardown's premise is that the machine runs in the middle and a button opens
the part doing the work. A computer has few visible moving parts; running a model is
how it runs. This iteration extends the teardown from anatomy (what is inside) to
operation (what is working now): the same device model, with parts lighting up as a
model is used. It is described here so the first device is prepared for it, and is
built later in gated stages (backlog T-060 to T-068) after the static teardown proves useful.

**What lights up: a role-based flow model.** It applies to every client device, mapped
to that device's parts.

| Phase | What happens | Parts expected to be active | Flow shown |
| --- | --- | --- | --- |
| Model load | Model weights are read from storage into memory | Storage, memory, CPU | Storage to memory |
| Ready | Model is resident; little compute | Memory shown as occupied, not active | None |
| Request in | A prompt arrives from a local app or the network | Network or port, CPU | Port to CPU |
| Prompt processing | The whole prompt is processed; mostly compute-heavy | GPU and/or NPU, memory | Memory to compute |
| Token generation | One token per step; each step reads model weights from memory, so speed is often limited by memory bandwidth | Memory, GPU and/or NPU, CPU | Memory and compute, pulsing per token |
| Response out | Text is streamed back | CPU, network or display | CPU to port |

This table is a hypothesis to verify with measurements on each device. The inference
runtime and its settings decide which accelerator does the work, so the view must never
assume NPU or GPU activity. It shows what is measured, or what the runtime declares.

**Three signal sources, always labeled.**

1. **Illustrative walkthrough:** scripted phases with representative timing, labeled
   "Illustrative - not measured". It is deterministic, so it fits teardown's pure
   `render(t)` tour and film capture, and it is the cheapest test of learning value.
2. **Recorded trace replay:** a captured, content-free telemetry trace from a real
   device, replayed deterministically and labeled with device, runtime, model, and
   capture date. It can be filmed.
3. **Live:** a small read-only adapter on the model host streams normalized samples to
   the page, labeled "Live" with its sample rate. Live data never feeds the recorded film.

**Visual rules.**

- Activity uses the page accent and its intensity, never red. Red stays reserved for
  risk, as in `SKILL.md`.
- Each part has an explicit state: active (scaled to the measured value), idle,
  occupied (memory capacity), unavailable (no metric on this device or runtime), or
  stale (no fresh data). Unavailable must never look idle.
- Measured values, derived values (such as a phase inferred from token counters), and
  illustrations look different. Flow speed encodes a rate only when that rate is measured.
- On integrated designs, CPU, GPU, and NPU share a package, so activity appears on a
  labeled role map over the package, not an invented die floorplan.
- Readouts are text as well as color, and motion can be reduced.

**Constraints the design must respect.**

- **Privacy:** aggregate counters only. No prompts, outputs, file names, process
  arguments, or user identifiers, and nothing leaves the host by default.
- **Security:** the adapter is read-only, cannot control the model, binds to loopback
  by default, and is reached remotely only through an explicit tunnel.
- **Browser delivery:** a public HTTPS page reading a local adapter faces browser
  local-network permission and CORS rules, such as
  [Chrome Local Network Access](https://developer.chrome.com/docs/modern-web-guidance/guides/security/local-network-access).
  Serving the page from the adapter, or loading a trace file, may be simpler. Decide in the plan.
- **Observer effect:** rendering 3D on the same integrated GPU that runs the model
  competes for GPU time and memory bandwidth, distorting both. Prefer viewing from a
  second device or a low-power tier, and say so on the page.
- **Portability:** each device declares the signals it supports. Halo, Mac Studio, and
  GB10-class systems expose different counters and require different permissions.
- **Failure:** without an adapter, fall back to the labeled illustration. Old data shows
  as stale. A mismatched device or format is rejected with a message rather than
  lighting the wrong parts.

**Prepared now, without building it:** the Halo inventory names parts by role (CPU,
GPU, NPU, memory, storage, network, power and cooling) and keeps the connections between
them, so flows can be drawn later. Nothing else from this iteration is in v0.4 scope.

### A day in the life (happy path)

1. A developer opens the client devices URL and sees the assembled Halo with its
   selected configuration and source disclaimer. No rack controls appear.
2. They advance the teardown, select processing, memory, storage, cooling, or
   connections, and read what each does and which details are source-supported.
3. They return to the assembled view or let the tour resume, able to explain shared
   memory and the role of each processing block.
4. In the later iteration, they start a model on their own device, open the page on a
   second screen, and watch memory and compute light up through prompt processing and
   token generation, with tokens per second beside them.

If internal references remain unavailable, the experience says so and uses a clearly
labeled conceptual cutaway rather than inventing a service-ready teardown.

## 5. What success looks like

These are proposed targets for human approval, not results already achieved.

| Signal | How we measure it | Target | By when |
| --- | --- | --- | --- |
| Learning value | Ask three target users to explain CPU, GPU, and NPU roles and shared memory after exploring | At least two explain both correctly without prompting | First prototype review |
| Useful navigation | Observe the same users opening the device, inspecting storage, and restoring the assembled view | All three finish without facilitator help within three minutes each | First prototype review |
| Evidence honesty | Audit displayed factual claims and illustrated internals | Every claim has a source or an explicit illustrative or unknown label; no unsupported removability claims | Before publishing the Halo page |
| Category separation | Check the client URL and both rack URLs; run the existing rack tests | Client page shows no rack controls; rack pages and URLs unchanged; existing tests pass | Before merging implementation |
| Live-view concept test | Show the illustrative walkthrough (T-061) to three target users | At least two explain why memory is active on every generated token and recognize the walkthrough as not measured | Before building trace replay or live mode |

## 6. Explicitly out of scope (for now)

- Not building hardware, purchasing a device, or physically disassembling one.
- Not producing vendor CAD, a repair manual, a certified BOM, or safe removal steps.
- Not running models, collecting benchmarks, or estimating token rates in the initial
  Halo scope. The live model-usage view is a later, gated backlog iteration, and even
  then it shows activity, not benchmark results.
- Not simulating electrical behavior, airflow, thermals, or power draw; animation
  must not masquerade as measurement.
- Not adding the master hub, cross-category links, additional devices, or device
  comparisons initially (backlog T-050 to T-055).
- Not adding rack features to client pages, nor changing rack pages, presets, or URLs.
- Not writing the specification, plan, or implementation in this concept iteration.
  `BACKLOG.md` holds only review tasks and parked later work.

## 7. Constraints and realities

- **Time:** this handoff stops at concept review. The maintainer will set an
  implementation timebox; no delivery date is promised.
- **Money:** no hardware purchase, paid assets, or paid services are authorized.
  Recorded traces and live mode need access to a real device, a dependency to resolve later.
- **Skills:** the repository already demonstrates procedural geometry, inspection, and
  tours. Compact-device geometry, source research, and per-platform telemetry are new work.
- **Accuracy and rights:** prefer manufacturer documentation and permitted reference
  material. Do not copy proprietary CAD or assume permission to redistribute product
  imagery. Keep trademark and non-affiliation disclaimers.
- **Privacy and access:** the teardown page needs no accounts, telemetry, or user data.
  The later live view reads content-free local counters only. Keyboard and small-screen
  use matter; detailed accessibility criteria belong in the specification.
- **Maintenance:** record each device's configuration, sources, and check dates before
  implementation. Keep each published page small enough for link previews, per `SKILL.md`.

## 8. Alternatives considered

| Option | Why not (yet) |
| --- | --- |
| AMD product page alone | Authoritative starting reference, but no interactive learning journey |
| A static annotated diagram | Cheaper fallback if interaction does not improve understanding; test before committing |
| Add Halo to the rack dashboard as a preset or rebrand | Mixes categories for users and misrepresents a compact integrated device as a rack server |
| Start a separate repository | Duplicates the shared codebase; separate URLs already separate the categories |
| Existing monitors or dashboards for the live view | Show numbers, not where in the machine the work happens; useful as telemetry sources |
| An exact physical digital twin | Internal references, permissions, and validation are not established |

## 9. Open questions

- [ ] Which exact Halo configuration is the first subject? Recheck AMD's pages and choose one.
- [ ] Are sufficient permitted internal references available? If not, is a labeled
  conceptual cutaway acceptable, or should the page stay exterior-only?
- [ ] Which parts are actually separate or serviceable, and what evidence supports their
  position, count, dimensions, and removal relationships?
- [ ] Is the main learning goal hardware anatomy, shared-memory AI architecture, or both?
- [ ] Does a static diagram teach the same lesson just as well?
- [ ] What implementation timebox, browser and device baseline, and accessibility
  criteria can the maintainer support?
- [ ] Is `/client/` the right URL and category name, and should each device have its own
  page or share one page with a device selector?
- [ ] Where does the master hub live, and how are existing rack links preserved? (T-050)
- [ ] Which runtime and device should the first recorded trace use, and is hardware
  access available? (T-063)
- [ ] Can NPU and GPU activity actually be observed on the chosen runtime at a useful rate?

## 10. Assumptions

- **High risk:** enough lawful reference material exists to explain the internals
  honestly. If false, reduce fidelity or stop at exterior and architecture explanation.
- **High risk:** users learn more from interaction than from a static diagram. If the
  first user review finds no benefit, prefer the simpler artifact.
- **High risk (live iteration):** per-part activity can be measured or credibly derived
  at a useful rate without invasive tooling. If false, keep recorded traces or illustration only.
- **Medium risk:** viewers can tell measured, derived, and illustrative states apart.
  Test this in T-061 before building further.
- **Medium risk:** the shared runtime and conventions fit a compact desktop; rack
  geometry, inventory format, and UI are not assumed reusable.
- **Low risk:** a separate URL is enough navigation until the master hub exists.
- **Low risk:** the maintainer wants this in the same repository under the teardown
  identity; this is explicit in the request.

---

## Reviewer sign-off

Do not proceed to `SPECIFICATION.md` until a human completes this gate using the
[startup guide review checklist](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/REVIEW-CHECKLIST.md).

- [ ] The problem is real and clearly stated, independent of the solution
- [ ] The audience is specific
- [ ] Success criteria are measurable
- [ ] Out-of-scope list meaningfully limits the initial v0.4 work
- [ ] Risky assumptions are identified
- [ ] Open questions and source limitations are captured, not hidden
- [ ] Category separation and backlog placement match the maintainer's intent

**Verdict:** Pending human review.

**Reviewer notes:** No human approval has been recorded.

**Desktop handoff:** start at the top of `Now` in [BACKLOG.md](BACKLOG.md). After
approval, continue the guide's `CONCEPT-IDEA -> SPECIFICATION -> PLAN -> BACKLOG`
workflow, with human review at each stage before building.
