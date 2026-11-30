# Coding Standards & Architectural Rules for Smart Issue Tracker

## 1. Component Architecture & Atomic Design
- All components must follow Brad Frost's Atomic Design methodology:
  - `atoms/`: Basic UI building blocks (Button, Badge, Input, Select, Avatar, Icon, Spinner).
  - `molecules/`: Simple combinations of atoms (SearchBar, StatCard, FilterDropdown, CommentItem, UserBadge).
  - `organisms/`: Complex distinct UI sections (TicketTable, ActivityTimeline, MetricsGrid, TicketForm, CommentComposer).
  - `templates/`: Layout wrappers with content projection/slots (MainLayout, DashboardLayout, TicketDetailLayout).
  - `pages/`: Smart container route views (DashboardPage, TicketListPage, TicketDetailPage, TicketCreatePage, TicketEditPage).
- All components must be Standalone components (`standalone: true`).
- Change detection strategy must be strictly `ChangeDetectionStrategy.OnPush`.

## 2. State Management with Angular Signals
- The application state must be centralized in `TicketStore` (`providedIn: 'root'`).
- Components must NEVER maintain their own detached copies of the ticket list or directly modify ticket data.
- Keep writable signals strictly private (`_tickets`, `_filterState`, `_isLoading`, `_error`).
- Expose state strictly via readonly signals (`asReadonly()`) or `computed()` values.
- All modifications must go through dedicated store methods (`createTicket`, `updateTicket`, `deleteTicket`, `updateStatus`, `updateAssignment`, `addComment`).
- Updates must be immutable using `set()` or `update()`.
- Derived state (counts, overdue tickets, high-priority, filtered lists, monthly summary) must be derived using `computed()` signals.
- Filter, search, and sort states must persist in the store during cross-route navigation.

## 3. Performance & Rendering
- Use the modern `@for` control flow block with explicit `track ticket.id` to prevent unnecessary DOM re-renders.
- Lazy load all feature routes (`loadComponent`).
- Avoid unnecessary API calls; synchronize store state upon successful mutations.
- Keep CSS lightweight and avoid heavy external UI libraries that inflate bundle size.

## 4. Linting & Code Quality
- Follow ESLint flat configuration (`eslint.config.js`).
- Enforce strict TypeScript typing (`no-explicit-any`, strict null checks).
- Clean code with consistent naming conventions and zero dead code.

## 5. AI Integration Standards
- The AI feature must be decoupled through a dedicated `AiService`.
- Must provide explicit UI states: Idle, Loading (with accessible spinner/shimmer), Success (with preview/apply action), and Error (with user feedback).
