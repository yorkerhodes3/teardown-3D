# PLAN: Client AI devices - AMD Ryzen AI Halo

> **Purpose:** decide how and in what order to build the approved specification.
> The [backlog](BACKLOG.md) holds granular work; this plan holds the architecture,
> milestones, dependencies, and risks. Based on the
> [project-startup-guide plan template](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/PLAN.md).

| Field | Value |
| --- | --- |
| Status | Approved by @yorkerhodes3, 2026-12-12 |
| Specification | [v0.4 revision 3, including the requested architecture increment](SPECIFICATION.md) |
| Author | GitHub Copilot |
| Reviewer | @yorkerhodes3 |
| Last updated | 2026-12-14 |

## 1. Approach

Build a separate, static client-device experience using the existing Three.js build
and genuinely reusable kit, not the Lenovo rack interface or hardware model. First
prove that a client page and the existing rack pages can coexist in one Pages
deployment. Then build the sourced Halo anatomy and accessible text equivalent from
one validated data definition, followed by interaction and release verification.
All 12 stories are required. The model-work flow simulation, physical telemetry,
other devices, and common hub remain later backlog work, not part of this release.

## 2. Technical decisions

| ID | Decision | Choice and reason | Alternative |
| --- | --- | --- | --- |
| D-01 | Hosting | Existing GitHub Pages workflow, one artifact containing both categories; preserves existing URLs. | Separate deployments could overwrite one another. |
| D-02 | Implementation | JavaScript, Three.js and esbuild already used by the repo; reuse suitable `sims/kit` utilities after checking their behavior. | A new framework adds dependencies and does not guarantee accessibility. |
| D-03 | Data | One local, validated Halo definition supplies stages, parts, facts, connections, sources and tour steps to both views. No runtime database or telemetry. | Duplicated view content could drift; a remote API violates the static/offline requirement. |
| D-04 | Trust | AMD PRO 495 facts take precedence; 395-derived internal details and illustrative geometry retain explicit labels. Check the AMD guide diagram before placing ports. | Treating a 395 teardown as confirmed PRO 495 geometry would mislead. |
| D-05 | Accessibility | Semantic HTML controls and a complete data-driven text view are peers of the canvas; use text fallback when WebGL 2 fails. | Canvas-only controls cannot satisfy equivalent keyboard and screen-reader access. |
| D-06 | Tests | Node tests for data validation and Playwright/browser checks for behavior and deployment, supplemented by manual accessibility, visual and performance checks. | Automated checks alone cannot verify source fidelity or all accessibility needs. |
| D-07 | Later signals | Keep stable part IDs and explicit roles/connections in the data, but do not build a simulator or live adapter in this release. | Building the future signal contract now would preempt the separate design in T-060-T-064. |
| D-08 | Scope | Deliver all stories, including isolate, idle tour, sharing and fan animation; extend or replan rather than cut. | A cut order contradicts the review decision. |
| D-09 | Logical drill-down | Keep the seven physical stages. Stage 6 opens a separate accessible architecture schematic; storage on the board, on-chip memories, and illustrative buffers have different labels. | Exploding another layer of “parts” would suggest a verified die floorplan or removable silicon. |
| D-10 | Reusable addressing, not a signal implementation | Define stable nodes, parent part IDs, directed edges, evidence and ordered example edge IDs in the device definition. Render selectable diagrams and text from that graph; leave T-060 onward deferred. | Independent artwork and prose could drift or force the simulator to address pixels. |

## 3. Architecture

```text
Git: Halo data + source references --> validator --> build (fails on invalid data)
                                  --> text view + semantic controls
                                  --> 3D geometry / stage / selection / tour
                                       |
Pages artifact: / + /lenovo-live.html   |   /client/index.html
               existing rack page      |   separate self-contained client page
```

The client views consume the same validated definitions; data-driven IDs connect a
selected part to its stage, panel and 3D object. The client entry does not import the
rack dashboard, risk input, BOM editor, or rack geometry. A build-time validation
failure blocks publication, with the offending item and field identified; stale
sources warn, and must be rechecked before release. No browser storage, analytics,
telemetry or third-party requests are introduced. Sources are outbound links, not
copied photos or text.

## 4. Repository layout

Proposed names, subject to adjustment during implementation without changing the
boundaries above:

```text
sims/
  kit/                  # existing shared infrastructure, reused selectively
  lenovo-*/             # existing rack, no client-specific modifications required
  halo-live/main.js     # separate client entry and client controls
  halo-shared/          # data, validator, geometry, views and focused tests
sims/build.mjs          # builds self-contained pages
.github/workflows/pages.yml  # one artifact for rack and client
README.md               # local build, data and source update instructions
```

The current builder emits `teardown-out/dist/<name>.html` with an entry-name title
and an empty `#app`. Extend its output or entry configuration to provide the
client-specific metadata and no-JavaScript fallback required by FR-02 and FR-26.
Do not add external model assets or runtime requests to bypass the static-page
requirements. Stage the generated Halo HTML as `_site/client/index.html`; retain
both existing rack copies. Verify `/client` redirect behavior on actual Pages.

## 5. Milestones

Dates are intentionally unset until availability is agreed. M0 is an explicitly
incomplete walking skeleton, not a claim that the v0.4 release is ready.

| ID | Demonstrable outcome | Specification coverage |
| --- | --- | --- |
| M0 - deployment skeleton | A clearly marked placeholder is reachable at `/client/`; `/client` resolves too, and both existing rack URLs still work from the same deployed artifact. No cross-category links or rack controls on the client. | US-07; FR-01, FR-04-FR-06 |
| M1 - sourced anatomy | Show the PRO 495 identity and disclaimer, seven stages through package roles, and selectable parts and connections. Show the complete text equivalent from the same data, provenance, sources and the stages 3-6 notice. Compare port placement against AMD's guide and label unconfirmed geometry honestly. | US-01-US-06, US-08; FR-02-FR-03, FR-07-FR-26, FR-31-FR-33 |
| M2 - complete interaction | Demonstrate camera views, orbit/zoom, labels, isolate, idle tour and handoff, deep links including invalid/copy-failure cases, and opt-in animation-only fans. Reduced motion and keyboard/text paths still work. | US-09-US-12; FR-27-FR-30, FR-24 |
| M2a - inside the blocks (v0.4.1) | Explain the underside before movement. Build the sourced XDNA array/tile and one static matrix multiply first, then Zen 5, RDNA and I/O read/return maps. Review the rendered diagrams, text equivalence and ID integrity before M3. | FR-34-FR-38; backlog T-024 to T-027 |
| M3 - release candidate | Demonstrate the full phone and desktop experience, no-WebGL and no-JS fallbacks, source freshness and data failures, size/performance, privacy and cross-browser/accessibility checks; address failures and document updates. | All US-01-US-12 and specification sections 8-11 |
| M4 - v0.4 release | After review, merge and deploy both categories; show the unchanged rack at both old URLs and the complete client page at its own URL. An unfamiliar person completes the happy path. | All stories and definition of done |

M1 may use incremental internal PRs, but its outcome requires the complete data,
validation and text equivalent rather than a 3D-only demonstration.

## 6. Sequence and dependencies

`Plan review -> backlog grooming -> M0 -> M1 -> M2 -> M2a -> M3 -> M4`.

- M0 depends on Pages workflow access and a joint artifact; verify the current
  rack experience and tests before and after the change.
- M1 depends on the reviewed device inventory and diagram inspection (T-014).
  Recheck PRO 495-specific internals (T-015); if evidence is still unavailable,
  preserve the 395-derived/unknown labels rather than inventing details.
- M2 depends on stable stage/part IDs and a working selection model from M1.
- M2a reuses M2's stage and selection. T-024 (orientation) is independent;
  T-025 establishes the graph and NPU tile example, T-026 adds the other three
  paths, and T-027 checks the integrated result. Use native keyboard controls,
  explicit arrow direction and a text equivalent without rendering WebGL. Check
  stage/selection restoration, 360 px width, reduced motion, paused tour, offline
  behavior and the 1 MB ceiling. Do not invent counts or use TOPS to infer layout.
- M3 depends on a maintainer-nominated integrated-graphics reference laptop
  (OQ-02), access to the browser/device matrix, source rechecks within 30 days,
  and an unfamiliar tester. Record any unavailable environment as a release
  blocker, not a pass.
- M4 depends on the review and successful M3 evidence. The timebox and weekly
  availability (OQ-04) are needed before committing calendar dates.

## 7. Environments and deployment

| Environment | Location | Source / purpose |
| --- | --- | --- |
| Local | Local static server using the built artifact | Develop and check the same directory layout; also check self-contained output offline. |
| Production | `https://yorkerhodes3.github.io/teardown-3D/client/` | GitHub Actions on `main`; existing `/` and `/lenovo-live.html` remain the rack. |

Implementation changes go through PR review and merge to `main`. Extend workflow
path filters for all client inputs and tests, build both pages, validate the client
data, run relevant rack and client tests, assemble one artifact, and deploy it with
the existing Pages action. Confirm all three URLs after deployment. Manual workflow
dispatch remains available; it publishes the complete artifact, not one category
independently. M2a uses this same workflow; no new runtime service is required.

## 8. Quality bar

- **Ready:** each implementation task has requirement references, acceptance
  criteria, sources where applicable, and dependencies identified.
- **Per task:** test behavior, review AI-generated changes line by line, and merge
  via PR. A release item is done only when its deployed behavior is verified.
- **Data:** test every invalid-reference, duplicate-ID, provenance, derivation,
  missing-stage/fact, and stale-source case in FR-32, plus roles and connection
  endpoints in FR-33. Verify a data edit reaches both views.
- **Behavior:** test the seven stages, selection, text equivalence, source labels,
  navigation boundaries, phone targets, reduced motion, fallback, tour interruption
  and resumption, links, fans, and rejected rack-risk inputs against FR-01-FR-33.
  Run existing rack tests and check both deployed rack URLs.
- **Manual review:** compare each stage against permitted source references and
  inspect labels and geometry; exercise keyboard, screen reader and 360 px layouts
  against WCAG 2.1 AA, with current and previous desktop Chrome, Edge, Firefox and
  Safari plus iOS Safari and Android Chrome. Record versions and results.
- **Performance and privacy:** measure the actual published HTML byte size (at most
  1 MB), load time at 10 Mbit/s (assembled device within 3 s), and median orbit
  frame rate (at least 30 fps) on the named integrated-GPU laptop. Record hardware,
  method and results. Inspect network activity for no requests after load except
  followed source links and no trackers; check no secrets, cookies or storage.
- **Release:** meet every checkbox in specification section 11, including rechecking
  sources within 30 days and an unaided newcomer completing the happy path.

### 8.1 M3 qualification evidence

**2026-12-13, v0.4.2: partial, not M3/M4 sign-off.** Candidate HTML: **848,872 bytes**; SHA-256
`a9b1982db2c3854b99bb1802a18e3abbeaaec42f7cd691b0a00609f64a13a7c8`.
The generated rack page retains the previous SHA-256
`b24384d129b83c4f7f112b20569748b1e4c275673eedf1fdd133fe37b9891a43`.
Tests used isolated profiles on Ubuntu 24.04 x86-64, Node 26.13.0 and Playwright 1.58.2.

| Gate | Candidate evidence | What it does **not** establish |
| --- | --- | --- |
| Source scope and freshness | All nine source records dated Dec 12–13. T-015 is documented in [specification §7.4](SPECIFICATION.md#74-pro-495-parts-inventory). The publisher rejects impossible/future source dates and warns, without failing, at **31** UTC calendar days. Mixed-configuration derivations expose each input and citation in both views. | Fresh metadata is not new physical evidence for the 495. |
| Browser behavior | Full bench, geometry picks, cameras, stages, links, sources, tour handoff, mobile layout, offline and fallback paths on **Chrome for Testing 159.0.8154.59, Google Chrome 158.0.8127.88, Microsoft Edge 159.0.4402.55 and 158.0.4370.61** (Linux current/prior majors at review). Supplemental: Playwright Firefox 146.0.1 and Linux WebKit 26.0 on a virtual display. | Playwright Gecko/WebKit are **not** the current/prior branded Firefox and Safari releases; 360/390 CSS px is not testing iOS Safari or Android Chrome. |
| Accessibility | Keyboard-named sliders report actual stage/speed; evidence dialogs restore focus; text-only stage/part links keep their destination. Real JS-disabled document and forced no-WebGL text paths exercised. axe-core 4.14.1 WCAG 2.0/2.1 A/AA tags: zero automated violations on desktop assembled, phone memory inspector, phone tile schematic, source dialog and no-WebGL text states. [Bench](docs/halo-stages.jpg) and [schematic](docs/halo-architecture.jpg) render sheets reviewed. | The checker flags some contrast for human review; no screen-reader user or WCAG conformance attestation. |
| Privacy and separation | On the exercised 3D path, the only HTTP/file requests were document navigations. No WebSockets, cookies, local/session storage, IndexedDB databases, service-worker registrations or Cache Storage entries observed. Rack risk parameters/messages were inert. Source links are user-initiated. 60 data/artifact/rack tests passed. | This is observed application behavior, not a claim about vendor sites a visitor chooses to open. |
| Performance diagnostic | Three fresh, uncached contexts at **10 Mbit/s**, 1366×768, DPR 1, Chrome 158/SwiftShader: assembled **2.791 / 2.072 / 1.979 s**; median orbit **9.2 / 9.0 / 9.3 FPS**. See method below. Camera-only orbit now reuses the stationary bench shadow; part movement and spinning fans invalidate it. | **Software renderer, not the named integrated GPU.** Below the 30 FPS target here. Neither a reference-device pass nor evidence that a specific laptop passes or fails. |

Build and reproduce:

```sh
node sims/halo-shared/validate-data.mjs
node sims/build.mjs halo-live lenovo-live
node --test sims/halo-shared/*.test.mjs sims/lenovo-shared/bom-format.test.mjs sims/lenovo-shared/presets.test.mjs
CHROMIUM=/path/to/chrome node sims/halo-shared/console.browser.mjs --a11y --stills
# Use the installed matching Playwright engines; --fallbacks-only is explicitly NOT a 3D pass.
node sims/halo-shared/console.browser.mjs --engine=firefox --headed
node sims/halo-shared/console.browser.mjs --engine=webkit --headed
```

**Reference-laptop protocol (T-029):** nominate the laptop and record OS, integrated
GPU/driver, browser version, power mode and display configuration. From the repository
root, run `npm ci` and `node sims/build.mjs halo-live`. Close other workloads, then run
`node sims/halo-shared/console.browser.mjs --measure --headed --channel=chrome`
(or `--channel=msedge`). This works with an installed desktop browser on Windows,
macOS or Linux; it does not download one. Leave `CI`, `CHROMIUM` and
`HALO_BROWSER_EXECUTABLE` **unset** for this command. Confirm that the reported renderer is the intended integrated
GPU, not software or a discrete GPU. The QA runner serves a loopback-only fixture
and prints results locally; it also writes a new timestamped JSON file to
`teardown-out/halo-review/performance/`. It identifies the candidate by version and
HTML SHA-256, preserves all three trials, and does not upload data. Known software
renderers are marked `software-diagnostic`; other runs still require operator
confirmation of the hardware. The published app contains no measuring or reporting code.
It measures navigation to the first compositor screenshot matching the settled
assembled canvas (center crop, mean RGB difference <10/255), with cache disabled,
1,250,000 B/s and no added latency. In a separate trace without screenshots it
drags continuously for four seconds, verifies that the projected parts moved, and
computes FPS from median **presented-frame** intervals. Record all three runs,
not the best one. Investigate any load above 3 s or median below 30 FPS.

**Human/device protocol (T-030/T-031):** record actual browser/OS/AT versions.
Use keyboard and a screen reader to enter a stage, inspect memory, open/close a
source record and the NPU tile, return to the same part, and use Text view.
Check contrast over the rendered scene, visible focus, announcements, touch targets
and real mobile gestures. For the [concept success criteria](CONCEPT-IDEA.md#5-what-success-looks-like),
ask three unfamiliar target users to open the desktop, inspect storage, and return
to assembled without hints (all three within three minutes); separately, at least
two must explain CPU/GPU/NPU roles and shared memory unprompted. Record anonymous
aggregate outcomes and defects, not personal data. No user trial is claimed here.

### 8.2 Guided reassembly and M3 follow-up (v0.4.3)

The old wrap requested stage 0 immediately after stage 6 and used the ordinary
620 ms camera/model transition for the whole return. The revised guided loop
spends **12 seconds at 1×** on six moves with a short seated pause after each;
the four-second outward stops, speed choices, manual playback and seven stage IDs
are unchanged. Stopping during a move leaves the intermediate pose in place.
If idle resumption is allowed and the pose hasn't been changed, it keeps closing
from there. Reduced motion uses discrete poses only. `--stills` also captures
mid-return views of the package, cooling unit and final cover for visual review.

| Follow-up | Evidence on this candidate | Remaining gate |
| --- | --- | --- |
| T-030, contrast | In Chrome 158, 12 px white inactive stage numerals were **4.29:1**, below 4.5:1. They are now **7.12:1** at both 360 and 390 CSS px; the active numeral remains **6.66:1**. The `--a11y` runner captures the composited scene with only the sampled text paint hidden, then compares ink against background pixels under its text bounds (or the numeral's circular center). Minimum sampled header **4.64:1**, part-label text **5.99:1**, closing cue **15.93:1**. | These are reproducible checks of specific surfaces, not a whole-page WCAG attestation or real phone/screen-reader coverage. The remaining branded Firefox/Safari, mobile and AT review is still open. |
| T-029, handoff | Verified the installed-browser command and local JSON on the exact **850,366-byte** candidate, SHA-256 `2aea987fda3612a8c283479481dfbbd49c5e7b83de4ae91f9f2613aab80da82c`. Three headed SwiftShader diagnostic runs: **2.527 / 2.045 / 1.909 s**, **8.3 / 8.5 / 8.7 FPS**. No browser bundles were downloaded for this increment. | Software diagnostic only. The maintainer still needs to nominate the integrated-GPU laptop and supply its report, OS/driver and power mode. T-031 still needs unfamiliar participants. |

### 8.3 Continuous hardware and tour endpoints (v0.4.4)

The 2→3 pop was caused by stage thresholds that enabled the PCB and cooler
at 2.16 and the fans and processor at 2.65. The reverse path disabled those
same meshes before the parts had seated. Physical parts now keep their identity
throughout the seven stages. The SSD socket is on the underside of the actual
board. Jacks withdraw from openings in the shell; a single populated carrier
lifts clear, turns and lands beside the case. Its mounts follow the inverse
path during reassembly. The camera and passive context fades follow the same
continuous teardown level. The package cutaway fades the surface over fixed die
geometry; it does not depict removing or disassembling silicon.

At 1×, reassembly now takes **10 seconds** (12 seconds / 1.2). Start, loop
arrival and explicit Stop frame the same two marked faces on the upright,
fully assembled box. Ordinary inspection still interrupts in place, including
during a move. Mid-stage mesh transforms and actual composed badge pixels are
checked in the browser gate; `--stills` also writes `lift-*`, `reseat-*`,
`tour-parked.jpg` and the phone home view. These checks do not replace the
outstanding reference-laptop, real-device/AT or newcomer qualification.

## 9. Risks

| Risk | Likelihood / impact | Mitigation | Trigger |
| --- | --- | --- | --- |
| PRO 495 internals not publicly documented | High / high | Keep 395-derived and illustrative labels; recheck sources. | Before modeling and release. |
| Source diagram or attribution misread | Medium / high | Inspect the actual AMD diagram, compare geometry, and label unsupported details. | Stage 0 review. |
| Client deploy overwrites rack or changes behavior | Medium / high | One artifact, existing rack tests, and checks at both old URLs. | Every deployment. |
| Performance or 1 MB budget missed | Medium / high | Measure early on agreed hardware; simplify rendering or optimize within requirements. | M1 and M3 measurements. |
| Accessibility or browser/device coverage incomplete | Medium / high | Test text and keyboard paths early; record actual environments and fix defects. | M1 and M3 reviews. |
| Timebox or test hardware unavailable | High / high | Agree capacity and identify hardware; reschedule rather than cut. | Plan review, before dates or release are promised. |
| Scope expands into live signals or another device | Medium / medium | Keep those items in Later and require a separate approved iteration. | New request during implementation. |

## 10. Rough effort and schedule

Order-of-magnitude working estimates, not commitments or measured velocity; they
include implementation and verification for each milestone and exclude unplanned
external waiting. Apply the template's 1.5x buffer to the full range.

| Milestone | Initial effort | With 1.5x buffer | Calendar |
| --- | --- | --- | --- |
| M0 | 8-12 h | 12-18 h | TBD |
| M1 | 24-36 h | 36-54 h | TBD |
| M2 | 24-36 h | 36-54 h | TBD |
| M3 | 18-28 h | 27-42 h | TBD |
| M4 | 16-24 h | 24-36 h | TBD |
| **Total** | **90-136 h** | **135-204 h** | **TBD** |

These are the original baseline estimates; the additional M2a work is not included
in the historical total. No M3 checks are waived. The estimates are provisional, especially the cross-browser, accessibility and performance
work. Weekly capacity, start date, reference device and tester availability are not
known, so schedule feasibility cannot yet be assessed. Re-estimate when these are
known and milestone evidence is available.

## 11. If time runs out

Do not cut or silently defer any of the 12 stories. Re-estimate and extend the
schedule, stage internal milestones without representing them as the completed
release, and bring any proposed change to the reviewer. Deferred mockup, live
signals and other devices were already outside this release; moving them into it
would require a separate scope decision.

## Reviewer sign-off

- [ ] Milestones are demonstrable and cover every Must story without cuts.
- [ ] Technical choices, architecture and category separation are appropriate.
- [ ] Dependencies, source verification and release blockers are understood.
- [ ] The integrated-GPU reference and test environments are available.
- [ ] Capacity and dates make the buffered estimate plausible, or remain explicitly unresolved.
- [ ] Risks, quality checks and no-cuts response are acceptable.

**Verdict:** Approved by @yorkerhodes3 on 2026-12-12.

**Reviewer notes:** The reviewer stated "plan is approved, continue." The schedule,
weekly capacity and reference test hardware remain unresolved as documented; dates
are intentionally unset and no feature cuts are authorized.
