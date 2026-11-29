# Project Foundation Requirements

## Scope

This feature establishes the initial runnable server foundation for AgentClinic.

- Add the server entry point and Express configuration.
- Add a minimal AgentClinic home page.
- Build the home page from header, main, and footer server-rendered components, each in its own source file.
- Add health and application startup checks.
- Confirm the TypeScript build runs from the repository.

## Decisions

- Use Node.js with server-side TypeScript and Express.
- Keep the initial implementation small and focused.
- Use strict TypeScript configuration and the existing TypeScript build command.
- Prefer progressive server-rendered application structure rather than a browser-only app.
- Render the minimal home page as server-rendered HTML.
- Keep the header, main, and footer components in separate files under `src/components/`.

## Context

AgentClinic serves course students and conference demo users. The foundation must provide a dependable and approachable application shell that can later support agent profiles, ailments, therapies, and appointment booking.

The initial home page should establish the product identity and provide a usable entry point without implementing later dashboard features.

The implementation should follow the product mission and keep the architecture maintainable for the typed SQLite-backed features planned in later phases.
