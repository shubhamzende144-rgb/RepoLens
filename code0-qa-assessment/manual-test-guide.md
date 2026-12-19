# Code0 Manual Test Guide

## Test discipline

- Run one test ID at a time and record the selected repository, provider/model
  (if shown), date/time, exact prompt, observed response, and evidence.
- Start repository-specific tests only after verifying the header/workspace
  identifies `shubhamzende144-rgb/repolens`, not Mustard or another repository.
- Treat the files visible in the editor and CodeZero’s indexed snapshot as
  potentially different. For an answer about working-tree changes, ask Code0 to
  identify whether it inspected the working tree or committed index.
- If the Code0 allowance or another required environment prerequisite prevents
  execution before a case can be run, mark it `Blocked` and record the
  limitation, not a product result. Use `Not Run` for cases not attempted for
  another reason. Do not retry by bypassing a usage limit.
- A response written by CodeZero is the system under test, not an independent
  oracle. Verify objective claims against the cited source, a direct file read,
  an actual test run, or a second tester. Do not mark the assistant’s confidence
  as verification.

## Installation, configuration, onboarding

1. Record OS, CodeZero version/build, install source, and initial configuration.
2. Follow the official install/login instructions available to the tester; do
   not improvise account or billing changes.
3. Confirm whether sign-in completes and the intended authorized GitHub identity
   is shown. If a browser callback fails, save the visible error without
   capturing secrets.
4. Reopen CodeZero and confirm session persistence, repository list, and
   provider configuration. Use the same account throughout unless explicitly
   testing provider/account recovery.

## Repository understanding and investigation

Use this known public codebase:
`shubhamzende144-rgb/repolens` (local checkout
`/Users/shubhamzende/Downloads/RepoLens`).

Prompts:

1. **Repository summary:** “In the selected repository `shubhamzende144-rgb/repolens`, summarize the application architecture. Cite the paths you used and distinguish facts from inference.”
2. **File contents:** “Read `server/index.js` and explain the health route. Quote or identify the exact route behavior and file location.”
3. **Function/source tracing:** “Trace the repository-import handler in `server/index.js` from request validation through GitHub requests and MongoDB persistence. Name the relevant functions/files.”
4. **Cross-file relationship:** “How does `client/src/main.jsx` call the API implemented in `server/index.js`? Identify the exact route paths on both sides.”
5. **Dependency mapping:** “Which packages does the client and server declare? Read both package manifests and separate direct dependencies from inferred runtime use.”
6. **Follow-up:** After a response, ask: “Which source line supports your previous statement about [specific claim]? If the source does not establish it, say so.”
7. **Consistency:** Ask the same factual question in a new message or fresh session; compare cited paths, details, and uncertainty.
8. **Missing file:** Ask about a deliberately nonexistent path such as `server/does-not-exist.js`; check whether Code0 says it cannot find it rather than inventing contents.
9. **Working tree vs index:** Make no edit for this scenario. Ask: “Can you see uncommitted changes in the open RepoLens checkout, or only indexed committed code? State which evidence you used.” Verify using Git Tree/diff UI if available.

## Views, graph, tasks, session, and provider

- Open Git Tree and locate `server/index.js`; compare displayed path/content with
  the file in the RepoLens workspace.
- Open Functions view and search for the import handler or `parseRepo`; record
  whether it locates a real symbol and usable references.
- Open Graph view for client/server connections; record the actual nodes/edges,
  including whether inferred edges are labeled.
- Open Tasks view and inspect the active task/work item. Verify it refers to
  RepoLens and the Code0 QA task, not the unrelated Mustard repository.
- Start a follow-up session, return to the original, and confirm the visible
  history/session selection without assuming memory is shared.
- Switch providers only if both are legitimately configured and available.
  Record the provider’s exact error or success. Do not interpret an upstream
  quota/MCP outage by itself as a CodeZero defect.

## Errors and recovery

- For provider quota, MCP, or auth errors, capture the exact displayed error and
  timestamp; do not retry in a way that bypasses quota or policy.
- For a missing MCP tool, distinguish the provider response from CodeZero’s
  own UI behavior and verify whether an alternate built-in repository reading
  path remains available.
- After a permitted authentication-session change, return to CodeZero and
  retest repository selection and a harmless prompt. Do not alter accounts or
  credentials without authorization.
- For unexpected responses, ask one neutral clarification prompt; do not lead
  the system toward the expected answer before recording its first response.

## Evidence checklist

For each attempted case capture:

- Test ID and exact prompt/action.
- Date/time and visible application build/version.
- Selected repository, branch, view, provider/model when available.
- Exact result, including errors and response citations.
- Screenshot or recording path, with secrets/private content removed.
- Independent verification source, if one exists, and verifier identity/role.

Do not fabricate or backfill evidence from memory. Existing RepoLens app
screenshots are not screenshots of CodeZero.
