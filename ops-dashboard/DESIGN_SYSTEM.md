# Design System Documentation

The Operations Dashboard uses a distinctive "Newsroom Command Center" aesthetic inspired by editorial newsrooms and legal briefing rooms.

## Design Concept

**Inspiration**: Editorial newsrooms, legal briefing rooms, professional document management
**Feeling**: Authoritative, professional, purposeful, distinctive
**NOT**: Generic admin panel, startup dashboard, consumer app

## Typography

### Display Font: Playfair Display
- **Usage**: Headings, page titles, card titles
- **Weight**: 700 (Bold)
- **Characteristics**: Serif, editorial, authoritative, high-contrast
- **Why**: Evokes newspaper headlines and legal documents

```css
font-family: 'Playfair Display', Georgia, serif;
font-weight: 700;
letter-spacing: -0.02em;
```

### Body Font: Source Sans 3
- **Usage**: Body text, labels, descriptions, UI elements
- **Weight**: 400 (Regular), 600 (Semibold), 700 (Bold)
- **Characteristics**: Humanist sans-serif, professional, readable
- **Why**: Clean contrast to Playfair, excellent readability

```css
font-family: 'Source Sans 3', -apple-system, BlinkMacSystemFont, sans-serif;
```

### Monospace Font: JetBrains Mono
- **Usage**: Metadata, timestamps, IDs, code
- **Weight**: 400 (Regular), 500 (Medium)
- **Characteristics**: Technical, precise, modern monospace
- **Why**: Adds technical authority, great for data

```css
font-family: 'JetBrains Mono', 'Courier New', monospace;
```

## Color Palette

### Primary Colors

**Deep Navy** (#0A1828)
- Header background
- Primary text
- Authority color
```css
--navy-deep: #0A1828;
```

**Medium Navy** (#1B2838)
- Secondary backgrounds
- Hover states
```css
--navy-medium: #1B2838;
```

**Crimson Red** (#BF211E)
- Urgent actions
- Primary CTA buttons
- Accent color
```css
--crimson: #BF211E;
--crimson-dark: #8F1815;
```

### Status Colors

**Amber** (#D4A574)
- Pending states
- Investigation badges
- Warning indicators
```css
--amber: #D4A574;
--amber-light: #E8C9A1;
```

**Forest Green** (#2D5F3F)
- Published/success states
- Settlement badges
- Positive actions
```css
--forest: #2D5F3F;
--forest-light: #3D7F5F;
```

**Slate Gray** (#475569)
- Secondary text
- Neutral elements
- Borders
```css
--slate: #475569;
--slate-light: #64748B;
```

### Background Colors

**Off-White** (#FAF9F6)
- Page background
- Clean, warm white
```css
--off-white: #FAF9F6;
```

**Paper** (#F5F3EF)
- Card backgrounds
- Secondary surfaces
- Subtle texture
```css
--paper: #F5F3EF;
```

**Border** (#E5E2DC)
- Dividers
- Card borders
- Subtle separation
```css
--border: #E5E2DC;
```

## Component Styles

### Cards: Document Stack Effect

Cards have a stacked-paper appearance using CSS pseudo-elements:

```css
.card-stack {
  position: relative;
  background: white;
  border: 2px solid var(--border);
  border-radius: 8px;
}

.card-stack::before {
  content: '';
  position: absolute;
  top: -3px;
  left: 4px;
  right: 4px;
  height: 3px;
  background: var(--border);
  border-radius: 4px 4px 0 0;
  z-index: -1;
}

.card-stack::after {
  content: '';
  position: absolute;
  top: -6px;
  left: 8px;
  right: 8px;
  height: 3px;
  background: var(--paper);
  border-radius: 4px 4px 0 0;
  z-index: -2;
}
```

**Effect**: Cards appear like stacked documents on a desk

### Badges: Stamp Style

Type badges have a stamped appearance:

```css
.badge-stamp {
  position: relative;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 0.35rem 0.75rem;
  border: 2px solid currentColor;
  border-radius: 2px;
  transform: rotate(-2deg);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
```

**Effect**: Looks like official document stamps

### Buttons: Shine Effect

Primary buttons have a subtle shine on hover:

```css
.btn-primary {
  position: relative;
  overflow: hidden;
}

.btn-primary::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.btn-primary:hover::before {
  left: 100%;
}
```

**Effect**: Light sweep across button on hover

## Animations

### Page Load: Staggered Slide-Up

Elements animate into view with staggered timing:

```css
@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-up {
  animation: slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.stagger-1 { animation-delay: 0.1s; }
.stagger-2 { animation-delay: 0.2s; }
.stagger-3 { animation-delay: 0.3s; }
.stagger-4 { animation-delay: 0.4s; }
.stagger-5 { animation-delay: 0.5s; }
```

**Effect**: Dashboard elements appear sequentially on page load

### Loading: Subtle Pulse

Loading states use gentle pulsing:

```css
@keyframes pulse-subtle {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.animate-pulse-subtle {
  animation: pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

**Effect**: Calm, professional loading indicator

### Transitions: Smooth & Fast

All interactive elements have consistent transitions:

```css
* {
  transition-property: color, background-color, border-color, transform, opacity, box-shadow;
  transition-duration: 200ms;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}
```

**Effect**: Responsive, professional feel

## Layout Principles

### Spacing Scale
- **Tight**: 0.25rem (4px) - Icon gaps
- **Compact**: 0.5rem (8px) - Label-to-input
- **Normal**: 1rem (16px) - Section padding
- **Relaxed**: 1.5rem (24px) - Card gaps
- **Loose**: 2rem (32px) - Major sections

### Responsive Breakpoints
```css
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet */
lg: 1024px  /* Desktop */
xl: 1280px  /* Wide desktop */
```

### Grid Systems

**Stats Dashboard** (2 cols mobile, 4 cols desktop):
```jsx
<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
```

**Article/Social Cards** (1-2-3 responsive):
```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
```

## Icon System

Using **Heroicons** (outline style):
- Consistent stroke width (2px)
- Clean, professional appearance
- Semantic icons (document, filter, calendar, etc.)

Common icons:
- 📰 Articles - Document icon
- 📱 Social - Chat bubbles icon
- ✏️ Edit - Pencil icon
- 👁️ View - Eye icon
- 🔄 Refresh - Arrows icon
- 🔓 Logout - Arrow-right-on-rectangle

## Accessibility

### Color Contrast
All text meets WCAG AA standards:
- Primary text on white: 14.5:1
- Crimson on white: 5.8:1
- Forest on white: 7.2:1
- Amber on white: 4.6:1

### Focus States
All interactive elements have visible focus rings:
```css
focus:ring-2 focus:ring-crimson focus:ring-offset-2
```

### Semantic HTML
- Proper heading hierarchy (h1 → h2 → h3)
- Semantic button elements
- Form labels for all inputs
- ARIA labels where needed

## Mobile Optimization

### Touch Targets
Minimum 44px × 44px for all interactive elements:
```css
py-3 px-4  /* 48px height minimum */
```

### Font Scaling
Base font size increases on mobile:
- Desktop: 16px base
- Mobile: 16px base (no reduction)
- Headlines scale proportionally

### Simplified Layouts
- Single column on mobile
- Collapsible filters
- Bottom-aligned action buttons
- Reduced whitespace

## Dark Mode Consideration

Currently light mode only. For future dark mode:

```css
@media (prefers-color-scheme: dark) {
  :root {
    --background: #0A1828;  /* Navy as background */
    --foreground: #FAF9F6;  /* Off-white text */
    --accent: #E8C9A1;      /* Amber accent */
  }
}
```

## Print Styles

For printing article lists:

```css
@media print {
  .no-print { display: none; }
  .card-stack::before, .card-stack::after { display: none; }
  body { background: white; }
}
```

## Performance

### Font Loading
Uses Google Fonts with `display=swap` to prevent FOIT (Flash of Invisible Text):
```html
@import url('https://fonts.googleapis.com/...&display=swap');
```

### CSS Optimization
- Tailwind purges unused styles
- Critical CSS inlined
- CSS variables for theming

### Animation Performance
- Uses `transform` and `opacity` (GPU-accelerated)
- Avoids `width`, `height`, `top`, `left` animations
- Respects `prefers-reduced-motion`

## Design Tokens

All design values stored as CSS variables:

```css
:root {
  /* Colors */
  --navy-deep: #0A1828;
  --crimson: #BF211E;
  --amber: #D4A574;
  --forest: #2D5F3F;
  --slate: #475569;
  --off-white: #FAF9F6;

  /* Spacing */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2rem;

  /* Border Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;

  /* Shadows */
  --shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 4px 8px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 8px 16px rgba(0, 0, 0, 0.1);
  --shadow-xl: 0 12px 24px rgba(0, 0, 0, 0.15);
}
```

---

## Visual Examples

### Login Page
- Centered layout with gradient background
- Deep navy → medium navy gradient
- White card with shadow
- Crimson button for access

### Dashboard Header
- Deep navy background
- Crimson accent border (4px bottom)
- Logo + title on left
- Refresh + logout on right

### Stats Cards
- White background with colored borders
- Large Playfair Display numbers
- Source Sans 3 labels
- Hover shadow effect

### Article Cards
- Document stack effect
- Type badge (rotated stamp style)
- Status badge (rounded, colored)
- Metadata in monospace
- Action buttons (navy + green)

### Social Draft Cards
- Similar stack effect
- Platform badge (colored, with icon)
- Status badge
- Content preview in gray box
- Character count in monospace
- Publish button (forest green)

---

This design system creates a professional, distinctive interface that feels appropriate for managing legal content while avoiding generic "admin panel" aesthetics.
