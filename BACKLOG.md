# BACKLOG: teardown client AI devices

> **Purpose of this document:** the living, ordered list of work. One line per item,
> small enough to finish in a sitting, traceable back to the specification.
> Based on the [project-startup-guide backlog template](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/BACKLOG.md).
>
> **Seeded early:** the concept was approved on 2026-12-12, and
> [SPECIFICATION.md](SPECIFICATION.md) is drafted and in review; `PLAN.md` does not exist
> yet. `Now` holds the specification review; `Later` parks requested work so it does not
> expand v0.4. Refs point to [CONCEPT-IDEA.md](CONCEPT-IDEA.md) sections (`C4.2` means
> section 4.2) or to specification IDs (`FR-xx`, `OQ-xx`). Regroom after the specification
> and plan are approved.

| Field | Value |
| --- | --- |
| Last groomed | 2026-12-12 |
| Current milestone | Pre-M0: specification review (v0.4); concept approved 2026-12-12 |
| Concept | [CONCEPT-IDEA.md](CONCEPT-IDEA.md), v0.4 revision 4, approved |
| Specification | [SPECIFICATION.md](SPECIFICATION.md), v0.4 draft 1, in review (PR #4) |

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
| T-013 | Review the specification against the startup guide review checklist | Spec sign-off | S | todo | Every specification sign-off box is decided, the three reviewer-focus items are answered, and a verdict is recorded in the specification and PR #4 |
| T-010 | Draft `SPECIFICATION.md` for the client category and the PRO 495 Halo teardown | C4.1-C4.3, C5 | M | review | Covers the sign-off decisions (D1-D4), the accepted section 5 criteria, empty and error states, accessibility, source labels, and category separation; opened as a PR for human review |

## ⏭️ Next - after the specification is approved

| ID | Task | Ref | Size | Notes |
| --- | --- | --- | --- | --- |
| T-011 | Draft `PLAN.md`, including code sharing with the rack examples and one Pages artifact with separate URLs | C4.1, C4.2 | M | Milestone 0 publishes an empty client page at its URL without changing rack URLs |
| T-012 | Regroom this backlog from the approved specification and plan | - | S | Replace concept refs with specification IDs; give `Now` items acceptance criteria |
| T-014 | Find a public AMD source for port positions on the chassis | OQ-01 | S | Start with the [AMD Halo user manual](https://www.amd.com/content/dam/amd/en/documents/products/processors/ryzen/ai/halo/amd-ryzen-ai-halo-user-manual.pdf). Deliverable: a source added to the specification, or positions confirmed as "Illustrative" |
| T-015 | Recheck for a PRO 495 teardown or memory package details | OQ-03 | S | Deliverable: specification section 7.4 updated, or "Unknown" reconfirmed with a check date |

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
| T-060 | Specify the model-work flow view: phases, part roles, states, labels, scenarios, and failure handling | C4.4 | Next iteration after the static Halo teardown proves useful |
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
| - | None yet | - | - | - |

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
