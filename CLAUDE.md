# YSchool — handoff notes for Claude

## What this is
YSchool = game-style study web apps for **Yeon-Sung (연성)**, DJ's son. He plays them on his phone
on the train every morning. He loves **football and football trading cards**, so the apps
use football-card collecting as the reward system. He studies in the UK (KS3/GCSE), so the
app UI is **English with British spelling** (Aluminium, Caesium, Sulfur). DJ talks to Claude in Korean.

First subject: **Periodic Table → "Element Quest"**. More subjects are coming later; each one gets
its own folder next to `periodic-table/`, plus a link in `YSchool/index.html`.

## Where it lives
- Repo: `github.com/ilovecpu/YS` (branch `main`). The repo root is Yeon-Sung's existing football app
  (`index.html`, `fox.html`, `sw.js`, `manifest.json`). **Don't touch the root files.**
- Our work: `YSchool/`
  - `index.html`: YSchool hub (subject list)
  - `README.md`: user-facing description
  - `periodic-table/index.html`: the whole app (single file: HTML + CSS + JS, no build, no dependencies)
  - `periodic-table/manifest.json`, `sw.js`: PWA, works offline (cache name `ys-elements-v1`;
    bump it when you change files)
  - `periodic-table/icon-192.png`, `icon-512.png`
- Planned phone URL: `https://ilovecpu.github.io/YS/YSchool/periodic-table/`

## Open issues / TODO
1. **GitHub account.** DJ said to use the account registered with **ilovecpu1000@gmail.com** /
   "ilovecpu1000". The cloud session could only reach the `ilovecpu` account, so the work went to
   `ilovecpu/YS` (commit email is set to ilovecpu1000@gmail.com). Confirm with DJ whether
   `ilovecpu` IS his ilovecpu1000 account. If it's a different account, create a `YSchool` repo there
   and move the `YSchool/` folder into it (the folder becomes the repo root).
2. **GitHub Pages** probably isn't enabled on `ilovecpu/YS` (the URL returned an error). Enable it under
   Settings → Pages → Deploy from branch → `main` / `(root)`, then check the URL on a phone.
3. Next subjects: wait for DJ to say which ones. Reuse the same pattern (stages, quiz/test,
   spaced repetition, football cards and pack opening).

## Element Quest: how the code is organised (`periodic-table/index.html`)
- **Data:** `RAW` holds 118 elements as `Sym Name Mass` joined with `|`. Masses use current IUPAC
  values (V 50.942, Zn 65.38, Ge 72.630, Se 78.971, Mo 95.95, Yb 173.05, Mt [278]).
  Category sets are in `CATS`; lanthanides/actinides are computed. Each element gets
  `{z,sym,name,mass,cat,period,group,r,c,hint}`; `r,c` is its position in the display grid
  (lanthanides in row 9 and actinides in row 10, both starting at column 4, matching DJ's poster).
  `HINTS` holds one-line memory hints (including the Latin origins of symbols like Na/K/Fe/Cu/Ag/Sn/Sb/W/Au/Hg/Pb).
  Groups are shown GCSE-style: noble gases = "Group 0", groups 13–18 = "Group 3–7".
- **Stages (`STAGES`, 10 of them):** Rows 1–2 · Row 3 + K, Ca · Groups 1/2/7/0 · Latin symbols · Row 4 middle ·
  Row 5 · Row 6 · Row 7 · Lanthanides & Actinides · Boss (all 118). Each has a `tip` with an English
  acrostic mnemonic. 1★ unlocks the next stage. Stars: ≥60% → 1, ≥80% → 2, 100% in the **Test** → 3.
- **Modes per stage:** Learn (flip cards) · Quiz (10 multiple-choice questions, 10s timer bar, combo
  multiplier, XP) · Place it (tap the empty cell in a mini table) · Test (typed answers, no timer,
  saved to the score history). Plus **Morning Train Run** on Home (due reviews + new elements, max 15).
- **Progress:** `localStorage` key `ys-elements-v1`, holding `{xp, m:{z:{b,t,c,w}}, stars, streak, lastDay, history, sound}`.
  `b` = Leitner box 0–5 (correct → +1, wrong → −2, min 1); review intervals are `INTERVAL`;
  mastered = b ≥ 4.
- **Football cards:** `fcHTML(e,w)`. Tier comes from `b`: 0–1 Bronze, 2–3 Silver, 4 Gold, 5 Legend.
  Rating = `[48,58,68,78,86,93][b] + z*7%5`. Positions map to chemistry (`POS`/`POS_WHY`):
  noble gas = GK, halogen = ST, alkali = LW, alkaline earth = RW, transition = CB,
  post-transition = CM, metalloid = CAM, non-metal = CDM, lanthanide/actinide = SUB.
  `startSession()` + `mark()` record each card's tier before the game; `resultScreen()` first runs
  `openPack()` (up to 3 cards: upgrades first, then other correct answers), then `resultNow()`.
  The album is `album(filter)`. The card detail popup is `detail(z)`.

## How to test
Serve the folder (`cd YSchool && python3 -m http.server 8765`) and open
`http://localhost:8765/periodic-table/` at a phone-size viewport (390×844). It was checked with
Playwright + headless Chrome: home, learn, quiz → pack → results, place, test, album, with no JS errors.
Keep it a single file, mobile-first, offline-capable, and free of external libraries or fonts.

## Commits
Commit as `ilovecpu` / `ilovecpu1000@gmail.com`. Only touch files inside `YSchool/`.
