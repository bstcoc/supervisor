# Delegate brief

Fill in the task before dispatch. Choose one role per call. This example uses the default implementation route after capability validation.

```json
{
  "role": "implementation",
  "isolation": "worktree",
  "target": {
    "providerInstanceId": "claudeAgent",
    "model": "claude-opus-5-5"
  },
  "task": "<completed brief below>"
}
```

## Task template

```text
Goal: <one outcome and its scope boundaries>
Context: <repository instructions, relevant paths, decisions and dependencies>
Revision: <expected base SHA or PR URL and exact head SHA>
Acceptance: <observable criteria and edge cases>
Verification: <commands or read-only checks and expected results>
Permissions: <role-specific limits below, including explicit publication permissions>

Work independently. Do not spawn other agents or merge.
Return done, blocked or needs-decision in your final answer. Include evidence,
checks run, failures, remaining risks and any decision needed. Include branch,
commit SHA and PR URL when applicable. Never include secrets.
```

## Role-specific limits

- **Implementation** (`implementation`, worktree). Stay within assigned files. Run the repository checks. State separately whether commits, pushes and PR creation are authorized. Default to local changes only. Report incomplete checks honestly. For PR work, finish with the full PR URL, head SHA, checks and review state. Leave CI watching to the parent.
- **Review** (`review`, shared). Read only. Verify the requested head and compare it with its base. Report a blocker if the diff is unavailable. Return findings as `high|medium|low path:line — impact and proposed fix`, or state that no findings were identified and list any testing gaps. Leave publication to the parent.
- **Arbitration** (`review`, shared). Read only. Weigh the disputed alternatives against the supplied evidence. Return a recommendation, trade-offs and what would change your conclusion.

Use this target for review. Change only `reasoningEffort` to `high` for arbitration.

```json
{
  "role": "review",
  "isolation": "shared",
  "target": {
    "providerInstanceId": "codex",
    "model": "gpt-6.3-astra",
    "options": { "reasoningEffort": "medium" }
  },
  "task": "<completed brief with revision and evidence>"
}
```
