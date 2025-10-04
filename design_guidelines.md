# HuggingFace Dataset Viewer - Design Guidelines

## Design Approach

**Selected Framework:** Design System Approach - Modern Data Tool Aesthetic
**Primary Inspiration:** Linear, GitHub, Vercel Dashboard
**Rationale:** This is a utility-focused data exploration tool for developers/researchers requiring clean information architecture, excellent readability, and efficient data visualization.

---

## Core Design Principles

1. **Clarity Over Decoration** - Every element serves the data exploration workflow
2. **Scan-ability First** - Dense information presented with clear visual hierarchy
3. **Developer-Friendly** - Familiar patterns from tools developers use daily
4. **Performance Indicators** - Clear loading states and data feedback

---

## Color Palette

### Dark Mode (Primary)
- **Background Primary:** 220 13% 9% (Deep slate, reduced eye strain)
- **Background Secondary:** 220 13% 13% (Card/panel surfaces)
- **Background Tertiary:** 220 13% 18% (Hover states, subtle elevation)
- **Border Color:** 220 13% 25% (Subtle separation lines)
- **Text Primary:** 220 13% 95% (High contrast headers)
- **Text Secondary:** 220 9% 70% (Body text, metadata)
- **Text Tertiary:** 220 9% 50% (Placeholders, hints)

### Accent Colors
- **Primary Accent:** 217 91% 60% (Blue - actions, links, selection)
- **Success:** 142 76% 45% (Green - successful operations)
- **Warning:** 38 92% 50% (Amber - warnings)
- **Error:** 0 84% 60% (Red - errors, failed states)

### Light Mode (Secondary)
- **Background Primary:** 0 0% 100% (Pure white)
- **Background Secondary:** 220 13% 97% (Light gray surfaces)
- **Text Primary:** 220 13% 15%
- **Border Color:** 220 13% 85%

---

## Typography

**Font Stack:**
- **Primary:** Inter (via Google Fonts CDN)
- **Monospace:** JetBrains Mono (for data/code)
- **Fallback:** system-ui, -apple-system, sans-serif

**Type Scale:**
- **Hero/Page Title:** text-3xl font-semibold (30px)
- **Section Headers:** text-xl font-semibold (20px)
- **Data Headers:** text-sm font-medium uppercase tracking-wide
- **Body Text:** text-base (16px)
- **Metadata/Labels:** text-sm text-secondary (14px)
- **Table Data:** text-sm font-mono (monospace for consistency)

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Micro spacing: 2, 4 (tight groupings)
- Component spacing: 6, 8 (within cards/sections)
- Section spacing: 12, 16, 20 (between major areas)
- Page margins: 16, 20, 24 (outer containers)

**Container Strategy:**
- Maximum width: max-w-7xl (1280px)
- Standard padding: px-6 on mobile, px-8 on desktop
- Vertical rhythm: py-8 sections, py-4 sub-sections

**Grid Patterns:**
- Search/Filter: Single column, full-width
- Dataset List: Single column cards with clear separation
- Data Table: Full-width responsive table with horizontal scroll

---

## Component Library

### A. Navigation & Search
**Header Bar:**
- Fixed top position with backdrop blur
- Logo/title left-aligned
- Theme toggle right-aligned
- Border-bottom separator
- Height: h-16 (64px)

**Search Interface:**
- Prominent search input with icon
- Clear placeholder: "Search datasets from mlfoundations-dev..."
- Auto-complete dropdown with keyboard navigation
- Search results counter

### B. Data Display Components

**Dataset Card:**
- Clean card with rounded corners (rounded-lg)
- Clear dataset name as clickable header
- Metadata row: last modified, downloads, file count
- Subtle hover state (background lift)
- Right-aligned arrow/chevron icon

**Data Table:**
- Full-width responsive container
- Fixed header row with sticky positioning
- Alternating row backgrounds (zebra striping subtle)
- Column headers: uppercase, small, medium weight
- Monospace font for data cells
- Horizontal scroll on mobile
- Cell padding: px-4 py-3
- Border: bottom borders only (1px)

**Row Count Selector:**
- Compact dropdown/select
- Label: "Rows to display"
- Options: 5, 10, 25, 50, 100
- Positioned above table, right-aligned

### C. Status & Feedback

**Loading States:**
- Skeleton screens for data tables (pulse animation)
- Inline spinners for async operations
- Progress indicators for large datasets

**Empty States:**
- Centered icon + message
- Helpful text: "No datasets found" or "Search to get started"
- Suggested actions below message

**Error States:**
- Red-tinted alert box
- Clear error message
- Retry button when applicable

### D. Interactive Elements

**Buttons:**
- Primary: bg-accent text-white, hover:opacity-90
- Secondary: border border-primary text-primary, hover:bg-tertiary
- Ghost: text-primary hover:bg-tertiary
- Sizes: py-2 px-4 (default), py-3 px-6 (large)

**Form Inputs:**
- Dark mode: bg-secondary border-border
- Focus: ring-2 ring-accent/50
- Padding: px-4 py-2
- Rounded: rounded-md

---

## Interactions & Animations

**Micro-interactions (Minimal):**
- Hover states: subtle background change (150ms transition)
- Focus indicators: accent-colored ring
- Button clicks: subtle scale (0.98) on active
- NO complex animations, loading spinners only

**Transitions:**
- Standard: transition-colors duration-150
- Layout shifts: transition-all duration-200

---

## Responsive Behavior

**Breakpoints:**
- Mobile: < 768px (single column, stacked layout)
- Tablet: 768px - 1024px (optimize table spacing)
- Desktop: > 1024px (full multi-column layouts)

**Mobile Adaptations:**
- Search: Full-width with reduced padding
- Dataset cards: Full-width stacked
- Data table: Horizontal scroll container
- Reduced spacing throughout (py-4 instead of py-8)

---

## Page Structure

**Main Application Layout:**
1. **Fixed Header** (64px): Logo, theme toggle
2. **Search Section** (py-8): Search input, filter controls
3. **Results Area**: Dataset list OR data table view
4. **Footer** (minimal): Attribution, version

**State Variations:**
- Initial: Search prompt + recent datasets
- Searching: Loading skeleton
- Results: Dataset list cards
- Dataset Selected: Data table view with controls
- Error: Error message + retry option

---

## Accessibility Considerations

- Maintain WCAG AA contrast (4.5:1 minimum)
- Keyboard navigation for all interactive elements
- ARIA labels for icon-only buttons
- Skip links for table navigation
- Dark mode tested for readability
- Focus indicators always visible

---

## Images

**No hero images required** - This is a utility tool focused on data, not visual storytelling. All visual weight should be on the data tables and search functionality.