# Web design system

The person using MEND-X is standing at a stopped machine, often with gloves on, often not reading in their first language. Every rule here serves that person.

The look comes from the machine itself: cabinet-grey paint, machine-tool green, a dark display for codes, and a paper job sheet. Tokens and classes live in `frontend/src/app/globals.css` (`mx-*` for shared pieces, `fx-*` for the repair flow).

## Colour has one meaning

| Colour | Token | Use it for | Never for |
| --- | --- | --- | --- |
| Green | `--mx-brand` | The main action, links, done | Decoration |
| Yellow | `.mx-warn` | A safety warning, black text | Highlights, badges, "medium" |
| Red | `--mx-stop` | Failed, delete | Warnings, emphasis |
| Dark display | `.mx-lcd` | Fault codes, as the machine shows them | Labels, headings |

Yellow follows safety signs. If it is used for anything else, workers stop noticing it.

## Type

- **Archivo, wide**: headings. It matches the MEND-X wordmark.
- **Atkinson Hyperlegible Next**: everything else. 0 and O, and 1, l and I, cannot be confused, which matters for fault codes.
- **Atkinson Hyperlegible Mono**: fault codes only.

Indian and East Asian scripts fall back to the device's own fonts. Do not use all capitals or letter spacing in interface text.

## Layout

- One main action per screen, always the filled green button.
- Touch targets are at least 44 px. Main actions are 48 to 60 px.
- Four places in the daily menu: Fix a machine, Manuals, Search, Help. Everything else is under More.
- Flat surfaces, 1 px lines, small corners. No gradients, glows or pill shapes.
- Never stick anything over the repair steps.

## The job sheet

`components/fix/JobSheet.tsx` shows an answer in this order: code and machine, what it means, how sure we are, steps, "Is the machine running again?", then details.

- A warning sits above the step it protects, on screen, in read-aloud and in shared text.
- Each step can be ticked and links to its manual page.
- Confidence is a sentence, not a percentage.
- Model names, scores and timings stay inside "Details for engineers".

## Words

- Say what the worker says: "Fix a machine", not "Diagnostics console".
- Use the same word for the same thing on every screen.
- An error says what happened and what to do next.
- Show only what is true. No sample numbers that look live, and no stand-in photo when the camera fails.
- Every new string needs all 10 languages. Repair-flow and app strings are in `lib/i18n/ui-fix.ts`.
