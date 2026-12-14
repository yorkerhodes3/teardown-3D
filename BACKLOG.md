# BACKLOG: teardown client AI devices

> **Purpose of this document:** the living, ordered list of work. One line per item,
> small enough to finish in a sitting, traceable back to the specification.
> Based on the [project-startup-guide backlog template](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/BACKLOG.md).
>
> **Seeded early:** the concept was approved on 2026-12-12, and
> [SPECIFICATION.md](SPECIFICATION.md) and [PLAN.md](PLAN.md) are approved.
> `Now` holds the current milestone; `Later` parks requested work so it does not
> expand v0.4. Refs point to [CONCEPT-IDEA.md](CONCEPT-IDEA.md) sections (`C4.2` means
> section 4.2) or to specification IDs (`FR-xx`, `OQ-xx`). Regroom after the specification
> and plan are approved.

| Field | Value |
| --- | --- |
| Last groomed | 2026-12-14 |
| Current milestone | M3: v0.4.4 candidate. The same populated board now travels in and out of the case; the tour parks upright. Hardware and human gates remain open (T-023). |
| Concept | [CONCEPT-IDEA.md](CONCEPT-IDEA.md), v0.4 revision 4, approved |
| Specification | [SPECIFICATION.md](SPECIFICATION.md), v0.4 revision 3; original approval #4 and requested FR-34 to FR-38 addendum |
| Plan | [PLAN.md](PLAN.md), original approval #5; M2a requested 2026-12-13 |

---

## How to read this file

- **ID**: stable identifier, such as `T-001`. Never reuse an ID.
- **Ref**: the concept section, later the specification requirement, this item serves.
- **Size**: `S` (under 1 h), `M` (a few hours), `L` (a day or more; usually split).
- **Status**: `todo` / `doing` / `blocked` / `review` / `done`.
- Items in `Now` have acceptance criteria. Items in `Later` may be one-liners.

---

## 🔥 Now - current milestone

| ID | Task | Ref | Size | Status | Acceptance criteria |
| --- | --- | --- | --- | --- | --- |
| T-023 | Complete M3 release qualification | Plan M3, OQ-02 | L | blocked | T-015/T-028 cover the evidence recheck and available lab gates. Requires T-029 (reference laptop), T-030 (remaining browsers/AT) and T-031 (unfamiliar users). Do not promote the candidate to M4 on lab evidence alone. |

## 🧊 Later - ideas, nice-to-haves, out-of-scope-for-now

### Navigation

| ID | Task | Ref | Why not now |
| --- | --- | --- | --- |
| T-050 | Master hub page at one common URL above the rack and client device categories | C4.2 | Requested for later. Decide whether the hub takes `/` (moving the rack demo to its own path, keeping `/lenovo-live.html` working, and updating README links) or uses its own path. Build all pages in one Pages artifact. |

### Client devices to investigate

Device facts below come from search-indexed manufacturer pages checked 2026-12-12.
Reopen each source before adopting a specification.

| ID | Task | Ref | Why not now |
| --- | --- | --- | --- |
| T-051 | Define inclusion criteria for client AI devices and classify boundary cases | C4.1 | Proposed criteria: desk-sized personal computer, not rack-mounted; large unified or shared memory for local models; manufacturer-published specifications; lawful internal references; observable telemetry |
| T-052 | Research Apple Mac Studio, high-end M5 Ultra configuration (requested) | C4.1 | Proposed second device. Apple lists M5 Max and M5 Ultra configurations with up to 512 GB unified memory ([tech specs](https://support.apple.com/en-us/128107), [announcement](https://www.apple.com/newsroom/2026/08/apple-introduces-new-mac-studio-with-m5-max-and-m5-ultra/)). Choose one configuration. |
| T-053 | Research the NVIDIA DGX Spark (GB10) device class | C4.1 | NVIDIA lists GB10, 64 GB or 128 GB unified memory, and a 150 x 150 x 50.5 mm system ([DGX Spark](https://www.nvidia.com/en-us/products/workstations/dgx-spark/)). Reported GB10 systems from ASUS, Dell, HP, Lenovo, MSI, and Acer may be variants of one class; verify each on its maker's page. |
| T-054 | Research other Ryzen AI Max desktops as Halo-class variants | C4.1 | Examples: [Framework Desktop](https://frame.work/product_specs/framework-desktop-mainboard-amd-ryzen-ai-max-300-series) and [HP Z2 Mini G1a](https://www.hp.com/us-en/workstations/z2-mini-a.html). Same processor family with different enclosures and cooling; repair-oriented designs may offer better public internal references (verify). |
| T-055 | Classify watch-list and boundary devices | C4.1 | Examples: NVIDIA DGX Station (deskside workstation, possibly closer to racks) and smaller Apple silicon Macs. Verify availability and fit with T-051 before adding. |

### Feature: model-work flow mockup (C4.4), first iteration: simulated, no physical signal

Shows how model work flows through a client device. The physical signal is codified
and simulated; nothing reads the user's device. Comes after the static Halo teardown.

| ID | Task | Ref | Why not now |
| --- | --- | --- | --- |
| T-060 | Specify the model-work flow view: phases, part roles, states, labels, scenarios, and failure handling | C4.4, FR-37 | Reuse M2a's node/edge IDs; only an NPU-targeted scenario marks the NPU active. The static matrix example is not a simulator. |
| T-061 | Codify a versioned, device-agnostic signal contract with a validator | C4.4 | Phase, per-role activity, flows, and rates, each with provenance (simulated, measured, derived, unavailable); check against documented outputs of candidate telemetry sources before freezing v1 |
| T-062 | Build a deterministic simulator that emits contract samples from a device profile and a scenario | C4.4 | Profile derived from the device inventory; first-order model (compute-heavy prompt processing, memory-bandwidth-bound token generation); computed at load so `render(t)` stays pure |
| T-063 | Visualize contract samples on the Halo model through a source interface | C4.4 | The view never imports the simulator; everything is labeled "Simulated - not your device, not a benchmark"; activity uses the accent, never red |
| T-064 | Prove the live-ready seam with a hand-written fixture source | C4.4, C5 | A contract fixture file drives the same view with no view code changes; invalid samples are rejected with a message |
| T-065 | Test the mockup with three target users (gate for T-070 onward) | C4.4, C5 | At least two explain why memory is active on every generated token and recognize it as a simulation, not their device |
| T-066 | Add a simulated tour and film | C4.4 | Deterministic from the simulator; reusable later for recorded traces |

### Later still: physical signal sources on the same contract

Each source emits the T-061 contract, so the T-063 view is reused unchanged.

| ID | Task | Ref | Why not now |
| --- | --- | --- | --- |
| T-070 | Capture a content-free recorded trace on a real Halo and add a replay source | C4.4 | Needs hardware access and a chosen runtime. Candidate sources to verify: amdgpu sysfs counters, AMD XRT `xrt-smi` NPU context counters (as used by the open-source [xdna-top](https://github.com/boxwrench/xdna-top) monitor), and llama.cpp `llama-server --metrics` token counters |
| T-071 | Prototype a read-only, loopback-bound live adapter for Linux on AMD | C4.4 | Decide delivery: adapter-served page versus public page with browser local-network permission and CORS |
| T-072 | Measure the observer effect of rendering on the model host versus a second device | C4.4 | Publish viewing guidance on the page |
| T-073 | Investigate Mac Studio telemetry | C4.4 | Depends on T-052. macOS `powermetrics` reports CPU, GPU, and Neural Engine power but requires administrator rights |
| T-074 | Investigate GB10-class telemetry | C4.4 | Depends on T-053 |

## ⛔ Blocked

| ID | Task | Blocked by | Since | Who can unblock |
| --- | --- | --- | --- | --- |
| T-029 | Measure actual integrated-GPU first-visible time and orbit FPS | No maintainer-nominated integrated-graphics laptop (OQ-02); software rendering is not a substitute | 2026-12-13 | Maintainer names the laptop; device operator runs the installed-browser command in PLAN §8.1 and supplies its timestamped local JSON plus hardware context. |
| T-030 | Finish browser, screen-reader and manual contrast checks | Stage numerals, gradient headers and selected bench overlays checked in §8.2. Actual current/prior branded Firefox and Safari, real iOS Safari/Android Chrome and representative AT sessions still unqualified | 2026-12-13 | Maintainer/device testers record versions, keyboard and touch outcomes, announcements, remaining contrast findings and defects. |
| T-031 | Observe the unaided newcomer and learning tasks | No unfamiliar human participants in this session | 2026-12-13 | Maintainer and volunteer testers; record anonymous completion times and comprehension counts per concept §5. |

T-070 to T-074 will block on device access if no suitable hardware is available. The mockup (T-060 to T-066) needs no hardware.

## ✅ Done

| ID | Task | Ref | Completed | PR |
| --- | --- | --- | --- | --- |
| T-000 | Drafted the v0.4 concept and opened it for review | C1-C10 | 2026-12-12 | #3 |
| T-001 | Concept reviewed against the checklist; verdict `Approved` with decisions D1-D6 | C1-C10 | 2026-12-12 | #3 |
| T-002 | First configuration chosen: Max+ PRO 495 with 192 GB; AMD pages verified directly | C4.3 | 2026-12-12 | #3 |
| T-003 | Fidelity chosen: sourced internals from AMD specifications and the Max+ 395 teardown, with PRO 495 gaps labeled | C4.3 | 2026-12-12 | #3 |
| T-004 | Client URL and name confirmed: `/client/`, "Client AI devices" | C4.2 | 2026-12-12 | #3 |
| T-005 | PRO 495 internals compared with the Max+ 395 teardown; inventory in specification section 7.4 | C4.3, C9, C10 | 2026-12-12 | #4 |
| T-010 | Drafted specification for PRO 495 Halo | US-01 to US-12 | 2026-12-12 | #4 |
| T-011 | Plan reviewed and approved; schedule and hardware inputs remain explicitly open | US-01 to US-12 | 2026-12-12 | #5 |
| T-012 | Regroomed backlog from the approved specification and plan; added M0 acceptance criteria | - | 2026-12-12 | #5 |
| T-013 | Recorded specification review decisions and approval; individual checklist attestations remain open | Spec sign-off | 2026-12-12 | #4 |
| T-014 | Confirmed all ports are on the rear from AMD's labeled guide; kept unsupported relative geometry illustrative | OQ-01, FR-17 | 2026-12-12 | #7 |
| T-016 | Added a clearly labeled client page, with a no-JavaScript-readable M0 placeholder | US-01, US-07 | 2026-12-12 | #6 |
| T-017 | Published client placeholder at `/client/` and `/client`, preserving both rack URLs | US-07 | 2026-12-12 | #6 |
| T-018 | Shipped the M1 sourced device inventory and build validator | US-05, US-08 | 2026-12-12 | #7 |
| T-019 | Shipped the initial seven-stage anatomy; desktop visual correction tracked separately in T-022 | US-01, US-02 | 2026-12-12 | #7 |
| T-020 | Shipped the part panels, sources and complete text equivalent | US-03 to US-06 | 2026-12-12 | #7 |
| T-021 | Matched desktop teardown navigation, camera, label/isolate, tour, sharing and animation-only fan controls without rack or telemetry inputs | US-09 to US-12 | 2026-12-13 | #8 |
| T-022 | Corrected M1 visual drift, reviewed the rendered stages and physical selection targets, and credited the retained work in About and README | US-01 to US-06 | 2026-12-13 | #8 |
| T-024 | Added a sourced pre-turn underside/cover/SSD cue to the bench and Text view | FR-34 | 2026-12-13 | #9 |
| T-025 | Built the XDNA array and representative tile, with stable IDs for the static RAM-to-result matrix example | FR-35 to FR-37 | 2026-12-13 | #9 |
| T-026 | Added a Zen 5 core, Radeon compute unit and I/O request/reply paths, separating board memory from local memories | FR-35 to FR-37 | 2026-12-13 | #9 |
| T-027 | Checked the five schematics on the seven-stage bench: keyboard/phone, paused tour, text/no-WebGL, connected paths, source scope and artifact size | FR-38 | 2026-12-13 | #9 |
| T-015 | Rechecked the PRO 495 system and CPU specs, announcement, retail listing and 395 teardown. PRO 495 package count/density remain **Unknown**; the dated finding is visible in both views and spec §7.4. | OQ-03, FR-19 | 2026-12-13 | [#10](https://github.com/yorkerhodes3/teardown-3D/pull/10) |
| T-028 | Completed the runnable M3 checks: source-age and provenance gates, real fallbacks, keyboard and accessibility audit, privacy, browser runs, byte budget and software-renderer diagnostic. Evidence and limits in PLAN §8.1. | T-023, FR-18–FR-20, FR-23–FR-26, FR-32, FR-38 | 2026-12-13 | [#10](https://github.com/yorkerhodes3/teardown-3D/pull/10) |
| T-032 | Replaced the abrupt tour wrap with a 12-second, interruptible guided reassembly at 1×. Verified reverse poses and reduced motion. Also advanced (but did not close) T-029/T-030 with the hash-bound local report and phone numeral contrast fix. | FR-09, FR-28, M3 | 2026-12-13 | [#11](https://github.com/yorkerhodes3/teardown-3D/pull/11) |
| T-033 | Removed stage-threshold hardware popping in both directions. The seated board, jacks and cooler move together; Start/Stop use the same upright dual-mark view, and the full guided close takes 10 seconds at 1×. | FR-07, FR-09, FR-27, FR-28 | 2026-12-14 | [#12](https://github.com/yorkerhodes3/teardown-3D/pull/12) |

---

## 🐞 Bugs

| ID | Symptom | Steps to reproduce | Severity | Status |
| --- | --- | --- | --- | --- |
| - | None | - | - | - |

## ❓ Questions for the reviewer

| ID | Question | Asked | Answered |
| --- | --- | --- | --- |
| Q-01 | Should the client category use `/client/`, with per-device pages or one page and a device selector? | 2026-12-12 | 2026-12-12: `/client/`, Halo only; decide paths or selector with the second device |
| Q-02 | Should the master hub take over `/`, moving the rack demo, or live at its own path? | 2026-12-12 | Deferred at sign-off, 2026-12-12 |
| Q-03 | Is Mac Studio (M5 Ultra) the second device, ahead of GB10 systems? | 2026-12-12 | Deferred at sign-off, 2026-12-12 |
| Q-04 | Which inference runtimes should the mockup scenarios represent first, and later the live sources? | 2026-12-12 | Deferred at sign-off, 2026-12-12 |
| Q-05 | Is a device available for later recorded traces and live tests, and which one? | 2026-12-12 | Deferred at sign-off, 2026-12-12 |

---

## Grooming checklist (run this weekly)

- [ ] Everything in `Now` is sized `S` or `M` and has acceptance criteria
- [ ] Every item in `Now` traces to a concept section or spec requirement, or has been justified
- [ ] Finished work moved to `Done` with its PR number
- [ ] Blocked items have a named person and a date
- [ ] New ideas from the week are in `Later`, not silently in `Now`
- [ ] The top item in `Now` is genuinely the most valuable next thing
