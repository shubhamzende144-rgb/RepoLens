# Code0 QA Environment Report

**Report purpose:** record the environment known while preparing this test
package; it is not a report of 30 executed test cases.

## Observed

| Item | Observation | Provenance |
|---|---|---|
| Test repository | RepoLens, `shubhamzende144-rgb/repolens` | CodeZero repository read tools returned RepoLens checkout content. |
| Local RepoLens path | `/Users/shubhamzende/Downloads/RepoLens` | Workspace context and directory listing. |
| QA branch | `code0/code0-qa-assessment`, cut from `release/repolens-v1` | Run All handoff supplied with this task. |
| CodeZero work-repository context | `vedantbhamare71011-byte/mustard` | CodeZero viewing context supplied in the session. |
| Open editor view | RepoLens in Git Tree | CodeZero viewing context supplied in the session. |
| Selection discrepancy | Work repository says Mustard while RepoLens is the test target | Direct comparison of the two context values above; retest in the UI. |
| RepoLens app stack | React/Vite client; Express/Mongoose API; MongoDB; GitHub public API | RepoLens README and package/source files. |
| RepoLens application verification | Earlier reports recorded 51 Node tests; the final assessment reran 60 backend tests and one Playwright workflow. These test RepoLens, not Code0. | Current final-assessment command output and updated `QA_TEST_CASES.md`. |
| CodeZero test execution in this authoring task | No case from this package has been run | This task created test instructions and templates only. |

## Not verified here

The following are intentionally **Unknown / Not Run** because no corresponding
CodeZero UI action or runtime test was performed during this documentation task:

- CodeZero version/build, installer source, install success, first-run state,
  and required permissions.
- Which GitHub account is currently authenticated in CodeZero, whether the
  browser authentication callback works now, and whether the selected provider
  can access the intended account.
- Current CodeZero indexed/cloned state for RepoLens, freshness of its index,
  repository indexing completion, and whether the currently selected chat
  context follows the RepoLens editor tab.
- Copilot/Claude availability, quotas, MCP connectivity, provider switching,
  and recovery after authentication changes.
- Git Tree, Functions, Tasks, and Graph runtime behavior and performance.
- Whether a response to any supplied prompt is accurate. The author’s
  observations and responses must not be treated as independent verification.
- Any CodeZero screenshots, telemetry, browser recordings, or bug reproduction
  evidence for these cases. None were captured by this task.

## Current assessment execution limitation

On 2026-12-19, the user reported that the Code0 usage allowance was exhausted.
The exact Code0 UI error was not captured or independently inspected in this
session. Consequently, all 30 Code0 test cases are marked **Blocked** and none
is represented as executed. This is an environment limitation, not evidence of
a Code0 defect. No Code0 product behavior or failure was observed in this
assessment run.

Separately, BrowserOS neo could not initialize in this session. That prevented
browser-based inspection of the production site; it is not a Code0 test result
and does not establish a RepoLens or Code0 defect.

## Prior user-reported observations (not retested)

The user previously supplied these observations: browser blocked an
authentication callback; Copilot reported a monthly quota error; Claude said
MCP tools were unavailable; Copilot CLI initially used the original GitHub
account; an authorized Copilot login later succeeded; Code0 chat responded; and
Code0 investigated Mustard instead of RepoLens. These are retained as
user-reported leads only. They are not marked as reproduced or as Code0 defects.

## Safe setup for a manual run

1. Use the authorized CodeZero installation and existing legitimate account
   sessions. Do not switch accounts or request a paid plan.
2. Select RepoLens explicitly. Confirm the repository owner/name and visible
   branch before sending repository-specific questions. Do not ask Code0 to
   inspect Mustard.
3. Use only public sample repository files for prompts unless the assessor
   separately authorizes another repository.
4. Do not paste credentials, tokens, private keys, or personal data into chat or
   evidence. Redact such material from screenshots.
5. Capture a screenshot only when a tester actually sees the UI state. Record
   date/time, test ID, provider selection, repository selection, and outcome in
   the CSV.
