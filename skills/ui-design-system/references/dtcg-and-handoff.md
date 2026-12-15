# W3C Design Tokens (DTCG) & Contrast Standards

## W3C DTCG JSON Format for Cross-Tool Handoff

Use the W3C Design Tokens Community Group (DTCG) JSON structure (`$value`, `$type`, `$description`) when exchanging tokens between Figma, Style Dictionary, and CSS/Tailwind codebases. Keep primitive scales separate from semantic roles so theme overrides swap only the semantic aliases.

```json
{
  "color": {
    "bg": {
      "canvas": {
        "$type": "color",
        "$value": "#f3f5f8",
        "$description": "Primary page backdrop behind cards and main content"
      },
      "surface": {
        "$type": "color",
        "$value": "#ffffff",
        "$description": "Elevated card and panel surface"
      }
    },
    "fg": {
      "primary": {
        "$type": "color",
        "$value": "#17202e",
        "$description": "Primary body and heading ink; >= 4.5:1 on canvas and surface"
      }
    },
    "action": {
      "primary": {
        "$type": "color",
        "$value": "{color.palette.blue.700}",
        "$description": "Primary interactive accent fill"
      }
    }
  },
  "spacing": {
    "4": {
      "$type": "dimension",
      "$value": "1rem",
      "$description": "Standard mobile card padding and stack gap"
    }
  }
}
```

## WCAG 2.2 Contrast vs. APCA Perceptual Contrast

- **WCAG 2.2 (Legal / Conformance Baseline)**: Measure relative luminance ratio `>= 4.5:1` for ordinary text, `>= 3:1` for large text (`>= 24px` regular or `>= 18.67px` bold) and essential UI boundaries/focus indicators (`1.4.11`, `2.4.13`).
- **APCA (`Lc`, Design Polish Signal)**: Accounts for polarity (dark-on-light vs. light-on-dark) and font weight/size. Dark mode text on very dark surfaces often reads more comfortably around `Lc 75–90` rather than stark `#FFFFFF` on `#000000` (`Lc 106` halation). Always verify legal WCAG 2.2 thresholds first, then tune dark-mode ink luminance with APCA so bright badges/headlines do not bloom.
- Run [check-contrast.mjs](../scripts/check-contrast.mjs) on your CSS token stylesheet to verify every semantic pair across both light and dark modes automatically.
