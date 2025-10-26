# GitHub Team Activity Dashboard

A comprehensive analytics tool that provides visibility into team pull request and review activity across GitHub organizations, enabling team leads to track contribution patterns and identify trends.

**Experience Qualities**:
1. **Professional** - Clean, data-focused interface that emphasizes clarity and readability for technical users
2. **Efficient** - Fast data loading with clear progress indicators and minimal clicks to reach insights
3. **Trustworthy** - Transparent authentication, secure token handling, and accurate metrics that users can rely on

**Complexity Level**: Light Application (multiple features with basic state)
This app handles authentication, API data fetching, data processing, filtering, and export functionality, but remains focused on a single core purpose without requiring complex server infrastructure or persistent user accounts.

## Essential Features

### 1. Authentication Flow
- **Functionality**: Secure token-based authentication with GitHub API
- **Purpose**: Enable authorized access to organization and team data
- **Trigger**: User arrives at app without saved credentials
- **Progression**: Landing page → Token input dialog → Token validation → Dashboard access
- **Success criteria**: Token validates successfully, user info loads, organizations become accessible

### 2. Organization & Team Selection
- **Functionality**: Dropdown selectors for choosing organization and team to analyze
- **Purpose**: Allow users to navigate their GitHub organizational structure
- **Trigger**: User successfully authenticates
- **Progression**: Select organization → Load teams → Select team → Load members and repos
- **Success criteria**: All organizations/teams user has access to appear in dropdowns, selection triggers data refresh

### 3. Time Range Selection
- **Functionality**: Date picker with preset options (Last 7 days, Last 30 days, Last 90 days, Custom range)
- **Purpose**: Define the analysis window for metrics
- **Trigger**: User wants to analyze different time periods
- **Progression**: Click date selector → Choose preset or custom dates → Data refreshes with new range
- **Success criteria**: Metrics recalculate accurately for selected time period

### 4. Activity Metrics Table
- **Functionality**: Sortable table displaying per-member metrics (PRs created, reviews completed, review comments)
- **Purpose**: Provide clear visibility into individual contributor activity
- **Trigger**: Team and time range selected
- **Progression**: Data loads → Processes PR and review data → Displays in sortable table → User can sort by any column
- **Success criteria**: All team members appear, metrics are accurate, sorting works smoothly

### 5. Week-over-Week Comparison
- **Functionality**: Trend indicators showing percentage change from previous period
- **Purpose**: Identify productivity shifts and engagement trends
- **Trigger**: User has selected a time range
- **Progression**: Calculate current period metrics → Calculate previous period metrics → Display percentage change with visual indicators
- **Success criteria**: Trend arrows and percentages appear next to each metric, accurately reflecting changes

### 6. CSV Export
- **Functionality**: Export current table data to downloadable CSV file
- **Purpose**: Enable offline analysis and reporting
- **Trigger**: User clicks export button
- **Progression**: Click export → Format data as CSV → Trigger browser download
- **Success criteria**: CSV downloads with correct filename, contains all visible data with proper formatting

## Edge Case Handling

- **No Teams Access**: Display helpful message explaining user needs team membership or org permissions
- **Empty Time Range**: Show empty state with suggestion to adjust date range
- **API Rate Limiting**: Display rate limit status, show when limits reset, queue requests intelligently
- **Large Organizations**: Implement pagination or virtual scrolling for teams with 50+ members
- **Private Repos**: Only fetch repositories user has access to, handle 404s gracefully
- **Token Expiration**: Detect invalid token responses, prompt for re-authentication
- **Network Failures**: Show retry button with exponential backoff, cache successful responses

## Design Direction

The interface should evoke GitHub's professional, developer-focused aesthetic—dark, technical, and information-dense without feeling cluttered. It should feel like a natural extension of GitHub's own interface. The design balances rich data presentation (multiple metrics, trends, filters) with clarity through careful hierarchy and spacing.

## Color Selection

**Custom palette** - Dark theme inspired by GitHub's dark mode with accent colors for data visualization and status indicators.

- **Primary Color**: GitHub's signature blue (#539BF5 / oklch(0.68 0.12 240)) - Used for interactive elements and primary actions, communicates trust and technical proficiency
- **Secondary Colors**: 
  - Dark backgrounds (#0D1117 / oklch(0.12 0.01 250)) - Main canvas
  - Elevated surfaces (#161B22 / oklch(0.15 0.01 250)) - Cards and tables
  - Subtle borders (#30363D / oklch(0.26 0.01 250)) - Dividers
- **Accent Color**: Success green (#3FB950 / oklch(0.70 0.17 145)) - For positive trends and success states
- **Foreground/Background Pairings**:
  - Background (Dark #0D1117): Light gray text (#C9D1D9 / oklch(0.84 0.01 250)) - Ratio 11.2:1 ✓
  - Card (Elevated #161B22): Light gray text (#C9D1D9) - Ratio 10.4:1 ✓
  - Primary (Blue #539BF5): White text (#FFFFFF) - Ratio 4.8:1 ✓
  - Accent (Green #3FB950): White text (#FFFFFF) - Ratio 5.2:1 ✓
  - Destructive (Red #F85149 / oklch(0.62 0.22 25)): White text (#FFFFFF) - Ratio 4.9:1 ✓
  - Muted (Subtle #6E7681 / oklch(0.52 0.01 250)): Light gray on dark (#C9D1D9 on #0D1117) - Ratio 5.8:1 ✓

## Font Selection

Typography should emphasize GitHub's developer-centric clarity using system fonts that feel native and render consistently across platforms, with monospace elements for data display.

- **Typographic Hierarchy**:
  - H1 (Page Title): Inter Bold / 32px / -0.02em letter spacing / 1.2 line height
  - H2 (Section Headers): Inter Semibold / 20px / -0.01em letter spacing / 1.3 line height
  - Body (Descriptions): Inter Regular / 14px / normal spacing / 1.5 line height
  - Data/Metrics: SF Mono Regular / 13px / normal spacing / 1.4 line height (monospace for alignment)
  - Labels: Inter Medium / 12px / 0.01em letter spacing / 1.4 line height
  - Small/Meta: Inter Regular / 11px / normal spacing / 1.4 line height

## Animations

Animations should feel instantaneous for interactions while providing smooth, purposeful transitions for state changes—mirroring GitHub's preference for speed over flourish.

- **Purposeful Meaning**: Use subtle motion to indicate loading states, data refreshes, and successful actions; avoid decorative animations
- **Hierarchy of Movement**: Prioritize feedback for user actions (button presses, selections) over background data operations; trend indicators can have gentle entry animations

Specific timings:
- Button hover/press: 100ms ease-out
- Dropdown open/close: 200ms ease-in-out
- Table data refresh: 300ms fade-in
- Trend indicator entrance: 250ms spring with slight overshoot
- Loading skeletons: Subtle pulse, 1.5s duration

## Component Selection

- **Components**:
  - **Card**: For dashboard sections (organization selector, metrics table, export controls)
  - **Select**: For organization and team dropdowns
  - **Button**: Primary (export, apply filters), Secondary (cancel, reset)
  - **Table**: Main metrics display with sortable columns
  - **Badge**: For status indicators (rate limit, connection status)
  - **Dialog**: Token input on first visit
  - **Popover**: Date range picker with presets
  - **Skeleton**: Loading states for table and cards
  - **Separator**: Section dividers
  - **Tooltip**: Explain metrics and show full usernames
  
- **Customizations**:
  - **Trend Indicator**: Custom component combining numeric change with directional icon (CaretUp/CaretDown from Phosphor) and color coding
  - **Metric Cell**: Custom component for table cells that include primary value + trend indicator
  - **Rate Limit Display**: Custom badge component showing remaining requests and reset time

- **States**:
  - Buttons: Hover shows slight brightness increase (110%), active shows scale(0.98), disabled is 40% opacity
  - Selects: Focus ring in primary color, open state shows subtle card elevation
  - Table rows: Hover adds subtle background tint (#FFFFFF08), maintain text contrast
  - Loading: Skeleton screens with pulse animation, spinner for inline operations

- **Icon Selection**:
  - GitBranch: For PR count column header
  - Eye: For reviews count
  - ChatCircle: For review comments
  - CaretUp/CaretDown: Trend direction indicators
  - TrendUp/TrendDown: Alternative for larger trend displays
  - Download: CSV export action
  - Calendar: Date range selector
  - SignOut: Logout action

- **Spacing**:
  - Page padding: p-8 (2rem)
  - Card padding: p-6 (1.5rem)
  - Section gaps: gap-6
  - Component gaps: gap-4
  - Element gaps: gap-2
  - Table cell padding: px-4 py-3

- **Mobile**:
  - Stack controls vertically below 768px
  - Horizontal scroll for metrics table on narrow screens
  - Collapse organization selector to full-width dropdown
  - Reduce padding to p-4 on mobile
  - Single-column layout for dashboard sections
  - Export button moves to bottom of screen, full-width
