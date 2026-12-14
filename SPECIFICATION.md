# SPECIFICATION: teardown client AI devices - AMD Ryzen AI Halo (PRO 495)

> **Purpose of this document:** define what the client devices page does, precisely
> enough that two different people would build roughly the same thing.
> **Input:** the approved [CONCEPT-IDEA.md](CONCEPT-IDEA.md).
> **Output:** the source of truth for `PLAN.md` and `BACKLOG.md`.
> **Rule:** behaviour, data, and rules only; technology choices belong in `PLAN.md`.
> Based on the [project-startup-guide specification template](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/SPECIFICATION.md).

| Field | Value |
| --- | --- |
| Status | Approved by @yorkerhodes3, 2026-12-12 |
| Version | v0.4, revision 3 with tour feedback; M3 candidate page v0.4.4 |
| Concept doc | [CONCEPT-IDEA.md](CONCEPT-IDEA.md), approved 2026-12-12 |
| Author | @yorkerhodes3, with Copilot drafting assistance |
| Reviewer | @yorkerhodes3 |
| Last updated | 2026-12-14 |
| Backlog | T-024 to T-027 extend US-02, US-04, US-05, US-06 and US-08; no change to the original sign-off |

---

## 1. Summary

Teardown's client AI devices category gets its own page at `/client/`. It lets anyone
take apart an AMD Ryzen AI Halo with the Ryzen AI Max+ PRO 495 and 192 GB of memory in
3D, from the closed box to the processor package. Each part explains what it does, the
processor and memory panels explain how the CPU, GPU, and NPU share one memory pool, and
every fact says where it comes from. The page shares the repository's code and teardown
controls with the Lenovo example, but none of its rack-specific interface.

## 2. Goals and non-goals

**Goals (v0.4 must achieve):**

1. Publish an explorable 3D teardown of the selected Halo at `/client/`, separate from
   the rack examples.
2. Teach hardware anatomy first, with shared-memory AI architecture explained in the part
   panels.
3. Show the provenance of every displayed fact and internal detail.
4. Work by keyboard, on phones, and without 3D, through an equivalent text view.
5. Leave the rack pages, their URLs, and their tests unchanged.
6. Define the device data by part role and connection, so the later model-work flow
   mockup can reuse it.

**Non-goals (explicitly not in v0.4):**

1. The model-work flow mockup, simulated signals, and recorded or live telemetry
   (backlog T-060 to T-074).
2. The master hub and links between the two categories (T-050).
3. More devices or device comparisons (T-051 to T-055).
4. Rack features on the client page: dashboard, BOM editing, import or export, presets,
   rack row, and risk signals.
5. A recorded film or video of the Halo tour.
6. Repair or disassembly guidance, vendor CAD, benchmarks, model-size claims, and
   physical simulation of power, airflow, or heat.
7. Accounts, analytics, and stored visitor data.

**Scope decision:** the reviewer requested no cuts. All 12 stories, including the tour,
share links, isolate option, and fan animation, remain required for the release. The
timebox remains open (OQ-04); if estimates exceed available time, adjust the schedule
or return to the reviewer rather than silently removing features.

## 3. Users and permissions

There are no accounts and nobody signs in.

| Role | Can do | Cannot do |
| --- | --- | --- |
| Visitor (anyone with the URL) | View the page; change stages; select parts; move the camera; toggle view options; start or stop the tour; open sources; copy a link | Change device data; upload files; send or store anything; reach rack features from this page |
| Maintainer (repository owner) | Edit device data and sources in the repository; review pull requests; publish through the repository's Pages deployment | Publish device data that fails validation (FR-32) |

## 4. User stories

| ID | Story | Priority |
| --- | --- | --- |
| US-01 | As a visitor, I want to open the client page and see the assembled Halo with its exact configuration and a disclaimer, so that I know what I am exploring and that it is not official AMD material. | Must |
| US-02 | As a visitor, I want to step through teardown stages from the closed box to the processor package, so that I see how the device is built. | Must |
| US-03 | As a visitor, I want to select any part and read what it is, what it does, its key facts, and what it connects to, so that I understand its role. | Must |
| US-04 | As a visitor learning about local AI, I want the processor and memory panels to explain how the CPU, GPU, and NPU share one memory pool, so that I understand unified memory. | Must |
| US-05 | As a visitor, I want every fact and internal detail to show where it comes from, so that I can tell AMD specifications from teardown carry-overs, calculations, and illustrations. | Must |
| US-06 | As a visitor using a keyboard, a screen reader, or a phone, I want equivalent controls and a text version of every stage and part, so that I can learn without a mouse or 3D graphics. | Must |
| US-07 | As the maintainer, I want the client page published at its own URL with no rack interface and no change to the rack pages, so that the two categories stay separate. | Must |
| US-08 | As the maintainer, I want all Halo parts, stages, facts, connections, and sources in one validated data definition, so that corrections happen in one place and the later mockup can reuse it. | Must |
| US-09 | As a visitor, I want camera views, orbit and zoom, labels, and an isolate option, so that I can orient myself and focus on one part. | Must |
| US-10 | As a presenter, I want the page to tour itself when idle and hand control back when I interact, so that it can run unattended at a demo. | Must |
| US-11 | As an educator, I want to copy a link that opens a specific stage and part, so that I can point learners to it. | Must |
| US-12 | As a visitor, I want to switch on fan animation, labeled as animation only, so that the cooling parts read as fans. | Must |

## 5. Functional requirements

### 5.1 Entry and category separation

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-01 | The client page shall be published at `https://yorkerhodes3.github.io/teardown-3D/client/`. | US-07 | Given a deployment from `main`, when a visitor opens `/client/` or `/client`, then the Halo page loads. |
| FR-02 | The page shall identify the device, configuration, and category, with its own document title and link-preview description. | US-01 | Given a first visit, when loading finishes, then "AMD Ryzen AI Halo", "Ryzen AI Max+ PRO 495, 192 GB", and "Client AI devices" are visible without scrolling on a 1366 x 768 screen and at the top on a phone, and the document title reads "AMD Ryzen AI Halo - Client AI devices - teardown". |
| FR-03 | The page shall always show the short disclaimer "Not affiliated with AMD. Some internal details come from a teardown of a different configuration. Not repair guidance." with a link to About, which gives the full text: not affiliated with or endorsed by AMD; trademarks belong to their owners; which details come from a third-party teardown of the Max+ 395 configuration; nothing here is repair or disassembly guidance. | US-01, US-05 | Given any stage, when the visitor views the page, then the short disclaimer is visible; when they open About, then the full text appears. |
| FR-04 | The client page shall contain no rack interface and accept no risk input. | US-07 | Given the client page, when its controls are listed, then there is no rack dashboard, BOM editor, import, export, preset, rack row, risk overlay, or risk list; when it is opened with `?risk=` or `?riskUrl=`, or receives a risk message, then nothing is highlighted and nothing is fetched. |
| FR-05 | Until the master hub exists, neither category's page shall link to the other. | US-07 | Given the client page and the rack pages, when their links are listed, then none points to the other category. The repository README is exempt. |
| FR-06 | Publishing the client page shall not change the rack pages. | US-07 | Given a deployment that includes `/client/`, when `/` and `/lenovo-live.html` are opened, then they show the same rack experience as before, and the existing rack tests pass. |

### 5.2 Teardown stages

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-07 | The page shall offer the seven stages in section 6.2, in order, each with a name, a one-sentence caption, and the parts it reveals. | US-02 | Given stage n, when the visitor moves to stage n+1, then that stage's parts separate or appear as listed and the caption changes. |
| FR-08 | Stages shall be reachable by previous and next buttons, a stage list, and the Left and Right arrow keys. | US-02, US-06 | Given stage 0, when the visitor presses previous, then nothing changes and previous is shown as disabled, and likewise for next at stage 6; given focus outside a text field, when Right is pressed, then the next stage opens. |
| FR-09 | Stage changes shall animate within 1.5 seconds, or change instantly when the visitor prefers reduced motion. | US-02, US-06 | Given the reduced-motion preference, when the stage changes, then the new layout appears without movement. |
| FR-10 | Stages 3 to 6 shall show a notice that they are shown for understanding only, because the source teardown reports glue, hidden screws, and visible signs of opening. | US-02, US-05 | Given stage 3, 4, 5, or 6, when it opens, then the notice is visible; given stage 0, 1, or 2, then it is not. |

### 5.3 Parts and panels

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-11 | Selecting a part in the 3D view or the parts list shall highlight it in the page accent and open its panel. | US-03 | Given a visible part, when it is clicked, tapped, or chosen from the list, then it is highlighted and its panel opens; when the visitor clicks empty space or presses Escape, then the panel closes and the highlight clears. |
| FR-12 | The part panel shall show name, role, what the part does, key facts, connections, provenance labels with source links, and a serviceability fact when a source states one. | US-03, US-05 | Given any part, when its panel opens, then every field the part has is shown, and fields it lacks are omitted rather than left blank; given the SSD, then its serviceability fact is shown with the label "From Max+ 395 teardown". |
| FR-13 | A part not visible in the current stage shall remain selectable from the parts list. | US-03, US-06 | Given stage 0, when the visitor chooses the memory packages from the list, then the page moves to the first stage that shows them and opens their panel. |
| FR-14 | The processor package and memory panels shall explain unified memory in plain language. | US-04 | Given either panel, when it opens, then it states that the CPU, GPU, and NPU sit on one package and share one 192 GB pool over a 256-bit interface at 273 GB/s, with no separate graphics memory; that system settings, such as the one AMD calls Variable Graphics Memory, decide how much of the pool the GPU can use; that a model must fit in the memory available to the processor running it; and that memory bandwidth limits how fast model weights can be read. Every figure comes from a referenced fact and shows its provenance label. |
| FR-15 | The "Inside the processor" stage shall show a labeled role map: two CPU dies and one I/O die (the central die) holding the GPU, NPU, and memory controller as labeled regions, with no circuit detail drawn. | US-04, US-05 | Given stage 6, when it opens, then the die count and the name "I/O die" are labeled "AMD specification", the die arrangement and roles "From Max+ 395 teardown", and the region shapes "Illustrative". |
| FR-16 | Panels shall not imply that the CPU, GPU, NPU, or memory can be removed or upgraded. | US-03, US-04 | Given the package, die, and memory panels, when they are read, then none describes these parts as removable or upgradeable. |

### 5.4 Provenance

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-17 | Every displayed fact, part position, and part count shall carry exactly one provenance label from section 7.2, shown as text. | US-05 | Given any fact or part, when it is shown in a panel or the text view, then its label is visible as text, not only as color or an icon. |
| FR-18 | A Sources panel shall list every source used by displayed content, with title, publisher, link, date checked, and the configuration it covers. | US-05 | Given the Sources panel, when it opens, then every referenced source appears exactly once, and every provenance label links to its entry. |
| FR-19 | Parts seen in the Max+ 395 teardown but unconfirmed for the PRO 495 shall be drawn and labeled "From Max+ 395 teardown"; parts with no source shall be drawn only when needed for understanding, labeled "Illustrative". | US-05 | Given the memory packages, when their panel opens, then it says the Max+ 395 unit has eight packages of 128 Gbit each and that count and density are not confirmed for the PRO 495. |
| FR-20 | Facts labeled "Derived" shall show their calculation and inputs. | US-05 | Given the cores-per-CPU-die fact, when its label is opened, then it shows "16 cores / 2 CPU dies = 8 cores per die" with the provenance of both inputs. |
| FR-21 | The page shall not show component brands or models that may differ between units, unless a source confirms them for the PRO 495. | US-05 | Given the SSD panel, when it opens, then it shows "2 TB M.2 SSD, self-encrypting" from AMD and no drive brand or model. |
| FR-22 | AMD maximum figures shall keep AMD's "up to" wording; model-size claims and product comparisons shall not appear. | US-05 | Given the NPU panel, when it opens, then it reads "Up to 55 TOPS (AMD specification)", and no panel states how large a model the device can run. |

### 5.5 Access and fallback

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-23 | A text view shall present every stage and part with the same names, descriptions, facts, connections, and provenance as the 3D view. | US-06 | Given the text view, when compared with the device data, then every stage and part appears; when 3D is unavailable, then the text view opens by default. |
| FR-24 | Every control shall work by keyboard, with a visible focus indicator and an accessible name, and stage changes and selections shall be announced to assistive technology. Orbiting and zooming may be pointer-only because the camera view buttons provide keyboard alternatives. | US-06 | Given keyboard-only use, when the visitor tabs through the page, then they can change stages, choose parts, open and close the panel, Sources, and About, toggle view options, and stop the tour, in a logical order; given a screen reader, when the stage changes or a part is selected, then the new stage or part name is announced. |
| FR-25 | On screens narrower than 768 CSS pixels, the page shall use a touch layout: a stage slider with previous and next, a parts picker, and a collapsible panel, with targets at least 44 x 44 CSS pixels. | US-06 | Given a 390-pixel-wide phone, when the page loads, then these controls appear and the 3D view stays visible. |
| FR-26 | If 3D cannot start, the page shall say so and open the text view; without JavaScript, it shall show the device name, the disclaimer, and a message that the page needs JavaScript. | US-06 | Given WebGL 2 is unavailable, when the page loads, then a notice explains that 3D is unavailable and the text view is shown; given JavaScript is disabled, then the fallback message appears. |

### 5.6 View options, tour, and links

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-27 | The visitor shall be able to orbit, zoom, choose Front, Rear, Top, Side, or Auto camera views, show or hide labels, and isolate the selected part. Auto frames the current stage and selection automatically. | US-09 | Given a selected part, when Isolate is on, then other parts are hidden or faded and the panel stays open; when Isolate is off, then all parts return; given Auto, when the stage or selection changes, then the camera reframes to show it. |
| FR-28 | The guided tour follows the seven data-defined stages, starting and ending at the upright desktop with both AMD marks visible. | US-10 | Explicit Start first restores the assembled Auto view; explicit Stop reassembles and parks there without automatic restart. Ordinary pointer/keyboard takeover stays at the rendered pose, eligible to resume after 25 seconds except while reading a panel, schematic, dialog or text view. A deep link does not auto-start. With reduced motion there is no automatic start or resumption. |
| FR-29 | The page address shall carry the current stage and selected part without adding browser history entries, and a "Copy link" control shall copy it. | US-11 | Given stage 5 with the memory packages selected, when the copied link is opened elsewhere, then stage 5 opens with that part selected and the tour stopped; given an unknown stage or part in a link, then stage 0 opens with a short notice; given the browser blocks copying, when Copy link is used, then the link is shown selected for manual copying; given several stage changes, when Back is pressed, then the browser returns to the previous page. |
| FR-30 | A "Fan animation" toggle, off when the page loads, shall spin the two fan rotors and say it is animation only. | US-12 | Given the page has loaded, then the toggle is off; given the toggle is on, when the fans spin, then the label reads "Animation only - not airflow or fan speed". |

### 5.7 Device data and publishing

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-31 | All parts, stages, facts, connections, sources, and tour steps shall come from one device data definition structured as in section 7. | US-08 | Given a fact changed in the data, when the page is rebuilt, then every panel, list, and tour caption that shows it changes too. |
| FR-32 | Publishing shall stop when the device data is invalid, and warn when sources are due for a recheck. | US-08 | Given a missing provenance label, a reference to an unknown source, part, fact, or stage, a duplicate id, a derived fact without a calculation, an "AMD specification" or "From Max+ 395 teardown" item without a source, an "AMD specification" item citing only sources that cover the Max+ 395, a part that no stage reveals, a fact that nothing references, or tour steps that miss a stage, when the build runs, then it fails with a message naming the item and field; given a source last checked more than 30 days before the build, then the build warns but does not fail. |
| FR-33 | Every part shall have a role from section 7.3 and its connections defined, even though v0.4 does not animate them. | US-08 | Given the device data, when it is validated, then every part has a role, and every connection names two existing parts and what flows between them. |

### 5.8 Underside orientation and architecture schematics (revision 3)

| ID | Requirement | Story | Acceptance criteria |
| --- | --- | --- | --- |
| FR-34 | Explain the change of orientation **before** the bench turns, and retain the cue in the cover and storage views. | US-02, US-05 | At stages 0, 1 and 2, “Underside view — cover and SSD” explains that the Max+ 395 reference has four cover screws below the magnetic feet and the M.2 SSD behind the bottom cover (S-04). The turn is for visibility, not a required PRO 495 service procedure. Reduced-motion and text visitors get the same explanation. |
| FR-35 | At stage 6, **Inside this block** opens a functional schematic for the selected NPU, CPU, GPU or I/O die/memory controller. | US-04, US-05, US-06 | Each view has selectable named blocks and directional connections. Selecting a representative AI Engine tile opens its internal view. Back or Escape returns from the tile to the array; Close returns directly to the bench. No navigation inside a schematic changes the physical stage or selection. Existing links keep their meanings; there is no stage 7. |
| FR-36 | Keep SKU facts, architecture-family roles and illustrative paths distinct. | US-04, US-05 | Label the diagrams “Architecture schematic,” not die photos, CAD, removable parts or exact routing. Cite the applicable AMD references. Unknown PRO 495 NPU tile count and positions remain unknown; repeated marks are not counts. See section 6.7 for required detail. |
| FR-37 | Include one **static, illustrative NPU-targeted matrix multiply** using stable node and directed edge IDs. | US-04, US-08 | Trace weights and inputs from shared board RAM through transfer and tile-local storage to vector multiply/accumulate and an output buffer. Distinguish the control and data paths. Do not light up an NPU for a generic model or introduce timers, utilization, a simulated signal or a device connection. A later simulator may address these IDs without depending on drawing coordinates. |
| FR-38 | Give each schematic a keyboard-, phone- and text-accessible equivalent. | US-06, US-08 | A visitor can inspect a block, identify what enters or leaves it, find the source and return to the opener. Without WebGL, Text view exposes all nodes, directed edges, evidence and the same ordered example; the tour must not advance behind a schematic. Unknown endpoints, duplicate IDs and a broken example path fail the build. |

## 6. Screens / interface

### 6.1 Client device page (`/client/`)

- **Purpose:** explore the Halo in 3D and learn what each part does.
- **Key elements:** header with device, configuration, and category; 3D view; stage
  controls and caption; parts list; part panel; view options (camera, Labels, Isolate,
  Fan animation); tour control; Copy link; Sources; About; short disclaimer; switch to the
  text view.
- **Actions available:** FR-07 to FR-13 and FR-23 to FR-30.
- **Loading state:** the device name and "Loading 3D view" appear first; after 10 seconds
  without a scene, a link to the text view appears.
- **Empty state:** there is no visitor data. With no part selected, the panel area shows
  the stage caption and "Select a part to see what it does". Device data with no parts
  cannot be published (FR-32), so visitors never see an empty device.
- **Error state:** 3D unavailable (FR-26); invalid link (FR-29). Source links open in a
  new tab, so an unavailable source site never breaks the page.

### 6.2 Teardown stages

Provenance applies to what each stage shows; see section 7.4 for every part.

| # | Stage | What the visitor sees | Provenance |
| --- | --- | --- | --- |
| 0 | Assembled | A closed 150 x 150 x 45.4 mm desktop, feet down. The home camera shows its top and front wordmarks. Rear view shows 3 USB-C data, 1 USB-C power input, 10 Gb Ethernet and HDMI 2.1b. | Size and port types: AMD specification. Rear connectivity: S-07. Exterior finish: S-08. Fine spacing and bench poses are illustrative. |
| 1 | Cover off | Magnetic feet removed, four screws out, metal cover lifted away | From Max+ 395 teardown |
| 2 | Storage | The 2 TB M.2 SSD in its slot, lifting out | Capacity and type: AMD specification. Position: From Max+ 395 teardown |
| 3 | Internal unit out | The board visible behind the SSD, its rear jacks, fans and cooler lift as one carrier. The case stays on the desk. The unit clears the rim before turning and moving aside; closing retraces this path before the SSD, cover and feet seat. | Assembly based on Max+ 395 teardown; poses, paths, clearances and cable shapes Illustrative, not service guidance |
| 4 | Cooling | Two fans and the cooling assembly separated from the board; the CR2032 coin cell | Battery type: AMD specification. Everything else: From Max+ 395 teardown |
| 5 | Processor and memory | Thermal interface removed; the processor package surrounded by memory packages | Package and memory specifications: AMD specification. Memory package arrangement: From Max+ 395 teardown; count and density for the PRO 495: Unknown |
| 6 | Inside the processor | Role map: two CPU dies and one I/O die (the central die) with GPU, NPU, and memory controller regions | Die count and the name "I/O die": AMD specification. Arrangement and roles: From Max+ 395 teardown. Region shapes: Illustrative |

### 6.3 Part panel

- **Purpose:** explain one part.
- **Key elements:** name; role; what it does; key facts with provenance labels;
  "Connects to" lines that say what flows (data, power, heat, display), with their facts;
  serviceability fact when sourced; source links. The processor and memory panels add the unified-memory
  explanation (FR-14).
- **Actions available:** follow a source link; select a connected part; isolate; close.
- **Empty state:** a part without facts shows its description and provenance only.
- **Error state:** none at runtime; incomplete data fails the build (FR-32).

### 6.4 Text view

- **Purpose:** the full content without 3D, for screen readers, low-power devices, and
  failed 3D.
- **Key elements:** stages in order with captions and notices; parts with descriptions,
  facts, connections, and provenance; the Sources list; the disclaimer.
- **Actions available:** jump to a stage or part; switch back to 3D when available.
- **Empty and error states:** none; content comes from the validated data.

### 6.5 Sources and About panels

- **Sources:** each source with title, publisher, link, date checked, and configuration
  covered (FR-18).
- **About:** what the page is, the full disclaimer (FR-03), the meaning of each
  provenance label (section 7.2), a note that drawn connection paths are simplified, and
  the page version, starting at v0.4.
- **Empty and error states:** none; both come from the validated data.

### 6.6 Phone layout

Below 768 CSS pixels, FR-25 applies. The panel opens as a sheet over the lower part of
the screen; the 3D view stays visible above it.

### 6.7 Inside this block

| Entry in the existing stage-six role map | What the schematic teaches |
| --- | --- |
| XDNA 2 NPU | An array of connected AI Engine tiles; open **one representative tile** to inspect its scalar processor, vector processor, program memory and local data memory. DMA moves data; tile links carry streams. A worked dot product shows where one matrix output entry comes from. The output buffer is a logical allocation, not an extra silicon unit. |
| Zen 5 CPU dies | Start from the 16-core product and inspect one core: fetch/decode, integer and vector execution, load/store, private L1/L2 and L3 shared by a group of cores. Product cache capacities are totals, not per-core allocations. |
| Radeon 8065S GPU | Start from the 40-CU product and inspect one representative compute unit: a wave of threads, parallel execution lanes, vector registers and workgroup-local data share (LDS). Neither the registers nor LDS are the shared system RAM. |
| I/O die / memory controller | Follow a compute block's **read request** through the package interconnect and controller to LPDDR5x **on the board**, then follow **returned data** in the opposite direction. This is a cache-miss example, not a compulsory path for every access. |

The device data owns a graph of stable node IDs (each tied to a physical parent),
directed edge IDs with a named payload, and schematic views that reference them.
The same board-memory node is reused across views. The tile example is an ordered,
connected sequence of those edge IDs, not a second hand-written graph.

## 7. Data model

### 7.1 Entities

#### Entity: `Device`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| id | string | yes | `amd-ryzen-ai-halo-pro-495` |
| name | string | yes | "AMD Ryzen AI Halo" |
| configuration | string | yes | "Ryzen AI Max+ PRO 495, 192 GB" |
| category | string | yes | "Client AI devices" |
| summary | text | yes | header and About text |
| disclaimerShort | text | yes | always visible (FR-03) |
| disclaimerFull | text | yes | shown in About (FR-03) |
| version | string | yes | page version shown in About, starting at `v0.4` |
| factIds | ordered list of Fact ids | yes | device-level facts such as size, weight, and power |

#### Entity: `Source`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| id | string | yes | unique, such as `S-02` |
| title | string | yes | |
| publisher | string | yes | such as AMD or TechPowerUp |
| url | string | yes | |
| checkedOn | date | yes | last date a person confirmed the content |
| covers | enum | yes | `PRO 495`, `Max+ 395`, `Both`, or `Architecture family` (not SKU-specific) |

#### Entity: `Fact`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| id | string | yes | unique |
| label | string | yes | such as "Memory bandwidth" |
| value | string | yes | as displayed, with units |
| provenance | enum | yes | section 7.2 |
| sourceIds | list of Source ids | conditional | required for "AMD specification" and "From Max+ 395 teardown"; a "Derived" fact relies on its inputs' sources |
| calculation | text and input Fact ids | conditional | required for "Derived" (FR-20) |
| checkedOn | UTC calendar date | no | Date of an evidence recheck, shown with the fact. For “Unknown”, the links identify sources checked, not proof of a physical layout. |
| upTo | boolean | no | true for vendor maximum figures (FR-22) |

Facts are attached through the ordered `factIds` lists on the Device, Parts, and
Connections, which also set display order. One fact may appear in several panels.

#### Entity: `Part`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| id | string | yes | unique, such as `memory-packages` |
| name | string | yes | |
| role | enum | yes | section 7.3 |
| parentId | Part id | no | regions inside the I/O die (FR-15) |
| count | number | yes | how many are drawn |
| countProvenance | enum | yes | section 7.2 |
| positionProvenance | enum | yes | section 7.2 |
| description | text | yes | what it does, one to three sentences, without figures |
| explanation | text with Fact references | no | architecture explanation (FR-14); every figure is a reference to a Fact, so it shows that fact's provenance |
| serviceabilityFactId | Fact id | no | only when a source states it (FR-12) |
| factIds | ordered list of Fact ids | no | |
| sourceIds | list of Source ids | conditional | required when either provenance is "AMD specification" or "From Max+ 395 teardown" |

A part's first stage, used by FR-13, is the lowest stage whose `revealIds` include it.

#### Entity: `Connection`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| id | string | yes | unique |
| fromId, toId | Part ids | yes | two different existing parts |
| carries | enum | yes | `data`, `power`, `heat`, or `display` |
| description | text | yes | shown in panels, without figures, such as "Memory interface" |
| provenance | enum | yes | section 7.2; whether the link exists. Drawn paths are always simplified |
| factIds | ordered list of Fact ids | no | figures for the link, such as width and bandwidth |
| sourceIds | list of Source ids | conditional | as for Fact |

#### Entity: `Stage`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| index | number | yes | 0 to 6 |
| name | string | yes | |
| caption | text | yes | one sentence |
| revealIds | list of Part ids | yes | parts that appear or separate |
| notice | text | no | FR-10 |

#### Entity: `TourStep`

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| order | number | yes | |
| stage | Stage index | yes | |
| partId | Part id | no | part to select |
| seconds | number | yes | time on this step |
| returnSeconds | number | final step only | Guided reassembly time at 1×, separate from the final reading pause. The Halo returns through the existing stage poses over 10 seconds. |

**Relationships:** a Device has many Parts, Stages, Facts, Connections, Sources, and
TourSteps. A Part may belong to a parent Part. The Device, Parts, and Connections list the
Facts they show; a Fact cites Sources or, if derived, other Facts. A Connection links two
Parts. A Stage reveals Parts. A TourStep points to a
Stage and optionally a Part.

**Retention / deletion:** no visitor data is collected or stored; page state lives only in
the address (FR-29). Device data lives in the repository, with history in git.

### 7.2 Provenance levels

| Label | Meaning | Source required |
| --- | --- | --- |
| AMD specification | Stated by AMD for the PRO 495 Halo or the PRO 495 processor | Yes |
| AMD architecture reference | A documented function in an AMD architecture family; not proof of PRO 495 floorplan, count or placement | Yes, family reference |
| From Max+ 395 teardown | Seen in TechPowerUp's teardown of the Max+ 395 Halo; not confirmed for the PRO 495 | Yes |
| Derived | Calculated from other facts; the calculation is shown | The inputs' sources |
| Illustrative | Drawn to aid understanding; no source | No |
| Unknown | Not known for the PRO 495; stated in text only | No |

### 7.3 Part roles

Each part has exactly one role: `enclosure`, `fastener`, `board`, `storage`, `memory`,
`package`, `cpu`, `io-die`, `gpu`, `npu`, `memory-controller`, `network`, `io`, `power`,
`cooling`, `battery`. `io-die` is AMD's name for the central die; `gpu`, `npu`, and
`memory-controller` are regions inside it. The roles `cpu`, `gpu`, `npu`, `memory`,
`storage`, `network`, `power`, and `cooling` match the model-work roles in concept
section 4.4.

### 7.4 PRO 495 parts inventory

Initial T-005 inventory: 2026-12-12. T-015 hardware-evidence recheck: 2026-12-13.

| Part | Role | Drawn | PRO 495 status | Sources |
| --- | --- | --- | --- | --- |
| Enclosure, 150 x 150 x 45.4 mm, under 1.2 kg | enclosure | 1 | AMD specification | S-02 |
| Magnetic feet | fastener | 4 | From Max+ 395 teardown; count Illustrative | S-04 |
| Cover screws | fastener | 4 | From Max+ 395 teardown | S-04 |
| Metal cover | enclosure | 1 | From Max+ 395 teardown | S-04 |
| Ports: 3 USB-C, 1 USB-C power input, 10 Gb Ethernet, HDMI 2.1b | io, network, power | 6 | Types and counts: AMD specification. All ports are on the rear; check the labeled diagram for relative placement. Unsourced geometry remains illustrative. | S-02, S-07 |
| M.2 SSD, 2 TB, self-encrypting | storage | 1 | Capacity and type: AMD specification. Position: From Max+ 395 teardown. Brand: not shown (FR-21) | S-02, S-04 |
| Board, connectors on the underside | board | 1 | From Max+ 395 teardown | S-04 |
| Baseplate | enclosure | 1 | From Max+ 395 teardown | S-04 |
| Wi-Fi 7 and Bluetooth 5.4 module | network | 1 | Standards: AMD specification. Position: From Max+ 395 teardown | S-02, S-04 |
| Internal cables (ribbon, power button, light, fan, antenna) | io | simplified | From Max+ 395 teardown; shapes Illustrative | S-04 |
| Cooling assembly with thermal pads | cooling | 1 | From Max+ 395 teardown. Processor TDP in this system, 120 W: AMD specification | S-02, S-04 |
| Fans | cooling | 2 | From Max+ 395 teardown | S-04 |
| Coin cell, CR2032 | battery | 1 | Type: AMD specification. Position: From Max+ 395 teardown | S-02, S-04 |
| Thermal interface (a foil on the Max+ 395 unit) | cooling | 1 | From Max+ 395 teardown; material Unknown for the PRO 495 | S-04 |
| Processor package, three dies, TSMC 4 nm | package | 1 | AMD specification (die count also 3 on the Max+ 395) | S-03, S-06 |
| CPU dies, 16 Zen 5 cores and 32 threads in total | cpu | 2 | Cores and threads: AMD specification. Two dies: From Max+ 395 teardown. Eight cores per die: Derived | S-02, S-04 |
| I/O die (the central die) with GPU (Radeon 8065S, 40 CUs, RDNA 3.5), NPU (XDNA 2, up to 55 TOPS), and memory controller | io-die; regions gpu, npu, memory-controller | 1 die, 3 regions | Name "I/O die" and specifications: AMD specification. GPU, NPU, and memory controller on this die: From Max+ 395 teardown. Region shapes: Illustrative | S-02, S-03, S-04 |
| Memory packages, 192 GB LPDDR5x-8533 in total, 256-bit, 273 GB/s | memory | 8 | Capacity, speed, width, bandwidth: AMD specification. Arrangement: From Max+ 395 teardown (eight 128 Gbit packages). Count and density: Unknown (OQ-03) | S-02, S-03, S-04 |
| External power adapter | power | not drawn | AMD lists USB-C power input only; the adapter is unspecified | S-02 |

Rows naming several items become one part per item and role: the ports are four parts
(three USB-C ports, `io`; the USB-C power input, `power`; Ethernet, `network`; HDMI, `io`),
and the I/O die is one `io-die` part with three child region parts.

**T-015 result — count and density still unknown (2026-12-13).** For the exact Halo,
S-02 lists **192 GB LPDDR5x-8533** and S-03 lists the **256-bit** memory interface;
the processor's three-die count is not a DRAM package count. AMD's
[192 GB launch overview](https://www.amd.com/en/blogs/2026/meet-the-next-amd-ryzen-ai-halo.html)
and the [PRO 495 retail configuration](https://www.microcenter.com/product/717068/amd-ryzen-ai-halo-developer-platform-with-ryzen-ai-max-pro-495-processor-linux-os)
also report capacity, not board-level package density or count. The board and package
markings in S-04 are for the **128 GB Max+ 395**: eight 128 Gbit packages. A targeted
search for teardown/PCB or package markings on the 192 GB AMD-branded PRO 495
did not establish a matching board. Do not divide 192 GB by eight, transfer a
different vendor's board layout, or treat a product listing as a teardown. Reopen
OQ-03 on an identifiable PRO 495 board photo with readable markings or a board BOM.

**Sources** (initial inventory checked 2026-12-12; architecture references checked 2026-12-13):

| ID | Source | Covers |
| --- | --- | --- |
| S-01 | [AMD Ryzen AI Halo overview](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo.html) | Both |
| S-02 | [AMD Ryzen AI Halo with Ryzen AI Max+ PRO 495](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-pro-495.html) | PRO 495 |
| S-03 | [AMD Ryzen AI Max+ PRO 495 processor](https://www.amd.com/en/products/processors/laptop/ryzen-pro/ai-max-pro-400-series/amd-ryzen-ai-max-plus-pro-495.html) | PRO 495 |
| S-04 | [TechPowerUp: AMD Ryzen AI Halo review, teardown page](https://www.techpowerup.com/review/amd-ryzen-ai-max-395-strix-halo-mini-pc/3.html) | Max+ 395 |
| S-05 | [AMD Ryzen AI Halo with Ryzen AI Max+ 395](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html) | Max+ 395 |
| S-06 | [AMD Ryzen AI Max+ 395 processor](https://www.amd.com/en/products/processors/laptop/ryzen/ai-300-series/amd-ryzen-ai-max-plus-395.html) | Max+ 395 |
| S-07 | [AMD Ryzen AI Halo user guide, System Overview](https://developer.amd.com/playbooks/user-guide/) | Both; guide does not distinguish configuration-specific geometry |
| S-08 | [TechPowerUp: exterior photos](https://www.techpowerup.com/review/amd-ryzen-ai-max-395-strix-halo-mini-pc/2.html) | Max+ 395 |
| S-09 | [AMD XDNA architecture: Inside the Tile](https://www.amd.com/en/technologies/xdna.html) | Architecture family; tile functions, memories, transfers and interconnect |
| S-10 | [AMD GPUOpen: RDNA Performance Guide](https://gpuopen.com/learn/rdna-performance-guide/) | Architecture family; waves, registers and LDS |
| S-11 | [AMD Zen core architecture, Zen 5 tab and architecture white paper](https://www.amd.com/en/technologies/zen-core.html) | Architecture family; representative core and cache hierarchy |

S-05 and S-06 show what the two configurations share: the same chassis, ports, TDP, three
dies, 256-bit memory interface, and 40 GPU compute units. They support carrying the
Max+ 395 teardown over, not PRO 495 facts.

### 7.5 Initial connections

| From | To | Carries | Description | Link provenance | Facts shown |
| --- | --- | --- | --- | --- | --- |
| Memory packages | Memory controller | data | Memory interface | AMD specification | 256-bit; LPDDR5x-8533; 273 GB/s (all AMD specification) |
| CPU dies | I/O die | data | Die-to-die link on the package | From Max+ 395 teardown | - |
| SSD | I/O die | data | Storage link (M.2 NVMe on the Max+ 395 unit) | From Max+ 395 teardown | Processor PCIe version 4.0 (AMD specification) |
| Ethernet port, Wi-Fi module, USB-C ports | I/O die | data | Through the board | Illustrative | - |
| HDMI port | GPU | display | Through the board | Illustrative | - |
| USB-C power input | Board | power | System power in | AMD specification | - |
| Processor package | Cooling assembly | heat | Through the thermal interface to the fan-cooled assembly | From Max+ 395 teardown | Processor TDP in this system, 120 W (AMD specification) |
| Coin cell | Board | power | Keeps firmware settings when unplugged | From Max+ 395 teardown | Battery type CR2032 (AMD specification) |

A row naming several parts defines one connection per part.

## 8. Business rules and edge cases

- **Source precedence:** AMD statements about the PRO 495 override every other source.
  Facts about the Max+ 395 are never shown as PRO 495 facts.
- **Rechecking:** before each publish, recheck any source checked more than 30 days
  earlier; the build warns about them (FR-32). If a source no longer supports a fact,
  relabel or remove the fact.
- **Vendor figures:** "up to" figures keep their wording; model-size claims and product
  comparisons are not shown (FR-22).
- **Input during animation:** a new stage or selection takes effect at once and replaces
  the current animation target.
- **Links:** unknown address parameters are ignored, including rack risk parameters; an
  invalid stage or part falls back to stage 0 (FR-29). Part ids and stage numbers stay
  stable once published, because shared links contain them.
- **No runtime services:** after loading, the page makes no network requests unless a
  visitor follows a source link.
- **Color:** selection, highlights, labels, and notices use the page accent, never red,
  which stays reserved for risk across the codebase. Nothing relies on color alone.
- **Duplicates:** duplicate ids fail validation (FR-32).
- **Tour loop (FR-28):** Keep all seven opening stops and their four-second reading times at 1×. After the stage-six pause, return through 5 → 4 → 3 → 2 → 1 → 0 in ten seconds (12 / 1.2). Each beat at 1× has one second of motion and about two-thirds of a second seated. Start's opening stop, loop arrival and explicit Stop all show the fully assembled, feet-down desktop from the same front/top Auto camera. An explicit Stop partway through starts from the rendered pose, not the next stage target; during an existing return it changes only what happens on arrival. Reduced motion parks directly on explicit Start/Stop and uses discrete poses on a guided loop. The speed slider and independent manual controls remain available.
- **Visibility (FR-07):** `firstStage` is when a part becomes individually inspectable, not when it starts to exist. The housing, cover, cooler and populated board occlude already-mounted parts. Only the illustrative cutaway through the package surface and focus treatment change opacity; die roles do not explode off the substrate.

## 9. Non-functional requirements

| Category | Requirement |
| --- | --- |
| Performance | The published page is at most 1 MB, per `SKILL.md`. On the reference integrated-graphics laptop named in `PLAN.md` (OQ-02), over a 10 Mbit/s connection, the assembled device appears within 3 seconds, and orbiting holds a median of at least 30 frames per second at the default quality. |
| Accessibility | WCAG 2.1 AA for all page text and controls: contrast, visible focus, accessible names, and keyboard operation. A full text equivalent (FR-23). Nothing conveyed by color alone. Reduced motion respected, and the tour can be stopped (FR-09, FR-28). |
| Devices / browsers | Current and previous major versions of Chrome, Edge, Firefox, and Safari on desktop; Safari on iOS and Chrome on Android; screens from 360 CSS pixels wide. |
| Privacy | No cookies, browser storage, analytics, trackers, or third-party requests; no personal data. |
| Security | Static page with no secrets. Address parameters are the only input and are checked against known ids. Source links open in a new tab without passing the opener. |
| Cost | Free: GitHub Pages and the repository's existing tooling. |
| Availability | Best effort, static hosting. |
| Maintainability | One device data definition (FR-31) with build-time validation (FR-32). |
| Legal | Trademark and non-affiliation notice (FR-03). No third-party photos or text copied; sources are linked. |

## 10. External dependencies

| Service | Used for | Account needed | Cost | Fallback if unavailable |
| --- | --- | --- | --- | --- |
| GitHub (repository and Pages) | Source and hosting | Yes, existing | Free | None; the page is unavailable |
| AMD product pages and user guide | Specifications and port layout (S-01 to S-03, S-05 to S-07) | No | Free | Keep last-checked values with their dates |
| TechPowerUp teardown | Internal layout reference (S-04) | No | Free | Keep last-checked descriptions; the link may break |
| Visitor's browser with WebGL 2 | 3D view | No | Free | Text view (FR-26) |

## 11. Definition of done (for v0.4)

- [ ] All Must stories implemented and demonstrated
- [x] Candidate published at `/client/`, with `/` and `/lenovo-live.html` unchanged and rack tests passing (not M4 sign-off)
- [ ] Concept success criteria met: learning, navigation, evidence honesty, and category
  separation (the mockup criteria belong to its later iteration)
- [x] Candidate device data validation passes, and all nine displayed source records were checked within 30 days of publishing (recheck again for release)
- [x] README explains the client page, where its data lives, and how to update sources
- [ ] No secrets, trackers, or third-party requests
- [ ] A person who has never seen it can complete the happy path unaided

## 12. Open questions carried forward

| ID | Question | Owner | Needed by |
| --- | --- | --- | --- |
| OQ-01 | Resolved in part: [AMD's user guide](https://developer.amd.com/playbooks/user-guide/) states that all connectivity is on the rear and provides labeled front and rear diagrams. Verify exact relative positions against the diagram when modeling; label any unsupported detail illustrative. | Maintainer | Before building stage 0 |
| OQ-02 | Which integrated-graphics laptop is the performance reference, and what quality levels are needed? | Maintainer | `PLAN.md` |
| OQ-03 | PRO 495 memory package count/density and other unconfirmed internal differences remain unknown. T-015 completed a dated recheck (section 7.4); this does not resolve the hardware question. | Maintainer | Recheck when matching evidence appears or a source is due for review |
| OQ-04 | What implementation timebox and weekly availability apply? No features are to be cut; adjust the schedule or seek another decision if capacity is insufficient. | Maintainer | Plan review |
| OQ-05 | Where will the master hub live, and how will rack links be preserved? | Maintainer | Backlog T-050, after v0.4 |

---

## Reviewer sign-off

Review with the
[startup guide review checklist](https://github.com/Ethical-Tech-CoLab/project-startup-guide/blob/main/templates/REVIEW-CHECKLIST.md).

**Decisions recorded 2026-12-12:** @yorkerhodes3 directed that the teardown continue
past the SSD through stages 3-6 with the existing notice; AMD imagery and the user manual
may be used as port references, and an additional scan found AMD's labeled user guide
(S-07); and no features should be cut. The request to proceed authorizes planning.

- [ ] Every `Must` story has at least one functional requirement
- [ ] Every functional requirement has testable acceptance criteria
- [ ] The data model covers everything the screens display
- [ ] Empty states, error states, and edge cases are specified
- [ ] Non-functional requirements are realistic for the time and budget available
- [ ] Nothing here contradicts the approved `CONCEPT-IDEA.md`
- [ ] Scope still fits the stated constraints, or the cuts are named

**Verdict:** Approved by @yorkerhodes3 on 2026-12-12, with review decisions recorded above.

**2026-12-13 addendum:** The maintainer requested that the underside cue, four
stage-six drill-downs and static NPU example be specified, planned and built.
This authorizes FR-34 to FR-38; it does not sign off release qualification or
bring the deferred signal simulator or physical telemetry into scope.

**Reviewer notes:** The reviewer supplied the three decisions, requested planning,
and subsequently stated "specification approved." The checklist remains unchecked
where individual checks were not explicitly attested. Timebox, performance reference,
and PRO 495-specific internals remain open.
