# Catalog: every preview section (searchable)

Generated from `src/preview/registry.js`. Each row = one preview section. Live route: `http://localhost:5173/#/<category>/<section-id>`.
Search this file (Grep) by keyword, e.g. `pricing`, `kanban`, `invoice`, `otp`. The "Demo source" column shows the file whose `render` shows how to compose it (copy its usage).

## 1. Design System  (`design-system`)
Color, typography, spacing, elevation, sizing and interaction-state foundations shared by every component.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `colors` | Colors | One brand hue, a slate neutral ramp, and four semantic colors. Click a swatch to copy its value. | palette brand slate semantic | src/preview/pages/design-system.jsx |
| `typography` | Typography | Inter for UI text, JetBrains Mono for code. A six-step heading hierarchy plus body and caption styles. | font heading text | src/preview/pages/components.jsx, src/preview/pages/design-system.jsx |
| `spacing` | Spacing, radius & elevation | A 4-px base spacing scale, four radii, and five shadow levels. | shadow border radius elevation space | src/preview/pages/design-system.jsx |
| `controls` | Control sizing | Buttons, inputs and selects share the same height scale so rows always align. | button size input height | src/preview/pages/design-system.jsx |
| `icons` | Iconography | Lucide icons at 16 / 20 / 24 px with 1.5–2px stroke. Always paired with a text label or aria-label. | lucide icon size | src/preview/pages/design-system.jsx |
| `breakpoints` | Responsive breakpoints | Mobile-first. Layouts collapse from multi-column to single-column below `lg`. | responsive mobile tablet desktop | src/preview/pages/design-system.jsx |
| `states` | Interaction states | Every interactive control supports default, hover, focus, active, disabled, loading, success and error. | hover focus active disabled loading error success | src/preview/pages/design-system.jsx |
| `dark-mode` | Dark mode | Every component and block follows the active theme. Your choice is saved and defaults to your OS setting. | theme light dark appearance toggle | src/preview/pages/design-system.jsx |

## 2. Components  (`components`)
Core UI building blocks — buttons, badges, avatars, cards, progress, tooltips and more.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `button` | Button | Primary action carrier. Variants express importance; sizes match the control height scale. | cta action click | src/preview/pages/components.jsx |
| `button-group` | Button Group | Joined buttons for related actions, segmented choices and split buttons. | segmented split | src/preview/pages/components.jsx |
| `badge` | Badge | Compact status and category labels. | tag label status pill | src/preview/pages/components.jsx |
| `avatar` | Avatar | User images with initials fallback, status dot and stacked groups. | user profile picture | src/preview/pages/components.jsx |
| `card` | Card | Container for related content with optional header, footer and interactive hover. | panel container | src/preview/pages/components.jsx, src/preview/pages/phase3.jsx |
| `separator` | Separator | Visually divides content horizontally or vertically. | divider hr line | src/preview/pages/components.jsx |
| `skeleton` | Skeleton | Placeholder shapes that mirror the final layout while data loads. | loading placeholder shimmer | src/preview/pages/components.jsx |
| `spinner` | Spinner | Indeterminate loading indicator in three sizes. | loader loading | src/preview/pages/components.jsx |
| `progress` | Progress | Linear and circular progress with semantic tones and a live value. | bar meter | src/preview/pages/components.jsx |
| `tooltip` | Tooltip | Short hints on hover and keyboard focus. Dismiss with Escape. | hint help | src/preview/pages/components.jsx |
| `kbd` | Kbd | Keyboard shortcut hints. | keyboard shortcut key | src/preview/pages/components.jsx |
| `typography` | Typography | Article typography with headings, lists, quotes and inline code. | prose text article | src/preview/pages/components.jsx, src/preview/pages/design-system.jsx |
| `aspect-ratio` | Aspect Ratio | Keeps media at a fixed ratio regardless of container width. | image video ratio | src/preview/pages/components.jsx |
| `item` | Item | Flexible list row with icon/avatar, text, meta and trailing action. | list row | src/preview/pages/components.jsx |
| `marker` | Marker | Inline highlights and status markers (with optional live pulse). | highlight mark dot | src/preview/pages/components.jsx |
| `empty-state` | Empty State | Guides users when there is no content, with a clear next action. | no data blank | src/preview/pages/components.jsx |
| `timeline` | Timeline | Vertical timeline for order tracking, audit logs and history. | activity log history tracking status | src/preview/pages/phase1.jsx |

## 3. Form Elements  (`forms`)
Accessible inputs, selection controls, date pickers, OTP, file upload and multi-step surveys.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `input` | Input & Input Group | Text inputs with labels, hints, success/error feedback, addons and icons. | text field validation | src/preview/pages/forms.jsx |
| `textarea` | Textarea | Multi-line text with live character counter. | multiline | src/preview/pages/forms.jsx |
| `label-field` | Label & Field | Field wires label, helper text and error to the control via aria-describedby; the required marker is decorative. | required aria validation | src/preview/pages/forms.jsx |
| `choice` | Checkbox & Radio Group | Checkbox supports indeterminate state; radios use roving tabindex with arrow-key navigation. | check radio option | src/preview/pages/forms.jsx |
| `switch-toggle` | Switch, Toggle & Toggle Group | Binary settings and pressed-state buttons. | on off bold italic | src/preview/pages/forms.jsx |
| `slider` | Slider | Native range input, fully keyboard accessible. | range volume | src/preview/pages/forms.jsx |
| `select` | Select, Native Select & Combobox | Native for simplicity, custom listbox for rich options, combobox for search and multi-select. | dropdown searchable autocomplete | src/preview/pages/forms.jsx |
| `calendar` | Calendar & Date Picker | Accessible month grid with roving focus. | date time | src/preview/pages/forms.jsx |
| `otp` | Input OTP | Segmented one-time code input with auto-advance, backspace and paste. | code verification pin | src/preview/pages/forms.jsx |
| `questionnaire` | Questionnaire | Step-by-step survey with progress and mixed question types. | survey quiz wizard | src/preview/pages/forms.jsx |
| `upload` | Attachment / File Upload | Drag & drop or browse, with per-file progress, size validation and removal. | file drop attachment image | src/preview/pages/forms.jsx |
| `rating` | Rating Input | Star rating with hover preview, half stars and keyboard control. | stars review feedback | src/preview/pages/phase1.jsx |
| `date-range` | Date Range & Time Picker | Range selection with presets, plus 12-hour time and time-range inputs. | calendar booking period filter schedule | src/preview/pages/phase1.jsx |
| `rich-text` | Rich Text Editor | WYSIWYG editor with headings, lists, quotes, code, links and a live HTML preview. | wysiwyg cms blog notice description editor | src/preview/pages/phase1.jsx |

## 4. Navigation  (`navigation`)
Breadcrumbs, navbars, sidebars, menus, tabs, pagination, command palette and resizable layouts.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `breadcrumb` | Breadcrumb | Shows page location; collapses long paths. | path trail | src/preview/pages/navigation.jsx |
| `navigation-menu` | Navigation Menu | Desktop navigation with rich hover/click panels. Escape closes. | mega menu header | src/preview/pages/navigation.jsx |
| `navbar` | Navbar | Responsive top bar. Collapses into a menu on screens below 768px. | header top bar | src/preview/pages/navigation.jsx |
| `sidebar` | Sidebar | Collapsible app navigation with sections, badges and a user footer. | side nav drawer | src/preview/pages/navigation.jsx |
| `menubar` | Menubar | Desktop-style application menu with keyboard traversal (← → ↑ ↓). | file edit view | src/preview/pages/navigation.jsx |
| `pagination` | Pagination | Windowed page numbers with ellipsis. | pages next | src/preview/pages/navigation.jsx |
| `tabs` | Tabs | Three styles with arrow-key navigation and ARIA tab semantics. | tab panel | src/preview/pages/navigation.jsx |
| `menus` | Dropdown & Context Menu | Keyboard-navigable menus with icons, shortcuts, checkbox items and destructive actions. | dropdown context right click | src/preview/pages/navigation.jsx |
| `command` | Command Menu | Searchable command palette. Open with Ctrl/⌘ + K. | palette search spotlight | src/preview/pages/navigation.jsx |
| `resizable` | Resizable Layout | Drag the handle or use arrow keys to resize panels. | split pane panel | src/preview/pages/navigation.jsx |
| `stepper` | Stepper | Multi-step progress for checkout, admission and onboarding — horizontal or vertical, with clickable completed steps. | wizard steps progress checkout | src/preview/pages/phase1.jsx |

## 5. Overlays & Interactions  (`overlays`)
Dialogs, sheets, drawers, popovers, accordions, carousels, toasts and alerts.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `dialog` | Dialog & Alert Dialog | Modal dialogs trap focus, close on Esc and restore focus. Alert dialogs require an explicit choice. | modal popup confirm | src/preview/pages/overlays.jsx |
| `sheet` | Sheet & Drawer | Edge-anchored panels; the drawer supports drag-to-dismiss on mobile. | side panel slide bottom sheet | src/preview/pages/overlays.jsx |
| `popover` | Popover & Hover Card | Non-modal floating content, triggered by click or hover/focus. | floating tooltip card | src/preview/pages/overlays.jsx |
| `collapsible` | Collapsible & Accordion | Progressive disclosure for secondary content and FAQs. | expand collapse faq | src/preview/pages/overlays.jsx |
| `carousel` | Carousel | Swipe, drag, use arrow keys or the dots. Auto-play pauses on hover. | slider slideshow | src/preview/pages/overlays.jsx |
| `toast` | Toast | Transient, non-blocking notifications announced to screen readers (aria-live). | notification snackbar | src/preview/pages/overlays.jsx |
| `alert` | Alert | Inline messages in four semantic tones. | banner message callout | src/preview/pages/overlays.jsx |
| `scroll-area` | Scroll Area | Keyboard-focusable scroll regions with slim scrollbars. | overflow list | src/preview/pages/overlays.jsx |

## 6. Data Display  (`data-display`)
Tables, data tables, chat messages, code blocks, traces and direction support — plus advanced patterns.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `table` | Table | Semantic, horizontally scrollable table with caption and sticky-style header. | rows columns grid | src/preview/pages/data-display.jsx |
| `data-table` | Data Table | Search, filter, sort (click headers), select rows and paginate — with loading, empty and error states. | sort filter search paginate | src/preview/pages/data-display.jsx |
| `chart` | Chart | Chart card with legend toggles, accessible summary and a table alternative. See the Charts & Analytics page for every chart type. | graph analytics | src/preview/pages/data-display.jsx |
| `code` | Code Block | Syntax-tinted code with line numbers and a copy button. | snippet pre | src/preview/pages/data-display.jsx |
| `bubble` | Bubble | Chat bubbles with timestamps, delivery status and a typing indicator. | chat message | src/preview/pages/data-display.jsx |
| `message` | Message & Message Scroller | Conversation log with auto-scroll, “jump to latest” and a composer. Try sending a message. | chat conversation scroll | src/preview/pages/data-display.jsx |
| `trace` | Trace | Waterfall timeline of nested spans for a request or job. | timeline waterfall performance span | src/preview/pages/data-display.jsx |
| `direction` | Direction | Switch between LTR and RTL layouts to verify bidirectional support. | rtl arabic i18n | src/preview/pages/data-display.jsx |
| `adv-table` | Advanced: Interactive table | Sortable, searchable, selectable table with pagination (see Data Display for state variants). | data table advanced | src/preview/pages/advanced.jsx |
| `adv-search` | Advanced: Searchable dropdowns | Combobox patterns for single and multi selection. | autocomplete select | src/preview/pages/advanced.jsx |
| `adv-upload` | Advanced: File upload interface | Drag & drop with progress and validation (try a file larger than 1MB). | attachment | src/preview/pages/advanced.jsx |
| `adv-notifications` | Advanced: Notification system | Badge, inbox popover and toast working together. | alerts bell | src/preview/pages/advanced.jsx |
| `adv-messaging` | Advanced: Messaging interface | Conversation list, chat thread, typing indicator and responsive single-pane behavior on mobile. | chat inbox | src/preview/pages/advanced.jsx |
| `adv-multistep` | Advanced: Multi-step form | Stepper with per-step validation and animated transitions. | wizard onboarding | src/preview/pages/advanced.jsx |
| `adv-sortable` | Advanced: Drag & drop list | Reorder items with mouse, touch or keyboard — useful for menus, categories and checklists. | dnd sort reorder drag | src/preview/pages/phase1.jsx |
| `adv-kanban` | Advanced: Kanban board | Drag cards across columns; add and delete tasks; fully keyboard accessible. | dnd tasks trello board status | src/preview/pages/phase1.jsx |
| `adv-calendar` | Advanced: Full calendar | Month, week and day views with event creation, editing and drag-to-reschedule. | schedule events appointment timetable routine | src/preview/pages/phase1.jsx |
| `adv-tree` | Advanced: Tree view | Expandable hierarchy with full keyboard support — file explorers, categories and nested navigation. | folders nested hierarchy explorer categories | src/preview/pages/phase3.jsx |
| `adv-orgchart` | Advanced: Org chart | Hierarchy chart with collapsible branches, zoom and selection. | organization team structure hierarchy staff | src/preview/pages/phase3.jsx |

## 7. Website Blocks  (`website-blocks`)
Global layout, marketing sections, authentication, pricing, help center and error pages.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `announcement` | Announcement Bar | Dismissible promo or release banner above the header. | banner promo | ? |
| `header` | Header & Navbar | Simple top bar with logo, flat links and actions. Collapses to a mobile menu below 768px. | navbar top plain links | ? |
| `mega-menu` | Mega Menu | Hover or click “Product” to reveal a rich multi-column panel. | navigation panel | src/preview/pages/website-blocks.jsx |
| `dropdown-nav` | Dropdown Navigation | Compact account and resources dropdowns with keyboard support. | menu account | src/preview/pages/website-blocks.jsx |
| `mobile-nav` | Mobile Navigation Drawer | Full-height off-canvas menu for small screens. | hamburger off-canvas | src/preview/pages/website-blocks.jsx |
| `breadcrumb-nav` | Breadcrumb Navigation | Page header with breadcrumb and title. | path | src/preview/pages/website-blocks.jsx |
| `footer` | Footer | Multi-column footer (dark) and a minimal variant (light). | bottom links | ? |
| `back-to-top` | Back to Top Button | Appears after scrolling and smoothly returns to the top. | scroll | src/preview/pages/website-blocks.jsx |
| `cookie` | Cookie Consent Banner | Accept, reject or customize with granular preferences. | gdpr privacy | src/preview/pages/website-blocks.jsx |
| `hero` | Hero Section | Split hero with social proof and a centered variant with an email capture. | landing banner | src/preview/pages/phase3.jsx |
| `featured` | Featured Section | Highlight a single capability with media. |  | ? |
| `features` | Features Section | Icon grid and alternating list layouts. |  | ? |
| `services` | Services Section | Service cards with pricing hints. |  | ? |
| `products-sec` | Products Section | Product teaser cards for marketing pages. |  | ? |
| `categories` | Categories Section | Browse by category tiles. |  | ? |
| `popular` | Popular Items / Tools | Ranked list of most-used tools. |  | ? |
| `how` | How It Works | Numbered three-step process. |  | ? |
| `benefits` | Benefits Section | Outcome-led benefits with progress and stat cards. |  | ? |
| `why` | Why Choose Us | Dark trust-building grid. |  | ? |
| `stats` | Statistics / Achievements | Key numbers on a brand band. | numbers metrics | ? |
| `testimonials` | Testimonials | Rotating quote with selector dots. |  | ? |
| `reviews` | Customer Reviews | Rating summary, distribution and review list. |  | ? |
| `trusted` | Trusted By / Partners | Logo strip of customers. | logos clients | ? |
| `pricing` | Pricing Section | Monthly/yearly toggle with a highlighted plan. | plans | ? |
| `pricing-compare` | Pricing Comparison | Feature matrix across plans. |  | ? |
| `faq` | FAQ Section | Accordion with keyboard navigation. |  | ? |
| `blog` | Blog / Latest Articles | Article cards with category and author. |  | ? |
| `cta` | Call to Action | Gradient CTA panel. |  | ? |
| `newsletter` | Newsletter Subscription | Email capture with validation, loading and success states. |  | ? |
| `trust-badges` | Trust Badges | Security, privacy and guarantee badges. |  | ? |
| `gallery` | Image Gallery | Masonry-style grid with a lightbox dialog. | lightbox photos | ? |
| `video` | Video Section | Poster with play overlay. |  | ? |
| `login` | Login | Validation, show/hide password, error and success states. | sign in auth | ? |
| `signup` | Signup / Registration | Password strength meter and terms consent. | register | ? |
| `forgot` | Forgot Password | Request a reset link. |  | ? |
| `reset` | Reset Password | Set a new password with confirmation. |  | ? |
| `verify-email` | Email Verification | Resend with cooldown timer. |  | ? |
| `2fa` | Two-Factor Authentication | OTP entry (code 123456). | otp mfa | ? |
| `contact` | Contact Form & Information | Validated contact form with details and a map placeholder. |  | ? |
| `about` | About Us | Story, stats and values. |  | src/preview/pages/phase3.jsx |
| `team` | Team Members | Team grid with staggered entrance. |  | ? |
| `plans` | Pricing Plans | Plan cards as used on checkout and upgrade screens. |  | ? |
| `subscription` | Subscription Management | Plan, usage, payment method and billing history. | billing | ? |
| `profile` | User Profile | Cover, avatar, stats and tabs. |  | ? |
| `account` | Account Settings | Profile form, notification switches and danger zone. |  | ? |
| `help` | Help Center | Search-first help hub with categories and FAQs. | support docs | ? |
| `article` | Blog Article | Long-form reading layout. |  | ? |
| `search-results` | Search Results | Filter tabs and highlighted matches. |  | ? |
| `empty-page` | Empty State | Full-page empty state. |  | ? |
| `error-page` | Error Page | Generic recoverable error. |  | ? |
| `404` | 404 Page | Not found. |  | ? |
| `500` | 500 Error Page | Server error with retry. |  | ? |
| `maintenance` | Maintenance Page | Live countdown and notify action. |  | ? |
| `map` | Interactive Map | Pan and zoom map with focusable pins. Swap the SVG layer for Leaflet or Mapbox in production. | location pins contact address | src/preview/pages/phase3.jsx |
| `store-locator` | Store Locator | Searchable store list synced with the map, with open/closed status. | branches find nearest map list shops | src/preview/pages/phase3.jsx |

## 8. Dashboard Blocks  (`dashboard-blocks`)
Headers, stat cards, analytics, user and role management, settings and notification center.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `dash-header` | Dashboard Header | Page title, search, notification popover and account menu. | topbar | ? |
| `dash-sidebar` | Dashboard Sidebar | Collapsible navigation with sections, badges and user footer. | nav | ? |
| `welcome` | Welcome / Greeting | Personalized greeting with key call-outs. |  | ? |
| `stat-cards` | Statistics Cards | KPIs with trend and sparkline, with a loading skeleton. | kpi metrics | src/preview/pages/dashboard-blocks.jsx |
| `analytics` | Analytics Overview | Primary trend chart with range filter and a traffic donut. | charts | ? |
| `activity` | Recent Activity | Animated timeline. |  | ? |
| `quick-actions` | Quick Actions | Shortcut tiles for common tasks. |  | ? |
| `data-table-section` | Data Table Section | Searchable, sortable, filterable orders table. |  | ? |
| `toolbar` | Search & Filter Toolbar | Combined search, selects and removable filter chips. | filters | ? |
| `user-mgmt` | User Management | Inline role editing, suspend/remove and an invite dialog. | users team | ? |
| `roles` | Role & Permission Management | Permission matrix with dirty-state save. | rbac access | ? |
| `reports` | Reports & Analytics | Revenue chart and downloadable reports list. |  | ? |
| `settings` | System Settings | Tabbed settings with unsaved-changes handling. |  | ? |
| `notif-center` | Notification Center | Read/unread filter, mark-all-read and delete. |  | ? |
| `invoice` | Invoice | Print-ready invoice with line items, tax, discount, status and actions. | bill billing pdf print fee | src/preview/pages/phase1.jsx |
| `receipt` | POS Receipt | Thermal-style receipt with barcode and change calculation. | pos print order sale bill thermal | src/preview/pages/phase1.jsx |
| `attendance-sheet` | Attendance Sheet | Mark present, late or absent per student with live totals. | school roll call student class present absent | ? |
| `class-routine` | Class Routine | Weekly timetable with today highlighted and a details line. | timetable schedule school periods | ? |

## 9. Storefront Blocks  (`storefront-blocks`)
Store header, product grid, filters, details, cart, checkout and reviews.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `store-header` | Store Header | Promo strip, search, cart badge and category nav. Collapses to a drawer on mobile. |  | ? |
| `store-hero` | Store Hero / Banner | Primary campaign banner with two secondary tiles. | banner campaign | ? |
| `categories` | Product Categories | Round category tiles. |  | ? |
| `featured` | Featured Products | Product cards with wishlist and add-to-cart. |  | ? |
| `grid` | Product Grid & Filters | Live filtering, sorting and pagination. Filters move into a drawer on mobile. | catalog list | src/preview/pages/storefront-blocks.jsx |
| `filters` | Product Filters | Standalone filter panel. |  | ? |
| `details` | Product Details | Gallery, variants, quantity, add to cart and accordion. | pdp | ? |
| `gallery` | Product Gallery | Thumbnail switcher with fade transition. |  | ? |
| `cart` | Shopping Cart | Quantity steppers, removal, promo code (try SAVE10) and live totals. |  | ? |
| `checkout` | Checkout | Three-step checkout with validation and confirmation. | payment | ? |
| `order-summary` | Order Summary | Totals, discount, shipping and tax. |  | ? |
| `reviews` | Customer Reviews | Rating breakdown and verified reviews. |  | ? |
| `related` | Related Products | Cross-sell grid. |  | ? |
| `store-footer` | Store Footer | Links, contact, newsletter and payment methods. |  | ? |
| `pos-screen` | POS Screen | Product grid, live order, discount, cash/card payment with change calculation. | point of sale cashier billing checkout counter | ? |
| `restaurant-menu` | Restaurant Menu & Order | Category tabs, veg filter, dish cards and a live order summary. | food dishes cafe menu order | ? |
| `reservation` | Table Reservation | Date, guests, time slots with unavailable states and validation. | booking restaurant table slot | ? |
| `mobile-recharge` | Mobile Recharge Flow | Number, plan and confirm steps with validation and a success state. | topup prepaid plan data pack telecom | ? |

## 10. Charts & Analytics  (`charts`)
Area, bar, line, pie, donut, radar, radial, composed, scatter, funnel and heatmap charts.

| Section id | Title | What it is | Keywords | Demo source |
|---|---|---|---|---|
| `area` | Area chart | Trend over time with gradient fill, series toggles and a date-range filter. | trend visitors | src/preview/pages/charts.jsx |
| `bar` | Bar & stacked charts | Compare categories; stack to show composition; horizontal for long labels. | column compare stacked | src/preview/pages/charts.jsx |
| `line` | Line chart | Precise trends and multi-series comparison. | revenue | src/preview/pages/charts.jsx |
| `pie` | Pie & donut charts | Part-to-whole with ≤ 6 slices. | donut share | src/preview/pages/charts.jsx |
| `radar-radial` | Radar & radial charts | Multi-metric comparison and goal progress. | spider goals | src/preview/pages/charts.jsx |
| `composed` | Composed chart | Bars and a line sharing one axis. | combo mixed | src/preview/pages/charts.jsx |
| `scatter` | Scatter chart | Relationship between two variables; bubble size adds a third. | correlation bubble | src/preview/pages/charts.jsx |
| `funnel` | Funnel chart | Conversion stages from visitor to paid customer. | conversion pipeline | src/preview/pages/charts.jsx |
| `heatmap` | Heatmap | Activity density by weekday and hour. Cells are focusable for keyboard users. | activity density calendar | src/preview/pages/charts.jsx |
| `chart-states` | Loading, empty & error states | Every chart card can display these states; Retry re-fetches. | skeleton failed | src/preview/pages/charts.jsx |

## 11. Page Templates  (`templates`)
Four complete, interactive websites that combine the components and blocks.

Full pages: see `references/templates.md`.


Total sections: 178
