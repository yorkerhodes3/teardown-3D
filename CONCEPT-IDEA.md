# CONCEPT-IDEA: teardown client AI devices - AMD Ryzen AI Halo first

> **Purpose:** capture what the client AI devices category should explain and why,
> before choosing how to build it.
> Based on the [project-startup-guide concept template](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/CONCEPT-IDEA.md).

| Field | Value |
| --- | --- |
| Status | Approved 2026-12-12 by @yorkerhodes3; next stage: `SPECIFICATION.md` |
| Concept version | v0.4 (revision 4: sign-off recorded) |
| Author | @yorkerhodes3, with Copilot drafting assistance |
| Reviewer | @yorkerhodes3 |
| Created | 2026-12-12 |
| Last updated | 2026-12-12 |
| Repository / codename | `teardown-3D` / `teardown` |
| Category | Client AI devices: separate from the rack examples for users; shares only the codebase |
| First device | [AMD Ryzen AI Halo](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo.html) with [Ryzen AI Max+ PRO 495 and 192 GB](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-pro-495.html) |
| Backlog | [BACKLOG.md](BACKLOG.md), seeded with review tasks and later work |

**Revision 2:** client devices are now a separate user-facing category with their own
URL. A master hub and more devices are on the backlog.

**Revision 3:** the model-work flow feature (section 4.4, on the backlog) starts as a
simulated mockup: the physical signal is codified and simulated, not read from a user's
device. Recorded and live signals plug into the same signal contract later.

**Revision 4:** human sign-off recorded with six decisions; see
[Reviewer sign-off](#reviewer-sign-off). AMD sources were verified directly.

---

## 1. One-sentence pitch

Teardown's client AI devices help developers and technical learners take apart a
desk-sized local-AI computer, starting with AMD Ryzen AI Halo, so they understand what
is inside and, in a later iteration, can see how model work flows through its parts.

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
| Primary: developers choosing or using a desk-sized local-AI computer | What is inside, how processing and shared memory relate, and later how model work flows through the parts | The dedicated client devices URL; later the master hub |
| Secondary: educators and technical presenters | Clear, inspectable explanations with honest source labels; later, a repeatable simulated walkthrough of a model running | Shared links and project demonstrations |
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
| Client AI devices, including their interaction panel | `https://yorkerhodes3.github.io/teardown-3D/client/`, with Halo as the only device for now | Decided at sign-off; not built |
| Master hub above both categories | One common URL; location decided in backlog item T-050 | Backlog |

When a second device is added, decide whether each device gets its own path under
`/client/` or `/client/` gains a device selector.

The current Pages workflow publishes one site artifact containing the Lenovo page, and
each Pages deployment replaces the whole site. Adding the client URL therefore means
building all published pages together; a separate workflow that uploads only client
pages would remove the rack pages.

### 4.3 First device: AMD Ryzen AI Halo

The client page shows the assembled device, staged exploded views, selectable parts,
explanatory panels, and an idle tour that yields to interaction: teardown's standard
pattern, applied to a compact desktop.

**Learning goal (decided at sign-off):** hardware anatomy first, with shared-memory AI
architecture explained in the part panels.

Explain CPU, integrated GPU, NPU, and shared memory as related functions without
implying that each is a removable card or module. Show enclosure, board, storage,
cooling, power, and ports only to the level supported by references; label conceptual
placement or geometry as illustrative. An explanatory separation is not a physical
disassembly instruction. Rack geometry, rack inventory format, and rack UI are not
assumed to fit this device.

**Selected configuration (decided at sign-off):** Halo with the Ryzen AI Max+ PRO 495.
Verified directly on [AMD's configuration page](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-pro-495.html)
on 2026-12-12:

| Item | AMD specification |
| --- | --- |
| CPU | 16 cores, 32 threads, Zen 5 |
| GPU | Radeon 8065S integrated graphics, 40 CUs, RDNA 3.5 |
| NPU | XDNA 2 |
| Memory | 192 GB LPDDR5x, 8533 MT/s, 273 GB/s |
| Storage | 2 TB M.2 SSD (self-encrypting) |
| Ports and wireless | 3x USB-C, 1x USB-C power input, 1x 10 Gb Ethernet, 1x HDMI 2.1b, Wi-Fi 7, Bluetooth 5.4 |
| Power and size | 120 W TDP; 150 x 150 x 45.4 mm; under 1.2 kg; CR2032 coin cell |
| Software | Linux or Windows 11 |

AMD's [Halo overview](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo.html)
also lists a Max+ 395 configuration with 128 GB. Do not merge the two variants.

**Internal reference (decided at sign-off):** model sourced internals from AMD's
specifications plus TechPowerUp's
[teardown of the Max+ 395 Halo](https://www.techpowerup.com/review/amd-ryzen-ai-max-395-strix-halo-mini-pc/3.html)
(published 2026-10-19). It documents magnetic feet and four screws over a metal cover;
an M.2 NVMe SSD behind the cover; a board assembly with connectors below and a two-fan
cooling assembly above; and a processor package with a large central die (graphics, NPU,
memory controller) beside two CPU dies, surrounded by eight memory chips. AMD lists the
same chassis, ports, and TDP for both configurations, but the PRO 495's internals are
unverified. Label carried-over details as "from the Max+ 395 teardown", especially memory
chip count and density, since 192 GB differs from 128 GB. Build our own geometry from these
references; do not copy their photos or text.

TechPowerUp's reviewer reports that steps beyond SSD access involve glue and hidden screws
and leave visible signs. The page must not present those steps as user guidance.

### 4.4 Next iteration: model-work flow mockup (simulated first, live later)

**Why.** Teardown's premise is that the machine runs in the middle and a button opens
the part doing the work. A computer has few visible moving parts; running a model is
how it runs. This iteration extends the teardown from anatomy (what is inside) to
operation (how model work flows through it).

**First iteration: a simulation, not a live dashboard.** It explains and shows how
model work flows through a device. It is not attached to a physical signal and does not
monitor the user's machine. Instead, the physical signal is codified and simulated, so a
recorded or live signal can later replace the simulation without redesigning the view.
The mockup is built after the static teardown proves useful (backlog T-060 to T-066);
recorded and live sources follow on the same framework (T-070 to T-074).

**How it is built: codify, simulate, show, then swap.**

1. **Codify the signal.** A versioned, device-agnostic signal contract describes samples
   over time: the current phase, activity for each part role (CPU, GPU, NPU, memory,
   storage, network, power and cooling), flows between roles, rates such as tokens per
   second, and the provenance of every value (simulated, measured, derived, or
   unavailable). Samples are validated, as rack BOM imports are today.
2. **Simulate it.** A deterministic simulator emits contract-conforming samples from a
   device profile and a scenario. The profile comes from the device inventory: parts by
   role, plus published parameters such as memory capacity and bandwidth, or labeled
   assumptions. The scenario sets model size, prompt and response length, and which
   accelerator the runtime uses. A first-order model is enough to teach the idea: prompt
   processing is mostly compute-bound, while each generated token reads roughly the
   active model weights from memory, so memory bandwidth bounds generation speed. Samples
   are computed once at load, keeping `render(t)` pure and the tour and film reproducible.
3. **Show it.** The view reads samples only through a source interface and never imports
   the simulator. Everything simulated is labeled "Simulated - not your device, not a
   benchmark".
4. **Swap sources later.** A recorded trace or a live adapter becomes another source that
   emits the same contract; the view and parts mapping stay unchanged. The first
   iteration proves this seam by driving the view from a hand-written fixture file.

**What the simulation shows: the codified flow model.** It applies to every client
device, mapped to that device's parts.

| Phase | What happens | Parts expected to be active | Flow shown |
| --- | --- | --- | --- |
| Model load | Model weights are read from storage into memory | Storage, memory, CPU | Storage to memory |
| Ready | Model is resident; little compute | Memory shown as occupied, not active | None |
| Request in | A prompt arrives from a local app or the network | Network or port, CPU | Port to CPU |
| Prompt processing | The whole prompt is processed; mostly compute-heavy | GPU and/or NPU, memory | Memory to compute |
| Token generation | One token per step; each step reads model weights from memory, so speed is often limited by memory bandwidth | Memory, GPU and/or NPU, CPU | Memory and compute, pulsing per token |
| Response out | Text is streamed back | CPU, network or display | CPU to port |

The simulator implements this table as a hypothesis. When recorded or live sources
arrive, compare them with it and correct the model. The runtime and its settings decide
which accelerator does the work, so each scenario states that choice explicitly, and the
view never shows NPU or GPU activity that its source did not report.

**Visual rules.**

- Activity uses the page accent and its intensity, never red. Red stays reserved for
  risk, as in `SKILL.md`.
- Each part has an explicit state: active (scaled to the value), idle, occupied (memory
  capacity), unavailable (no value from this source), or stale (no fresh data, live
  sources only). Unavailable must never look idle.
- The source is always visible: simulated, recorded, or live. Measured and derived values
  look different, and flow speed encodes a rate only when the source provides one.
- On integrated designs, CPU, GPU, and NPU share a package, so activity appears on a
  labeled role map over the package, not an invented die floorplan. A published die-level
  arrangement, such as the Max+ 395 teardown's central die and two CPU dies, may be used
  with its source label.
- Readouts are text as well as color, and motion can be reduced.

**Constraints for later recorded and live sources.** The simulation uses no user or
device data; these apply when physical signals are added.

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
- **Portability:** each device profile declares the roles and signals it supports. Halo,
  Mac Studio, and GB10-class systems expose different counters and permissions.
- **Failure:** if a physical source is absent or fails, fall back to the labeled
  simulation. Old data shows as stale. A mismatched device or format is rejected with a
  message rather than lighting the wrong parts.

**Prepared now, without building it:** the Halo inventory names parts by role (CPU,
GPU, NPU, memory, storage, network, power and cooling) and keeps the connections between
them, so the same inventory can later feed both the teardown and the simulator's device
profile. Nothing else from this iteration is in v0.4 scope.

### A day in the life (happy path)

1. A developer opens the client devices URL and sees the assembled Halo with its
   selected configuration and source disclaimer. No rack controls appear.
2. They advance the teardown, select processing, memory, storage, cooling, or
   connections, and read what each does and which details are source-supported.
3. They return to the assembled view or let the tour resume, able to explain shared
   memory and the role of each processing block.
4. In the later mockup iteration, they choose a scenario and watch a simulated request
   flow through the Halo: storage to memory as the model loads, compute during prompt
   processing, and memory and compute pulsing with each generated token. The page labels
   it a simulation, not their device. Live signals come later, on the same framework.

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
| Model-work mockup test | Show the simulated flow (T-065) to three target users | At least two explain why memory is active on every generated token and recognize it as a simulation, not their device | Before adding recorded or live sources |
| Live-ready signal seam | Drive the view from a hand-written fixture file through the source interface (T-064) | The fixture renders with no view code changes, and invalid samples are rejected with a message | Before closing the mockup iteration |

## 6. Explicitly out of scope (for now)

- Not building hardware, purchasing a device, or physically disassembling one.
- Not producing vendor CAD, a repair manual, a certified BOM, or safe removal steps.
- Not running models, collecting benchmarks, or estimating token rates in the initial
  Halo scope. The model-work flow mockup is a later backlog iteration; it simulates a
  codified signal, labels it as a simulation, and presents no benchmark results.
- Not reading signals from a user's physical device in the mockup. Recorded and live
  sources come after it, on the same signal contract (T-070 to T-074).
- Not modeling electrical behavior, airflow, thermals, or power draw as physics. Any
  power or cooling activity in the mockup is a labeled first-order signal, and
  animation must not masquerade as measurement.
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
  tours. Compact-device geometry, source research, signal simulation, and later
  per-platform telemetry are new work.
- **Accuracy and rights:** prefer manufacturer documentation and permitted reference
  material. Do not copy proprietary CAD or assume permission to redistribute product
  imagery. Keep trademark and non-affiliation disclaimers.
- **Privacy and access:** the teardown page needs no accounts, telemetry, or user data.
  The simulated mockup uses no user or device data; later live sources read
  content-free local counters only. Keyboard and small-screen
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
| Build a live dashboard of the user's device first | Needs hardware access and ties the design to one platform's telemetry; a codified, simulated signal teaches first and keeps sources swappable |
| Existing monitors or dashboards | Show numbers, not where in the machine the work happens; candidate sources for later live signals |
| An exact physical digital twin | Internal references, permissions, and validation are not established |

## 9. Open questions

Checked items were decided at sign-off on 2026-12-12. The rest are deferred to the
specification, plan, or backlog item named.

- [x] Which exact Halo configuration is the first subject? **Max+ PRO 495 with 192 GB**
  (T-002).
- [x] Are sufficient permitted internal references available? **Yes: AMD specifications
  plus the Max+ 395 teardown, with details unconfirmed for the PRO 495 labeled** (T-003).
- [ ] Which parts are actually separate or serviceable, and what evidence supports their
  position, count, dimensions, and removal relationships? Deferred to the specification
  (T-005, T-010); the teardown already documents SSD access.
- [x] Is the main learning goal hardware anatomy, shared-memory AI architecture, or both?
  **Both: anatomy first, with architecture explained in the part panels.**
- [ ] Does a static diagram teach the same lesson just as well? Deferred: tested at the
  first prototype review (section 5).
- [ ] What implementation timebox, browser and device baseline, and accessibility
  criteria can the maintainer support? Deferred to the specification and plan (T-010, T-011).
- [x] Is `/client/` the right URL and category name, and should each device have its own
  page or share one page with a device selector? **`/client/`, named "Client AI devices",
  with Halo only; decide paths or a selector when a second device is added** (T-004).
- [ ] Where does the master hub live, and how are existing rack links preserved? Deferred (T-050).
- [ ] Which scenario parameters should the simulator expose first, and should the mockup
  show absolute simulated rates or only relative activity? Deferred (T-060).
- [ ] Which runtime and device should the first recorded trace use, and is hardware
  access available? Deferred (T-070).
- [ ] Can NPU and GPU activity actually be observed on the chosen runtime at a useful
  rate when live sources are added? Deferred (T-070 to T-074).

## 10. Assumptions

- **Medium risk (updated at sign-off):** the PRO 495 shares the Max+ 395 teardown's
  internal layout; AMD lists the same chassis, ports, and TDP. If not, unconfirmed parts
  stay labeled as carried over or conceptual (T-005).
- **High risk:** users learn more from interaction than from a static diagram. If the
  first user review finds no benefit, prefer the simpler artifact.
- **Medium risk (mockup):** a first-order simulation teaches the right intuition without
  misleading. If users read simulated numbers as device performance, show relative
  activity instead of absolute rates. Test this in T-065 before building further.
- **Medium risk (mockup):** a signal contract designed before any physical data will fit
  real telemetry. Check it against the documented outputs of candidate telemetry sources
  before freezing v1, and allow unavailable values from the start.
- **High risk (later live sources):** per-part activity can be measured or credibly
  derived at a useful rate without invasive tooling. If false, keep the simulation and
  recorded traces only.
- **Medium risk:** viewers can tell simulated, measured, and derived values apart.
  Test this in T-065.
- **Medium risk:** the shared runtime and conventions fit a compact desktop; rack
  geometry, inventory format, and UI are not assumed reusable.
- **Low risk:** a separate URL is enough navigation until the master hub exists.
- **Low risk:** the maintainer wants this in the same repository under the teardown
  identity; this is explicit in the request.

---

## Reviewer sign-off

Do not proceed to `SPECIFICATION.md` until a human completes this gate using the
[startup guide review checklist](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/REVIEW-CHECKLIST.md).

- [x] The problem is real and clearly stated, independent of the solution
- [x] The audience is specific
- [x] Success criteria are measurable
- [x] Out-of-scope list meaningfully limits the initial v0.4 work
- [x] Risky assumptions are identified
- [x] Open questions and source limitations are captured, not hidden
- [x] Category separation and backlog placement match the maintainer's intent

**Verdict:** `Approved`

**Reviewer:** @yorkerhodes3 | **Date:** 2026-12-12 | **Document:** `CONCEPT-IDEA.md` v0.4 |
**Recorded in:** [PR #3](https://github.com/yorkerhodes3/teardown-3D/pull/3)

**Reviewer notes:** the reviewer made these decisions in a guided session; Copilot
recorded them at the reviewer's direction.

| # | Decision | Outcome |
| --- | --- | --- |
| D1 | First Halo configuration (T-002) | Ryzen AI Max+ PRO 495 with 192 GB |
| D2 | Modeling fidelity (T-003) | Sourced internals from AMD specifications and the Max+ 395 teardown; label details not confirmed for the PRO 495 |
| D3 | Client URL and name (T-004, Q-01) | `/client/`, "Client AI devices", Halo only for now; paths or selector decided with the second device |
| D4 | Learning goal | Hardware anatomy first; shared-memory AI architecture explained in the part panels |
| D5 | Success criteria (section 5) | All six targets accepted as proposed |
| D6 | Verdict | Approved; all seven boxes checked; remaining questions deferred as listed in section 9 |

- **Evidence of the problem:** accepted as anecdotal, from the maintainer's request.
- **What would make this pointless?** Users learning as much from a static diagram; the
  first prototype review tests this.
- **Deferred, not blocking:** hub location (T-050), second device (Q-03), runtimes (Q-04),
  hardware access (Q-05), and the timebox, browser baseline, and accessibility criteria
  (specification and plan).

**Next stage:** `SPECIFICATION.md` is unblocked. Start at the top of `Now` in
[BACKLOG.md](BACKLOG.md), then continue the guide's
`CONCEPT-IDEA -> SPECIFICATION -> PLAN -> BACKLOG` workflow, with human review at each stage
before building.
