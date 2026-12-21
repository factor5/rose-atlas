---
name: tdd
description: Test-driven development with this repo's Vitest unit tests and Playwright BDD scenarios. Use when building a feature or fixing a bug test-first, when the author mentions "red-green-refactor", or when /implement reaches a seam worth a test.
---

# Test-Driven Development

TDD is the red → green loop. This skill is the reference that makes that loop produce tests worth keeping: what a good test is, where tests go, the anti-patterns, and the rules of the loop. Every section applies on every cycle: consult them before and during the loop, not after.

When exploring the codebase, read `GLOSSARY.md` (if it exists) so test names and interface vocabulary match the project's domain language, and respect ADRs in the area you're touching.

## What a good test is

Tests verify behavior through public interfaces, not implementation details. Code can change entirely; tests shouldn't. A good test reads like a specification: "user can checkout with valid cart" tells you exactly what capability exists, and it survives refactors because it doesn't care about internal structure.

See [tests.md](tests.md) for examples and [mocking.md](mocking.md) for mocking guidelines.

## Seams: where tests go

A **seam** is the public boundary you test at: the interface where you observe behavior without reaching inside. Tests live at seams, never against internals.

**Test only at pre-agreed seams.** Before writing any test, write down the seams under test and confirm them with the author. No test is written at an unconfirmed seam. You can't test everything, so agreeing the seams up front is how testing effort lands on the critical paths and complex logic instead of every edge case.

Ask: "What's the public interface, and which seams should we test?" Give each proposed seam a one-line note on what it catches and what it misses.

When the shape of that interface is itself in question (how deep the module is, where the seam belongs, what the interface should expose), call the Skill tool with "codebase-design" for the vocabulary. It is the shared source of the module, interface, depth, seam, adapter, leverage and locality terms, and it is a reference to consult, not a session to run.

## Anti-patterns

- **Implementation-coupled**: mocks internal collaborators, tests private methods, or verifies through a side channel (querying the database instead of using the interface). The tell: the test breaks when you refactor but behavior hasn't changed.
- **Tautological**: the assertion recomputes the expected value the way the code does (`expect(add(a, b)).toBe(a + b)`, a snapshot derived by hand the same way, a constant asserted equal to itself), so it passes by construction and can never disagree with the code. Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec.
- **Mock drift**: a boundary mock returns, raises or writes something the real dependency never would, so the test passes against behaviour that doesn't exist. Take the mock's behaviour from an independent source of truth too: a recorded response, the dependency's docs or types, a contract test.
- **Horizontal slicing**: writing all tests first, then all implementation. Bulk tests verify _imagined_ behavior: you test the _shape_ of things rather than user-facing behavior, the tests go insensitive to real changes, and you commit to test structure before understanding the implementation. Work in **vertical slices** instead: one test → one implementation → repeat, each test a **tracer bullet** that responds to what the last cycle taught you.

## Rules of the loop

- **Red before green.** Write the failing test first, then only enough code to pass it. Don't anticipate future tests or add speculative features.
- **One slice at a time.** One seam, one test, one minimal implementation per cycle.
- **Refactoring is not part of the loop.** It belongs to the review stage (see the `spec-review` skill), not the red → green implementation cycle.

## In this repo

The overrides below win over anything above (CLAUDE.md "Tests", and `tests/README.md` once it exists). The test stack arrives with roadmap milestone 1 in `docs/plan.md`; until then, set it up the way the plan describes rather than inventing another.

- **Two kinds of test.** Logic (catalogue search and filters, the data pipeline and its schema, store functions, calendar and weather rules) is tested with **Vitest** next to the code. What a person does on screen is a **Playwright BDD scenario** in a feature file, in Bulgarian screen terms. A behaviour change updates its existing test or scenario in the same PR rather than adding a near-duplicate.
- **The seams:** the screens through the Playwright step helpers (what a person taps and reads), the catalogue through its store's public functions and `catalogue.json`, the pipeline through its scripts' inputs and outputs, personal data through the user store's interface. Don't reach into a component's internals or Firestore documents past those.
- **What earns a test:** behaviour that could break silently: search in Latin and Cyrillic, every filter, anything that writes personal data, offline use, and the pipeline's refusal of images without licence data or roses without Bulgarian text.
- **Boundaries:** Firebase is tested against the Firebase emulator, never the real project; the clock is fixed in tests; network for catalogue images is stubbed. Don't add other mocks.
- **No fixed waits.** Wait for a condition (`await expect(...)`, `expect.poll`), never `waitForTimeout`.
- **Known bugs** are marked `test.fail()` with a comment; never `test.skip`, `test.only` or `test.fixme`, and never weaken a test to get green.
- **The loop:** red is the one Vitest file or `npx playwright test <file> -g "<name>"` failing for the right reason; green is the same command passing; then `tools/check.sh` at the end.

The TypeScript examples in [tests.md](tests.md) and [mocking.md](mocking.md) show the principles; apply them through the seams here.
