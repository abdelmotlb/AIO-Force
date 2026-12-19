---
name: feature-task-implementation
description: 'Use for implementing features or coding tasks. Present and confirm a high-level plan, implement the accepted approach, then return the changed files in a simple dependency-aware review order rather than an arbitrary file list.'
argument-hint: 'Describe the feature or task to implement'
user-invocable: true
---

# Feature and Task Implementation

Use this workflow whenever the user asks you to implement a feature or coding task.

## Procedure

1. **Understand the request.** Inspect only enough nearby code, tests, and applicable instructions to identify the likely implementation surface, relevant behavior, and a useful validation check. Ask a focused question if a decision that materially changes the solution is unclear.
2. **Present the proposal first.** Before editing files, give a concise, high-level outline of the parts you would create or change, the intended behavior, and the main validation you would run. Keep the outline proportional to the task; for a small task, a short list or sentence is enough.
3. **Wait for explicit approval.** For feature work and non-trivial coding tasks, do not begin implementation or make file changes until the user accepts the proposed direction. A request to implement the task is not itself approval of a proposal that has not yet been shown. Trivial, low-risk mechanical edits with an obvious intended result and no meaningful behavior or design choice may be made directly.
4. **If declined, offer alternatives.** Do not implement the declined proposal. Briefly suggest viable alternatives and explain their key tradeoffs; ask which direction the user prefers when needed.
5. **Implement the accepted approach.** Follow repository instructions and conventions, keep changes scoped, and provide concise progress updates during substantial work. If implementation reveals a material change in scope or approach, pause, explain the revised proposal, and get approval before proceeding with that change.
6. **Build the review sequence.** Before reporting completion, identify every added or modified source/config/test file for the task. Order them for review as one short reading flow, not alphabetically or as a repository tool happens to return them:
   - Public entry point or contract first.
   - Files that define the behavior or data flow next, in execution or dependency order.
   - Supporting implementation, configuration, and UI files after the files they support.
   - Tests last, grouped by the behavior they verify.
   Use the fewest practical groups. If the normal order would be unclear, number the files and add one short phrase explaining what context it provides for the next file.
7. **Validate and report.** Run the most focused relevant check available. Summarize what changed, the check result, and any meaningful unverified risks. The summary must include the **Changed files — review order** section below; do not replace it with an unstructured list of changed files.

## Completion Format

End implementation reports with this exact section structure, excluding unchanged files and generated/build artifacts:

```markdown
### Changed files — review order
1. `relative/path/to/first-file` — what to understand before reviewing the next file
2. `relative/path/to/second-file` — its role in the implementation flow

### Validation
- Check performed and result
- Any meaningful unverified risk
```

Keep the sequence simple and intentional: a reviewer should be able to follow the feature from its entry point or contract through its implementation and into its tests without jumping randomly between files.

## Interaction Rules

- Treat approval as applying only to the proposal the user saw. Do not silently expand the work beyond it.
- If the user requests a different approach, revise the outline and wait for confirmation before implementing it.
- Keep the trivial-change exception narrow: use it for clear mechanical fixes such as a typo or similarly isolated edit, not for changes that affect behavior, APIs, data, or architecture.
- Do not ask for approval again for routine details that fit within the accepted proposal and repository conventions.
