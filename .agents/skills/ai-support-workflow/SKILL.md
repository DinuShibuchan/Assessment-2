---
name: ai-support-workflow
description: Procedures and standards for AI-assisted coding, agentic development, and validation of AI-generated support platform code.
---

# AI Support Platform Development Workflow & Validation Skill

This skill defines the development procedures, prompts, validation criteria, and agentic workflows for the AI-Powered Smart Support & Issue Tracking Platform.

## 1. AI-Assisted Generation Standards
When generating components, services, or models:
- Verify standalone Angular configuration with Signals (`signal`, `computed`, `effect`).
- Validate `ChangeDetectionStrategy.OnPush` on every component.
- Ensure strict TypeScript typing with zero `any`.
- Adhere to the Atomic Design folder structure (`atoms`, `molecules`, `organisms`, `templates`, `pages`).

## 2. Agentic Coding Execution
- One complete feature (e.g. Activity Timeline or Ticket Filtering) is built autonomously by the agent and subjected to strict unit tests.
- Record prompts, generated artifacts, review notes, and adjustments made.

## 3. Code Validation Checklist
Before merging any AI-generated code:
- **Security:** Sanitize user input in ticket descriptions and comments against XSS.
- **Performance:** Check that all lists use `@for (...; track item.id)` and that signals avoid redundant recalculations.
- **State Integrity:** Confirm that components never bypass `TicketStore` or mutate state directly.
- **Error Handling:** Check network timeout and failure scenarios in `HttpClient` calls.
