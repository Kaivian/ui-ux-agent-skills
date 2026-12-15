# Choosing icons by shape and task

Use actual SVG geometry for authored interface icons. Inline paths, local SVG files and SVG sprites all qualify. Never use emoji in authored UI, including as decoration, an icon fallback, a CSS-generated glyph or text embedded in an SVG. Use a clear text label when an asset is unavailable. Preserve user-authored content as entered.

Decide what the icon identifies. A toolbar glyph expresses an action, a status mark reinforces a message, and a logo identifies an organization or product. Start with the product's existing vocabulary. A visible label, a native indicator or a small local SVG can fill any missing control slot.

| Family or catalog | Visual character | Where it fits and what to check |
| --- | --- | --- |
| Solar | Soft, rounded contours. The Bold style uses substantial filled shapes with small cutouts. Bold Duotone adds a second tonal level. | Rounded navigation, prominent states and friendly consumer surfaces. Try a filled chat bubble beside its label. At small sizes, check that its interior details stay open. Use a consistent style within a navigation group. |
| Lucide | Open, stroke-based outlines with rounded caps and joins. Stroke width changes perceived weight while the outer box can stay fixed. | Labeled toolbar actions and settings rows. Compare search, edit and settings next to the actual label weight. Choose stroke width once for that density, since a heavy stroke can close the counters in smaller glyphs. |
| Gravity UI Icons | Compact silhouettes, economical contours and small directional marks. The family includes outlined and filled forms. | Dense tables, chart controls, sort indicators and disclosure arrows. Compare an inactive sort glyph with the active direction at row size and check whether both remain recognizable. |
| Simple Icons | A catalog of monochrome brand silhouettes. Each mark retains the geometry of the brand it represents. | Integration lists, provider pickers and technology labels. Use a permitted color treatment, preserve the proportions, and include the provider name when the silhouette is unfamiliar. |
| theSVG | A catalog spanning brand marks, provider collections and UI icons. Brand entries can contain several colors, varied proportions and distinct internal detail. | A service picker that needs recognizable product artwork. Select the intended brand variant, check it on both theme surfaces, and draw repeated functional controls from a consistent family. |

**One row can need two kinds of icon.** In a connected-accounts list, place the provider mark at the leading edge, the account name and status in the text column, and the same trailing action glyph on every row. Replacing one provider changes its mark. It leaves the meaning and appearance of the trailing action consistent.

## Fit the glyph to the control

- Check glyphs at their rendered size. Try 16px in a dense row, 20px in a standard button and 24px in navigation. Keep the clickable area sized for the input method. Give unlike logos a shared bounding box, preserve aspect ratio and compare optical size beside the label.
- Inherit `currentColor` for functional glyphs. Preserve authored fills and strokes in multicolor brand art. Give the slot a stable inline and block size so a spinner or selected indicator can replace the glyph without moving the label.
- Keep the accessible name on the interactive element. Hide a decorative SVG from assistive technology (`aria-hidden="true" focusable="false"`) when the adjacent text already conveys its meaning. If a logo is the link's only content, name the link for its destination.
- Prefer assets already shipped with the product. Bundle only the glyphs used by the view, preserve asset credits and applicable brand treatments, and keep essential controls usable while artwork loads.

## RTL Mirroring & SVG Sprite Reuse

- **Directional vs. Non-directional Icons**: Mirror directional icons (arrows, chevrons, back/forward, sidebar toggle, reply, undo/redo) in RTL locales, while keeping symmetric or physical-world glyphs (checkmarks, clocks, search magnifier, locks, brand logos) unmirrored.

```css
:dir(rtl) .icon--directional {
  transform: scaleX(-1);
}
```

- **Local SVG Sprite Pattern**: For repeated UI icons across rows or cards, define icons once inside a hidden `<svg hidden aria-hidden="true"><symbol id="icon-..." viewBox="0 0 24 24">...</symbol></svg>` and reference them via `<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-..." /></svg>` so DOM size stays minimal and `currentColor` inheritance still works.
- **Optical Stroke Alignment**: When pairing stroke icons with medium/bold labels (`500–600`), keep `vector-effect: non-scaling-stroke` if icons scale across `16px` and `24px` containers so lines never appear muddy at small sizes.
