# Grove Lust Architecture & Design Specification (design.md)

This document establishes the rigorous visual, typographical, and architectural rules derived from [Grove Lust](https://www.grovelust.be/). Every component built for the analytics dashboard must follow these design directives diligently to achieve an eminent, luxury, and award-winning ("Awwwards") aesthetic.

---

## 1. Core Color Palette & Visual Philosophy

The dashboard employs a selective, high-contrast palette centered around deep forest emerald greens paired with a warm, luminous rose quartz / blush peach tone. 

| Element | Hex Code | HSL Approx. | Role & Usage |
| :--- | :--- | :--- | :--- |
| **Primary Background** | `#1E4941` | `169°, 42%, 20%` | Canvas background, card containers, app foundation |
| **Primary Accent & Text** | `#FBCBBC` | `14°, 88%, 86%` | Primary text, active icons, data trend lines, buttons |
| **Grid & Border Lines** | `#2F6D61` | `168°, 40%, 31%` | Architectural border overlays, card divides, chart axes |
| **Deep Contrast / Shadow**| `#14332D` | `169°, 43%, 14%` | Hover states, card depth, secondary background contrast |
| **Outline Text Stroke** | `rgba(251, 203, 188, 1)` | `1px solid` | Hollow luxury display headings (`.text-stroke-pink`) |

### Design Rules:
- **No Generic Colors**: Never use defaults like standard red, blue, or pure black/white for UI accents. Rely solely on tonal variations of `#1E4941` and `#FBCBBC`.
- **Negative Space Preservation**: Ample breathing room around charts and statistics is mandatory. Do not crowd elements.
- **Micro-Borders & Architectural Grids**: Use crisp `1px` lines in `#2F6D61` to separate dashboard compartments rather than heavy drop shadows.

---

## 2. Typography & Hierarchy

The visual hierarchy is anchored by two contrasting typeface personalities: an architectural poster display typeface and a sharp, readable modern sans-serif.

### Typefaces (Local Files Provided)
1. **Primary Headings (`h1`, Hero Titles, Big Numbers)**:
   - **Font Family**: `'LyndaBold', sans-serif`
   - **Local File**: `/fonts/LyndaBold.ttf`
   - **Characteristics**: Uppercase, tight letter-spacing (`0px`), geometric display authority. Used at sizes between `4vw` and `8vw` on desktop for maximum dramatic impact.
2. **Body Text, Labels, UI Controls, Data Legends**:
   - **Font Family**: `'Archivo', sans-serif`
   - **Local File**: `/fonts/k3kPo8UDI-1M0wlSV9XAw6lQkqWY8Q82sLydOxI.woff2` (Weights: `400`, `700`)
   - **Characteristics**: Unobtrusive, clean, exceptional legibility for dense analytics and dates.

### Signature Text Styles:
- **Hollow Luxury Headings**:
  ```css
  .text-stroke-pink {
    color: transparent;
    -webkit-text-stroke-width: 1px;
    -webkit-text-stroke-color: rgba(251, 203, 188, 1);
  }
  ```

---

## 3. Structural Layout & Border Overlay System

Inspired by Grove Lust's structured perimeter frame, the dashboard utilizes a permanent structural overlay that frames the viewport on desktop and adapts seamlessly on mobile.

```
+-------------------------------------------------------------+
|  [20px margin]                                              |
|  +-------------------------------------------------------+  |
|  | [Fixed 1px #2F6D61 Frame]                             |  |
|  |                                     (LOGO)      |  |  |
|  |                                                 |  |  |
|  |     +-----------------------------------+       |  |  |
|  |     |   HERO METRICS & DISPLAY TITLE    |       |  |  |
|  |     +-----------------------------------+       |  |  |
|  |     +----------------+ +----------------+       |  |  |
|  |     | VOLUME HEATMAP | |  GAP ANALYSIS  |       |  |  |
|  |     +----------------+ +----------------+       |  |  |
|  |                                                 |  |  |
|  +-------------------------------------------------------+  |
+-------------------------------------------------------------+
```

### Responsive Adaptability:
- **Desktop (`> 1024px`)**: Fixed `20px` perimeter inset frame with top (`50px` height) and right (`50px` width) decorative divider lines.
- **Tablet (`768px - 1023px`)**: Inset perimeter reduces to `10px`. Chart grids switch from multi-column to 2-column stacked.
- **Mobile (`< 768px`)**: Perimeter overlay transitions to edge-to-edge layout with top/bottom fixed thin padding (`16px`) to maximize screen estate for charts and data readability.

---

## 4. Motion, Choreography & Interaction ("Awwwards Style")

Animations must feel fluid, intentional, and weightless, avoiding jumpy or abrupt transitions.

1. **Smooth Scrolling**:
   - Implement **Lenis** smooth scroll across the application to give page vertical movement a cinematic, damped kinetic feel.
2. **Chart Animations & Reveals**:
   - **Framer Motion**: Cards and graph sections stagger in with `opacity: 0 -> 1` and `y: 40px -> 0` using a slow custom cubic-bezier easing: `[0.16, 1, 0.3, 1]`.
   - **Number Countup**: Key metrics (Total Messages, Gap Days, Max Streak) trigger an animated counting ticker upon entering the viewport.
   - **Data Curve Animations**: Chart line paths animate draw-in from left to right over `1.5s` upon rendering.
3. **Micro-Interactions**:
   - Hovering over data points glides a crisp `#FBCBBC` glassmorphic tooltip into place with a subtle backdrop filter (`backdrop-blur-md`).
   - Buttons and interactive toggles invert colors smoothly (`#1E4941` bg to `#FBCBBC` bg) over `300ms ease-out`.
