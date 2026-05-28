# Science Flashcards for Cora — Design

**Date:** 2026-05-28
**Status:** Design v1 — ready for spec review, then implementation planning
**Source content:** `C:\Users\akami\Downloads\Final Study Guide KEY.md` (text) and `…KEY.pdf` (with diagrams)
**For:** Cora's middle-school science final exam (Scientific Method · Cells · Body Systems · Genetics)

---

## 1. Context & goal

Cora has a science final and an 84-item study guide. Of those, 9 items are diagram or Venn-sort exercises and the rest are text Q&A. She wants to study on her phone (iPhone) and laptop.

**Goal:** A single web app at a public URL she can bookmark on her iPhone home screen, that lets her drill every item from the study guide — text recall *and* diagram labeling — with light progress tracking so she sees what she's mastered and what still needs work.

**Non-goals:**
- Not a general-purpose study platform; this is a single-deck app for one exam.
- No accounts, no backend, no payments, no notifications.
- No multi-user / multi-deck support.
- No spaced repetition that survives across months (a session-local "missed cards return soon" suffices for a single-exam push).

---

## 2. Audience & personalization

- **User:** Cora (single user — her name appears in the header).
- **Device:** Primarily iPhone (Safari); also her laptop. Mobile-first layout, but desktop is a first-class target.
- **Tone:** Friendly, not babyish. Light celebration ("Nice — 8 mastered today") but no streaks, no daily nags, no badges.
- **Visual identity:** **Key West beachy palette** — turquoise/aqua primary, coral accent, soft sand neutral, palm green for "correct," sunset peach for warnings. Light mode by default; respects `prefers-color-scheme` for dark mode.

---

## 3. Scope: what becomes a card

The study guide has 84 numbered items. Every item ships as some exercise type — nothing is silently dropped. The `Resulting cards` column reflects the actual count after expansions (item #9 splits into 8 cards per §3 content rules).

| Item # | Type | Resulting cards | Becomes |
|---|---|---|---|
| 1–8, 10 | Define / explain | 9 | Text flashcards (Scientific Method topic) |
| 9 | Steps of the scientific method | 8 | Text flashcards (one per step + one summary card) |
| 11–28 | Define organelle | 18 | Text flashcards (Cells topic) |
| 29 | Venn sort: prokaryote / both / eukaryote organelles | 1 | **Sort exercise** (drag-and-drop) |
| 30 | Venn sort: plant / both / animal organelles | 1 | **Sort exercise** (drag-and-drop) |
| 31 | Label plant cell | 1 | **Label exercise** (type-in hotspots) |
| 32 | Three parts of cell theory | 1 | Text flashcard |
| 33 | Label animal cell | 1 | **Label exercise** (type-in hotspots) |
| 34–35 | Define / explain | 2 | Text flashcards |
| 36–60 | Body system + organ functions | 25 | Text flashcards (Body Systems topic) |
| 61 | Label skin layers | 1 | **Label exercise** (3 labels: Epidermis, Dermis, Subcutaneous Fat) |
| 62 | Label digestive system | 1 | **Label exercise** (label set TBD from PDF inspection) |
| 63 | Label respiratory system | 1 | **Label exercise** (label set TBD from PDF inspection) |
| 64 | Label excretory system | 1 | **Label exercise** (label set TBD from PDF inspection) |
| 65 | Label skeleton | 1 | **Label exercise** (only Ribs + Vertebrae appear in the answer text; suspicious — full label set TBD from PDF inspection) |
| 66–76 | Punnett-square monohybrid crosses | 11 | Text flashcards, "Cross X × Y → ratios?" Q, genotype + phenotype ratios A |
| 77–84 | Genetics definitions / examples | 8 | Text flashcards (Genetics topic) |

**Totals:** 82 text flashcards · 7 label exercises · 2 sort exercises = **91 exercises across 4 topics.**

### Card content rules

- **Definitions:** Q = "Define: *term*"; A = the answer verbatim from the key, stripped of markdown asterisks.
- **Organelles:** Q = the organelle name; A = the full description including "Found in…" prefix (it carries the prokaryote/eukaryote/plant/animal location info she'll be tested on).
- **Scientific method steps (#9):** Each of the 7 steps becomes its own card, e.g., Q = "What is step 3 of the scientific method?" A = the description. Plus one "summary" card listing all 7 step names in order.
- **Body systems (#36):** Becomes one card "List all 11 organ systems" with all 11 in the answer, *plus* the individual function cards #37–47 stay separate.
- **Punnett crosses:** Q = "Cross *Gg × gg* (green/yellow pea). What are the genotype and phenotype ratios?" A = the ratios. The 2×2 grid is intentionally not rendered — working it in her head is the point.
- **Genetics examples (#82–84):** "Write three examples of a homozygous dominant genotype." Test mode accepts any 3 valid pairs (e.g., BB / TT / RR — flexible matching against the *pattern*, not the literal example).

---

## 4. Exercise types & interactions

### 4.1 Text flashcard (default mode for cards 1–28, 32, 34–60, 66–84)

- Big card centered, mobile-first.
- **Tap card** (or `Space`) to flip Q → A.
- **Swipe left / right arrow** for next; **swipe right / left arrow** for previous.
- Buttons below card: `Shuffle` · `Mark Known` · `Got it` · `Missed it`.
- Counter top-right: `12 / 47` (47 = filtered, not-marked-known).
- `Got it` / `Missed it` records to per-card score → drives within-session reordering (missed cards return in 3–5 positions) and cross-session weighting in the next-card picker.

### 4.2 Text test mode (toggle on any flashcard topic)

- Q displayed; text input below.
- Submit (`Enter` or button) → fuzzy-match against the answer.
- **Match algorithm:** lowercase both sides, strip punctuation, remove common stop words (`the`, `a`, `is`, `are`, `of`, `to`, `in`, `it`), then check that ≥70% of remaining content tokens from the answer appear in her response. Tune the threshold during dogfooding.
- Result shown: ✓ green / ✗ coral, with the full answer.
- **"Actually got it" override** — if fuzzy match is too strict, she can mark it correct manually; that overrides the score event.

### 4.3 Label exercise (cards 31, 33, 61–65)

- Background: the diagram image (PNG, hybrid sourcing — see §6).
- Overlay: numbered circular hotspots positioned by percentage coordinates.
- Two view toggle: **Study** (all labels visible with leader lines) ↔ **Quiz** (numbered hotspots, blank input under each).
- In Quiz: tap a numbered hotspot → input field focuses → she types the label → on blur or `Enter`, fuzzy-match check against that hotspot's answer.
- Per-hotspot ✓ / ✗ shown immediately; running score in header.
- "Show me" button per hotspot reveals the answer (records as missed).
- Bottom button: `Check all` → final score, list of misses, retry option.

### 4.4 Sort exercise (cards 29, 30)

- Diagram: Venn-diagram-style buckets (three for #29, three for #30 — overlapping circles drawn in SVG).
- Word bank at top: organelle terms as tappable chips.
- Drag chip into a bucket (touch + mouse).
- Each chip records correct bucket internally; result is checked on `Check answers` or as she places.
- Misplaced chips highlight coral; correct chips turn palm-green.
- Reshuffle / reset / show-me-the-answer controls.

---

## 5. Data model

### 5.1 Card / exercise JSON

```json
{
  "version": 1,
  "user": { "name": "Cora" },
  "topics": [
    { "id": "method",   "name": "Scientific Method" },
    { "id": "cells",    "name": "Cells & Cell Theory" },
    { "id": "body",     "name": "Human Body Systems" },
    { "id": "genetics", "name": "Genetics" }
  ],
  "exercises": [
    {
      "id": "card-001",
      "type": "flashcard",
      "topic": "method",
      "q": "Define: Independent variable",
      "a": "The variable being changed or manipulated by the experimenter.",
      "sourceItem": 1
    },
    {
      "id": "label-plant-cell",
      "type": "label",
      "topic": "cells",
      "title": "Label the plant cell",
      "image": "assets/plant-cell.png",
      "hotspots": [
        { "id": "h1", "x": 45, "y": 30, "answer": "Nucleus",      "alts": ["nucleus"] },
        { "id": "h2", "x": 62, "y": 28, "answer": "Nucleolus",    "alts": [] },
        { "id": "h3", "x": 80, "y": 55, "answer": "Chloroplast",  "alts": ["chloroplasts"] }
      ],
      "sourceItem": 31
    },
    {
      "id": "sort-pro-euk",
      "type": "sort",
      "topic": "cells",
      "title": "Sort by cell type",
      "buckets": [
        { "id": "pro",  "label": "Prokaryotic only" },
        { "id": "both", "label": "Both" },
        { "id": "euk",  "label": "Eukaryotic only" }
      ],
      "items": [
        { "label": "Cell membrane", "bucket": "both" },
        { "label": "Cytoplasm",     "bucket": "both" },
        { "label": "Nucleus",       "bucket": "euk" }
      ],
      "sourceItem": 29
    }
  ]
}
```

### 5.2 localStorage keys (per browser, no expiry — we'll provide a reset button)

| Key | Shape | Purpose |
|---|---|---|
| `sf:known` | `{ [exerciseId]: true }` | Cards she's marked mastered |
| `sf:scores` | `{ [exerciseId]: { correct: int, missed: int, lastSeen: ISO } }` | Drives next-card weighting |
| `sf:prefs` | `{ topic: "all" \| topicId, mode: "study" \| "test", showKnown: bool }` | UI state |
| `sf:session` | `{ startedAt: ISO, reviewed: int, mastered: int }` | Today's session summary |

### 5.3 Next-card selection

Within filtered (topic + not-known) set, weight `w = 1 + 2*missed - 0.5*correct + recencyBoost(lastSeen)`, sample weighted-random. Cards just answered are temporarily deprioritized for the next 3 positions to avoid back-to-back repeats. Missed cards are force-reinserted within 3–5 positions.

---

## 6. Diagrams: source & extraction

**Hybrid sourcing** (per the brainstorm decision):

- **Cell diagrams (#31, #33):** Use clean Wikimedia Commons SVG diagrams. Crisp, public-domain, retina-ready. Two candidates pre-identified during build:
  - Plant cell: `Plant_cell_structure.svg` (Wikimedia Commons, CC0 / public-domain candidates).
  - Animal cell: `Animal_cell_structure.svg` (same).
- **Anatomy diagrams (#61, #62, #63, #64, #65):** Extract from the PDF to exactly match her teacher's worksheets. Requires `poppler-utils` (`pdftoppm` + `pdfimages`) installed locally — these aren't on the machine yet.
- **Venn-sort backgrounds (#29, #30):** Draw inline as SVG (three overlapping circles), no image needed.

**Image extraction tooling (build-time, not runtime):**
- Install poppler-utils via Chocolatey: `choco install poppler` (operator already has Chocolatey per PATH).
- For each labeled diagram in the PDF, render the page to PNG at 200 DPI, manually crop the diagram area, save into `assets/`.
- For each diagram, identify the labels her worksheet expects (visible in the answer key in the PDF), then plot hotspot coordinates by inspection.

**Hotspot coordinate workflow:**
- Render the cropped diagram in a one-off HTML tool I'll build during implementation: drop image, click each labeled part, the tool prints out `{ x: %, y: %, answer: "" }` rows to paste into `cards.json`.
- This is the part most prone to error — the post-build verification step includes opening each diagram and confirming all hotspots land on the right anatomy.

---

## 7. App architecture

**Stack:** Vanilla HTML/CSS/JS. No framework, no build step, no bundler, no dependencies. Static files served by GitHub Pages.

**File layout:**
```
science-flashcards/
├── README.md
├── index.html              ← shell + topic nav + mode toggle
├── styles.css              ← Key West palette via CSS custom properties
├── app.js                  ← state, routing, exercise renderers
├── data/
│   └── cards.json          ← the deck (single source of truth)
├── assets/
│   ├── plant-cell.png
│   ├── animal-cell.png
│   ├── skin-layers.png
│   ├── digestive.png
│   ├── respiratory.png
│   ├── excretory.png
│   └── skeleton.png
├── tools/
│   └── hotspot-mapper.html ← internal build tool (not deployed)
├── specs/
│   └── 2026-05-28-science-flashcards-design.md   ← this doc
└── extract-notes.md        ← which study-guide items were transformed/skipped, for spot-checking
```

**Modules in `app.js`** (logical, not separate files since they're small):
- `state` — load/save localStorage, current session
- `picker` — weighted next-card selection
- `matcher` — fuzzy-match engine (shared by text test mode and label mode)
- `renderers` — one per exercise type (`flashcard`, `label`, `sort`)
- `nav` — topic filter, mode toggle, keyboard shortcuts

**Persistence:** localStorage only. iPhone Safari limit is ~5MB; the entire dataset including scores is ≪100KB.

**Routing:** Hash-based (`#/topic/cells/exercise/card-014`) so she can deep-link / share / bookmark.

---

## 8. UX flow

### Home screen
- Header: "Hey Cora" + today's date + topic chips.
- Below: large `Start studying` button → resumes wherever she left off, or starts fresh if new session.
- Stats strip: per-topic mastery bar (% marked-known).
- Settings gear → reset progress · toggle "include known cards" · about.

### Exercise screen
- Top bar: topic name · counter (`12 / 47`) · mode toggle (`Study` / `Test`) · settings.
- Center: the exercise (flashcard / label / sort, see §4).
- Bottom: action buttons appropriate to the current exercise type.

### End-of-session toast
After ~15 minutes idle or when she taps `Done for now`: "Nice — 12 reviewed, 5 newly mastered. Genetics is your weakest area; try that next time." (No popups unsolicited.)

---

## 9. Visual style: Key West beachy

CSS custom properties:
```css
:root {
  --color-bg:           #fbf7ef;  /* sand */
  --color-bg-card:      #ffffff;
  --color-primary:      #2eb6c8;  /* turquoise */
  --color-primary-dark: #1a8a99;
  --color-accent:       #ff8966;  /* coral */
  --color-success:      #58b368;  /* palm green */
  --color-warning:      #ffb084;  /* sunset peach */
  --color-text:         #1d3741;  /* deep teal-black */
  --color-text-muted:   #6b8a92;
  --shadow-card:        0 4px 16px rgba(29, 55, 65, 0.08);
}
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg:      #0f2329;
    --color-bg-card: #19323a;
    --color-text:    #e8f1f3;
    /* primary/accent stay the same — they read fine on dark */
  }
}
```

Typography: system font stack (`-apple-system, …`) for speed and platform-native feel. Card-face text bumped to 1.4rem on phones for readability without zooming.

Card flip: 0.4s CSS 3D transform. No other animations beyond standard transitions; no confetti, no popups.

---

## 10. Hosting & sharing

- **Repo:** New public GitHub repo `cora-science-flashcards` under your account. Public is fine — content is generic biology curriculum, no PII beyond Cora's first name in the header (her last name does not appear).
- **Pages:** GitHub Pages from the `main` branch root. URL pattern: `https://akamiller81.github.io/cora-science-flashcards/`.
- **Sharing to Cora:** You text her the link. She opens in iPhone Safari → tap Share → `Add to Home Screen` → it looks like a native app on her home screen (PWA-lite; we'll include the right meta tags + an apple-touch-icon).
- **Updates:** Push to `main` → Pages redeploys automatically. She'll just need to refresh the page (or close + reopen if she's added to Home Screen).

---

## 11. Build phases (high-level — full plan to follow from writing-plans skill)

1. **Card extraction:** Convert study guide MD into `cards.json`. Generate `extract-notes.md` listing every #N → exercise mapping for your spot-check. *Gate: you sign off on extraction.*
2. **App shell:** `index.html`, `styles.css`, `app.js` skeleton with topic nav and routing. Hardcoded sample card to validate render.
3. **Flashcard mode:** Flip, swipe, keyboard, shuffle, mark-known, counter, persistence.
4. **Test mode:** Text input, fuzzy matcher, ✓/✗ feedback, override.
5. **Diagram extraction:** Install poppler, extract PDF diagrams, source Wikimedia cell diagrams. Build the internal hotspot-mapper tool.
6. **Label exercise:** Render hotspots over image, study/quiz toggle, per-hotspot input + check, "Check all" summary.
7. **Sort exercise:** SVG Venn buckets, draggable chips (touch + mouse), correctness check.
8. **Stats + session summary:** Mastery bars, "today" summary.
9. **Polish:** Apple-touch-icon, meta tags for Add-to-Home-Screen, full keyboard map, accessibility pass (focus rings, ARIA on hotspots, sufficient contrast).
10. **iOS Safari test pass:** Real device test on her phone (or your iPhone if you have one).
11. **Ship:** Push, enable Pages, send link.

---

## 12. Open questions / known unknowns

- **Diagram label completeness:** The PDF answer key shows the *filled-in* diagrams, but I haven't rendered them yet (need poppler installed). The labels I'll quiz on are pulled from what's visibly labeled in her key — so step 5 (build phase) blocks on opening each diagram in the PDF and listing the labels. If a diagram in the PDF has more or fewer labels than expected (e.g., the skeleton showing only "Ribs" and "Vertebrae" in the answer text is suspicious — does her teacher want more?), you'll get that list in `extract-notes.md` for confirmation.
- **Genetics example cards (#82–84):** "Write three examples." Test-mode matching for this needs to validate *pattern* (two capitals / one capital + one lowercase / two lowercases), not literal letters. Doable but a one-off matcher branch.
- **Punnett card framing:** I'm framing these as "given parents, give ratios." If her teacher also asks "given offspring ratios, infer parents" — that's a different card type. Spec assumes the former only based on what's in the key.
- **Reset progress behavior:** Reset to factory or just reset session? Default: settings has both, with confirmation prompts.
- **Offline use:** PWA-lite (Add to Home Screen) gets us a phone-app feel; full Service Worker offline support is *out of scope* for v1 but could be a v1.1 addition if she's losing internet during study sessions.

---

## 13. Accessibility, privacy, cost

- **Accessibility:** WCAG AA contrast targets (the palette already passes for primary text). Keyboard-navigable. Hotspot inputs have `aria-label`s naming the part. No motion that violates `prefers-reduced-motion` (card flip degrades to crossfade).
- **Privacy:** Only data stored is Cora's name (you'll provide it; goes in the static HTML), her per-card scores (localStorage on her devices only — never leaves her browser). No analytics, no telemetry, no third-party scripts.
- **Cost:** $0. GitHub Pages free tier. Repo is public. No domains beyond `github.io`.
- **Maintenance:** Effectively zero. If her teacher updates the study guide, you push a new `cards.json`.
