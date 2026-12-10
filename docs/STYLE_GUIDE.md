# StackVeya Colour Palette
## NOVA EDU reference-inspired design system

Use this palette as the source of truth for StackVeya's visual design. It is adapted from the supplied NOVA EDU website reference image. The values are representative sampled/adapted colours; minor differences may occur because the reference is a compressed screenshot.

## Design direction
Warm, welcoming, premium educational technology. Use warm cream as the page canvas, soft white for content surfaces, deep navy for typography and strong contrast, muted sage for supportive accents, and terracotta for primary calls to action. Dusty peach should be used sparingly for warmth and decorative highlights.

## Core palette

| Token | Hex | Role |
|---|---|---|
| Warm Cream | `#F6EEE8` | Main page background |
| Soft White | `#FEFCFB` | Cards, panels, content surfaces |
| Deep Navy | `#213147` | Main headings, navigation text, dark feature panels |
| Dark Ink | `#151E2C` | Strong text and high-contrast details |
| Muted Sage | `#828A82` | Secondary buttons, icons, supporting accents |
| Soft Sage | `#9DA79C` | Secondary surfaces, subtle decorative elements |
| Dusty Peach | `#E4B4A1` | Highlight backgrounds and decorative shapes |
| Soft Peach | `#E3AB98` | Warm accent details |
| Terracotta | `#AE6F58` | Primary CTA buttons, active states, key links |
| Warm Sand | `#E4DCD4` | Borders, dividers, neutral panels |
| Warm Grey | `#6C6A67` | Secondary text and descriptions |
| Pale Warm | `#F3EDE7` | Alternate section background |

## Recommended usage

- **Page background:** `#F6EEE8`
- **Main content cards:** `#FEFCFB`
- **Main headings:** `#213147`
- **Body text:** `#6C6A67`
- **Primary CTA:** `#AE6F58` with white text
- **Secondary CTA:** `#828A82` with white text
- **Dark statistics / feature banner:** `#213147` with white text
- **Decorative highlights:** `#E4B4A1` and `#E3AB98`
- **Borders and separators:** `#E4DCD4`
- **Soft alternate sections:** `#F3EDE7` or `#9DA79C` at low visual emphasis

## Suggested CSS variables

```css
:root {
  --color-background: #F6EEE8;
  --color-surface: #FEFCFB;
  --color-heading: #213147;
  --color-text-strong: #151E2C;
  --color-text-muted: #6C6A67;

  --color-primary: #AE6F58;
  --color-primary-hover: #995C48;
  --color-secondary: #828A82;
  --color-secondary-soft: #9DA79C;

  --color-accent-peach: #E4B4A1;
  --color-accent-peach-soft: #E3AB98;
  --color-border: #E4DCD4;
  --color-section-soft: #F3EDE7;
  --color-dark-panel: #213147;

  --color-white: #FFFFFF;
}
```

## Visual balance

Use approximately:
- 60% warm cream / soft white
- 20% deep navy and dark text
- 10% sage green
- 7% dusty peach
- 3% terracotta

These are visual guidelines, not strict requirements. Keep terracotta for important actions rather than using it everywhere.

## Component guidance

### Buttons
- Primary: terracotta background `#AE6F58`, white text.
- Hover: darker terracotta `#995C48`.
- Secondary: muted sage `#828A82`, white text.
- Tertiary: transparent background, deep navy text.

### Cards
- Use soft white surfaces.
- Use warm sand borders.
- Use rounded corners and subtle shadows.
- Use peach or sage only for small category accents.

### Typography
- Use deep navy for headings.
- Use warm grey for supporting descriptions.
- Maintain strong contrast and readable font sizes.

### Learning category colours
Use the palette consistently, while allowing small category variations:
- Planning & Requirements: sage
- UI/UX & Frontend: dusty peach
- Backend & Database: deep navy
- Testing & Deployment: terracotta

### Accessibility
Do not use dusty peach or pale sage as small text on a white or cream background. Use deep navy or dark ink for text on pale surfaces. Ensure button labels and interactive states have sufficient contrast.

## Design instruction for AI tools

Treat this palette as the required StackVeya design system. Do not replace it with a generic blue-purple AI SaaS palette or the previous forest-green healthcare palette. Keep the overall visual feeling close to the supplied NOVA EDU reference: warm cream canvas, navy typography, sage accents, peach decorative elements and restrained terracotta calls to action.
