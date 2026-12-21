# TransitCore — Design System Specification

## 1. Theme
**Soft Professional Enterprise UI** — Clean white navigation and surfaces, cloud-grey dashboard canvas (`#F4F6FA`), primary navy (`#143B70`) actions, 1px neutral borders (`#E2E8F0`), and soft pastel status accents.

## 2. CSS Design Tokens (`frontend/src/styles/tokens.css`)

| Token | Value | Purpose |
|---|---|---|
| `--color-primary-navy` | `#143B70` | Branding and primary actions |
| `--color-primary-hover` | `#102E58` | Primary hover state |
| `--color-midnight-indigo` | `#262650` | Landing page hero |
| `--color-golden-amber` | `#D97706` | Landing page highlights |
| `--color-white` | `#FFFFFF` | Navbar, sidebar, cards |
| `--color-dashboard-bg` | `#F4F6FA` | Dashboard background |
| `--color-soft-blue` | `#EBF4FD` | Active nav and informational surface |
| `--color-soft-mint` | `#E8FAF3` | Success and verified surface |
| `--color-soft-amber` | `#FFF9E5` | Delay and warning surface |
| `--color-soft-rose` | `#FDF0F0` | Critical alert and logout surface |
| `--color-text-primary` | `#1E293B` | Headings and primary body |
| `--color-text-secondary` | `#64748B` | Supporting text |
| `--color-text-muted` | `#94A3B8` | Muted labels |
| `--color-status-info` | `#2563EB` | Informational status |
| `--color-status-success` | `#059669` | Success status |
| `--color-status-warning` | `#D97706` | Warning status |
| `--color-status-danger` | `#DC2626` | Danger / emergency status |
| `--color-border-default` | `#E2E8F0` | Default borders and dividers |
| `--color-border-subtle` | `#F1F5F9` | Subtle table/row dividers |

## 3. Typography (`frontend/src/styles/typography.css`)
Primary font: `Inter` with system sans-serif fallbacks.
- `.tc-hero-heading`: 36–52px (`clamp(2.25rem, 4vw, 3.25rem)`)
- `.tc-page-heading`: 24–30px
- `.tc-section-heading`: 20–24px
- `.tc-card-heading`: 16px
- `.tc-body-text`: 15px
- `.tc-supporting-text`: 13px
- `.tc-sidebar-text`: 14px
- `.tc-sidebar-category`: 11px uppercase with `0.06em` letter spacing

## 4. Reusable Component Library
- **Basic (`src/components/ui/`)**: `Button`, `IconButton`, `Input`, `Select`, `Checkbox`, `RadioButton`, `Textarea`, `Badge`, `Avatar`, `Tooltip`, `Divider`
- **Data Display (`src/components/data-display/`)**: `Card`, `StatCard`, `StatusBadge`, `ProgressBar`, `DataTable`, `Pagination`, `EmptyState`, `LoadingSkeleton`
- **Feedback (`src/components/feedback/`)**: `Alert`, `Toast`, `Modal`, `ConfirmationDialog`, `ErrorState`, `OfflineIndicator`
- **Layout (`src/components/common/`)**: `Container`, `PageHeader`, `SectionHeader`, `Breadcrumb`, `ResponsiveGrid`
- **Navigation (`src/components/navigation/`)**: `PublicNavbar`, `MobileNavigation`, `BrandLogo`, `NavigationLink`

## 5. Public Navbar Specifications
- Height: `80px`, background `#FFFFFF`, bottom border `#E2E8F0`, max content width `1280px`, horizontal padding `24px`.
- Left: `BrandLogo` (`40px` icon, `20px` brand name, supporting text `Campus Transportation Management`).
- Center: `Home`, `About`, `Features`, `How It Works`, `Contact` (`14px`, `28px` gap on desktop, `#EBF4FD` active state).
- Right: `Login Portal` primary button (`42px` height, `6px` radius, `ArrowUpRight` icon).
- Responsive mobile menu drawer below `900px` with `Escape` key support and focus management.
