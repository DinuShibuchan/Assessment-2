# Project Workspace Instructions

- Follow the rules defined in `.agents/rules/coding-standards.md`.
- Adhere to the Atomic Design component hierarchy (`atoms`, `molecules`, `organisms`, `templates`, `pages`).
- State management must be strictly handled through the centralized `TicketStore` using Angular Signals.
- All components must use `ChangeDetectionStrategy.OnPush` and `@for (...; track ...)`.
- Enforce strict ESLint flat config with `@angular-eslint` and `@typescript-eslint`.
