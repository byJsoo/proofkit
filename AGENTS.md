# Repository agent instructions

- Run `npm test` before finishing code changes.
- Keep proofkit focused on deterministic proof-media composition and contracts. Do not pull app lifecycle, sandboxing, input automation, fixture seeding, or framework-specific window management into the core.
- Preserve the public CommonJS/ESM dual entry points and update `contract.d.ts` whenever runtime exports or options change.
- proofkit ships no bundled wallpaper or operating-system artwork. Apps supply their own wallpaper assets explicitly.
- Do not edit generated vendor copies in consuming repositories as a substitute for changing this canonical repository.

## GitHub and PR hygiene

The repository squash-merges everything: each PR becomes exactly one commit on `main`, and the PR title becomes that commit's title. Write titles as conventional commits and treat them as the permanent public record:

- Format: `type(scope): lowercase description`, no trailing period. Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `chore`, `ci`. Scope is optional and names the area: `core`, `video`, `contract`, `repo`, `deps`. Example: `fix(core): keep cropped windows inside the frame`.
- Breaking changes add `!` before the colon: `feat(contract)!: require explicit wallpaper assets`.
- Write the description for a reader of the changelog: what changes for them, not what you did mechanically. Imperative mood, no capitalization except proper nouns.
- Individual commits inside the PR use the same format; they become the squash commit's body.
- Issue titles follow the same style where practical.
- CI enforces the title format; a failing "PR title" check means the title, not the code, needs fixing.

Merge only with squash (`gh pr merge --squash`), never merge or rebase strategies. Fill in the PR template sections rather than stripping them; use test output or measurements for proof because this package has no application UI of its own.
