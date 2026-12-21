<!--
Keep PRs focused: one feature or fix per PR.
The title matters twice: it becomes the squash commit on main. Write it as a
conventional commit, lowercase after the colon: feat(core): do the thing.
Valid types: feat, fix, perf, refactor, docs, test, build, chore, ci.
Scope is optional and names the area: core, video, contract, repo, deps.
If this PR is stacked, start the body with: > Stacked on #123. Merge that first.
-->

## Summary

<!-- Up to three sentences: what changes for the reader, then why. Link any related issue with `Closes #123`. -->

## Proof

<!--
This package has no application UI of its own. Use test output, generated-image comparisons, encoding metadata, or a Before/After measurements table.
Delete this section entirely for pure docs or repo-plumbing PRs.
-->

## Changes

<!-- Bullet list of the concrete changes. -->

-
-

## Type of change

- [ ] `feat`: new feature
- [ ] `fix`: bug fix
- [ ] `refactor`: no behavior change
- [ ] `perf`: performance improvement
- [ ] `docs`: documentation only
- [ ] `test`: tests only
- [ ] `build` / `ci` / `chore`: tooling, CI, deps
- [ ] Breaking change (note in title with `!` after the type or scope)

## Test plan

<!-- Check off what you ran. Explain anything skipped. -->

- [ ] `npm test` passes
- [ ] `npm pack --dry-run` includes only intended package files
- [ ] Consumer impact considered for Geoid/Pond or other downstream harnesses
