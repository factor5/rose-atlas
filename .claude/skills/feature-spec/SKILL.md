---
name: feature-spec
description: Run the spec Q&A with the author before building a new feature or a behaviour change in the Розов атлас app, and commit the agreed spec to docs/specs. Use before writing app code for something not yet decided, e.g. an item from "More ideas for later versions" in docs/plan.md.
---

Nothing gets built until the author has decided. Steps:

1. Read what `docs/plan.md` already says about it (features, UI design, data model, roadmap milestone) and an existing spec in `docs/specs/` as a model, if there is one. Don't re-ask what the plan already decides.
2. List the open decisions as short questions, each with 2 to 4 concrete options and your recommendation first. Typical ones: what exactly happens on screen and where (which tab: Discover, Catalogue, My garden, Guides, Profile), the Bulgarian wording, what is stored (catalogue JSON, Firestore, Storage, or nothing), offline and two-device behaviour, signed-out behaviour, edge cases (empty lists, missing images or licences, sign-in expired), what the tests cover, how many PRs.
3. Ask the author (AskUserQuestion, up to 4 questions per round). Don't decide for them; keep the author's own words where they gave reasons.
4. Write `docs/specs/<feature>.md` as current-state reference text: `# Spec: <Feature>`, `Status: agreed, <date>. Roadmap item: **<section> → <item>**.`, then Why, Behaviour or Screen, Data (catalogue, Firestore, Storage), Offline and other devices, Texts (Bulgarian), Tests, Out of scope.
5. Commit on its own as `docs: <feature> spec from the author's Q&A (<one-line summary>)`. The build follows in a separate commit or PR, finished with `/ship`.
