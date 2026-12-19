# Code0 QA Assessment

This folder is a manual test package for evaluating **Code0 itself**. RepoLens
is the sample repository under test; the existing `QA_TEST_CASES.md`, Playwright
spec, and screenshots test RepoLens and are not Code0 QA evidence.

## Files

- `test-cases.csv` — 30 cases with prompts, expected/actual results, status, and
  evidence fields.
- `manual-test-guide.md` — setup, exact prompts, repeatable steps, and evidence
  handling.
- `environment-report.md` — observed environment facts and unverified items.
- `coverage-matrix.csv` — assessment area to test-case mapping.
- `bug-report-template.md` — reusable defect record.
- `regression-ledger.csv` — baseline and retest tracking.
- `code0-usage-reflection.md` — candid reflection on Code0 usage and its limits.
- `developer-activities.md` — source-corroborated development activities and
  verification provenance.

## Current results

All 30 test cases are currently marked `Blocked`: the Code0 usage allowance was
reported exhausted before test execution in this assessment session. No case
was run, no product behavior was observed, and no Code0 defect is asserted.
Allowance exhaustion is an environment limitation, not a confirmed product
defect.

Earlier authoring observed repository-selection context showing the Code0 work
repository as `vedantbhamare71011-byte/mustard` while RepoLens was open in Git
Tree. This is a selection mismatch observation to retest, not proof of a
product defect.

## Result rules and independent execution

Use only `Pass`, `Fail`, `Blocked`, or `Not Run`. Do not turn a prompt answered
by the agent into an independent pass. Record the exact Code0 response or a
concise, faithful excerpt, timestamp, selected repository/provider/model when
visible, and a screenshot or other evidence reference. Redact credentials,
personal data, and private repository content.

Have a tester who did not author the expected result run the cases in
`test-cases.csv`, using the steps in `manual-test-guide.md`. Fill in actuals,
statuses, and evidence as each test is performed. Keep unavailable or
unauthorized provider/account actions `Blocked`; mark genuinely unattempted
tests `Not Run`. Re-run blocked cases only when Code0 use is legitimately
available. Do not bypass usage limits or substitute RepoLens application tests.
