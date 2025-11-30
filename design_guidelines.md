# Design Guidelines: SOC2-Compliant Training Management Application

## Design Approach: Modern Enterprise Productivity System

**Selected Approach:** Design System (Hybrid of Linear + Notion principles)  
**Rationale:** This is an information-dense enterprise application requiring clarity, efficiency, and professional credibility. The Linear aesthetic provides clean data visualization and modern professionalism, while Notion's organizational patterns suit complex workflow management.

**Core Design Principles:**
- Information hierarchy over decoration
- Scannable data displays with clear visual grouping
- Consistent interaction patterns across all modules
- Professional trustworthiness for SOC2 context
- Efficiency-first navigation and workflows

---

## Typography System

**Font Stack:**
- Primary: Inter (via Google Fonts CDN) - all weights 400, 500, 600, 700
- Monospace: JetBrains Mono for tracking numbers, IDs, audit logs

**Hierarchy:**
- Page Titles: text-3xl font-semibold (36px)
- Section Headers: text-xl font-semibold (20px)
- Card/Panel Titles: text-lg font-medium (18px)
- Body Text: text-base font-normal (16px)
- Labels/Meta: text-sm font-medium (14px)
- Small Text/Timestamps: text-xs (12px)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 8, 12, 16** consistently
- Component padding: p-4 to p-8
- Section gaps: gap-4 to gap-8
- Page margins: px-8 to px-16

**Grid Structure:**
- Sidebar Navigation: 256px fixed width (w-64)
- Main Content: flex-1 with max-w-7xl container
- Dashboard Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Data Tables: Full-width with horizontal scroll on mobile

---

## Component Library

### Navigation
**Top Bar (Fixed):**
- Full-width with organization logo, user profile dropdown, notification bell
- Search bar (center or right-aligned)
- Height: h-16, border-b with subtle treatment

**Sidebar (Fixed Left):**
- Collapsible on mobile
- Grouped navigation items: Dashboard, Requests, Schedule, Communications, Documents, Invoicing, Reports
- Active state with subtle left border indicator
- Icon + label pattern using Heroicons

### Data Display Components

**Training Request Cards:**
- Bordered containers with rounded corners (rounded-lg border)
- Header with request ID, client name, status badge
- Key info grid: 2-column layout showing dates, assigned manager, stage
- Action buttons footer (right-aligned)

**Calendar Views:**
- Month view: Traditional grid with event dots/pills
- Week view: Time-blocked vertical layout
- List view: Compact rows with date, time, client, instructor columns
- Toggle buttons between views

**Communications Timeline:**
- Vertical timeline with connector lines
- Email entries show: sender, timestamp, subject, preview (expandable)
- Threaded conversations indented
- Attachment indicators with download links

**Document Management:**
- Table view with columns: Type, Title, Last Updated, Status, Actions
- Status badges (Pending/Signed for SOWs, Draft/Final for proposals)
- Version indicators
- Download/preview icons

### Forms & Input

**Standard Form Layout:**
- Single column on mobile, 2-column grid on desktop (lg:grid-cols-2)
- Required field indicators (asterisk)
- Inline validation messages below fields
- Helper text in muted smaller font
- Form sections with dividers and section headers

**Input Fields:**
- Consistent height: h-12
- Full-width with focus states
- Dropdowns with clear selected state
- Date/time pickers with calendar popover
- Multi-select with chip display

**Buttons:**
- Primary actions: Solid fill, medium weight
- Secondary: Outline style
- Tertiary: Ghost/text-only
- Sizes: h-10 (default), h-8 (compact)
- Icon + text combination for key actions

### Status & Indicators

**Status Badges:**
- Pill-shaped with rounded-full
- Sizes: px-3 py-1 text-xs
- Semantic meanings: Tentative, Confirmed, Completed, Pending Signature, Signed

**Progress Indicators:**
- Checklists with checkbox + item name + status
- Progress bars for multi-step workflows (intake → proposal → delivery)
- Completion percentages

### Dashboard & Metrics

**Metric Cards:**
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Each card: Large number (text-3xl), label below, trend indicator
- Minimal decoration, emphasis on data
- Quick action link in footer

**Charts/Visualizations:**
- Bar charts for conversion rates (proposals → contracts)
- Simple line charts for trends
- Use library like Chart.js or Recharts
- Maintain clean, uncluttered appearance

### Modals & Overlays

**Modal Dialogs:**
- Centered overlay with max-w-2xl
- Header with title and close button
- Content area with comfortable padding (p-8)
- Footer with action buttons (right-aligned)
- Backdrop with opacity treatment

**Confirmation Dialogs:**
- Smaller max-w-md
- Clear warning for destructive actions
- Explicit "Confirm" and "Cancel" buttons

---

## Page-Specific Layouts

**Dashboard:**
- Metrics cards row at top
- Below: 2-column layout with "Upcoming Deliveries" (left) and "Recent Requests" (right)
- Quick actions panel

**Training Request Detail:**
- Tabs: Overview, Communications, Documents, Schedule, Materials, Invoicing
- Tab content with appropriate spacing and organization
- Sticky tab bar on scroll

**Schedule/Calendar:**
- View toggle buttons (Calendar/List) at top
- Filters sidebar or top bar: Date range, instructor, client
- Main content area adapts to selected view

**Communications History:**
- Filter/search bar at top
- Timeline view with expandable entries
- Sidebar with conversation participants and tags

---

## Accessibility & Interaction

- All interactive elements have focus states with visible outlines
- Form inputs maintain consistent labeling
- Tables have proper header structure
- Modal traps focus appropriately
- Skip navigation link for keyboard users
- Sufficient contrast ratios throughout
- Touch targets minimum 44px for mobile

---

## Animations

Use sparingly:
- Smooth transitions for tab switching (transition-all duration-200)
- Dropdown/accordion expand/collapse
- Modal fade-in/out
- Toast notifications slide-in
- No decorative or continuous animations

---

## Responsive Behavior

- Mobile: Single-column layouts, collapsible sidebar, stacked cards
- Tablet: 2-column where appropriate, visible sidebar
- Desktop: Full multi-column layouts, fixed sidebar navigation
- Tables scroll horizontally on small screens with sticky first column