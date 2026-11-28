# MedSathi design system
Look: a clear pharmacy leaflet — warm paper, deep ink, one terracotta accent.
Tokens: `web/src/styles/tokens.css` and `mobile/src/theme.ts` (keep identical; use tokens, never raw colours).
Mockups (private canvas): https://claude.ai/artifact/RMMtXewFJz7zpHHohwsemr — Today ×3 themes, Medicines, Assistant, Dashboard.

## Themes and type
- Light, dark, high contrast (black/white, yellow focus). Web: `data-theme`, `data-contrast="high"` on `<html>`.
- Contrast: text ≥ 4.5:1 (≥ 7:1 high contrast); borders and focus ≥ 3:1.
- Headings Fraunces 600; body Atkinson Hyperlegible 400/700. Sizes 16 / 18 (body) / 22 / 28 / 40.
- Text scale 1–2: layouts must wrap and scroll; no fixed-height text containers.
- Spacing 4 8 12 16 24 32 48. Radius: control 6, card 14. Touch target ≥ 48.

## Components
- Primary button: accent fill, 60 high for the screen's main action; one per screen.
- Secondary button: transparent, 2 px `border`. Strong neutral action: `text` fill, `bg` label.
- Next-dose card: the only large card on Today; `surface`, 2 px border, time in 40 serif.
- Lists: rows split by 1 px `line`, not a stack of cards.
- Status = icon + words + colour: tick "Taken", triangle "Missed", pill "Not due yet".
- Refill: dashed `warning` box. Medical warning: same, plus "Ask your doctor or pharmacist" and a source link.
- Approval screen: numbered steps, "Why:" on each, "Nothing is saved until you say yes", yes/no buttons name the effect.
- Charts: always a table with the numbers; bars are decorative (`aria-hidden`).
- Bottom nav: Today, Medicines, Assistant, Settings — words; current tab has a top bar and bold.
- Icons: own inline strokes (clock, pill, tick, triangle), slightly hand-drawn, 3 px round caps.

## Do / don't
- Do write plainly: "I took it", "Yes, set 3 reminders". Left-align.
- Don't use gradients, glass effects, emoji, sparkles, identical card grids, or centred hero text.
- Don't state or invent medical facts in UI copy; quote the source.
