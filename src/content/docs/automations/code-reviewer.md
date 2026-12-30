---
title: Code reviewer
description: Configure the built-in code reviewer in Verify, edit its rules, and read the results on a GitHub pull request.
---

Add the built-in code reviewer to **Verify** to check each revision of a GitHub pull request linked to a [task](/concepts/tasks/). Powered by [RoboRev](https://github.com/kenn-io/roborev), the reviewer checks each potential defect against the code. SuperPlane groups new findings in one GitHub review and updates a check on the commit. A clean run adds no comments.

## Set up the reviewer

If **Verify** already has a **Review pull request** automation, open it and [edit the review rules](#edit-the-review-rules). Only one automation per workspace can publish the **SuperPlane / Code review** check.

- [Connect a GitHub repository](/integrations/source-control/). The GitHub App needs write access to checks and pull requests.
- [Select a workspace model](/billing/models/). The reviewer uses the workspace credentials. Set `agent.model` to override the default model. Grok Build does not support code review.
- If you use a [self-hosted runner](/agent-environment/self-hosted-runners/), use Linux on AMD64 or ARM64. Allow HTTPS access to GitHub release assets and the model endpoint. The runner downloads RoboRev and verifies its checksum.

Add the automation in the editor or in Git.

- In the editor, create a custom automation in **Verify**. Click **Edit YAML**, paste the following definition, and click **Save**.
- If you manage your [workspace as code](/workspaces/workspace-as-code/), save the definition in `.superplane/automations/review-pull-request.yml`. Add an [entry in the manifest](#set-the-minimum-severity) under **Verify**, then plan and apply the change.

```yaml
apiVersion: v2
kind: Automation
name: Review pull request
icon: git-pull-request
timeout: 50m
publish_review_check: true
inputs:
  minimum_severity:
    type: string
    default: P2
    enum: [P0, P1, P2, P3]
agent:
  enable_reviewer: true
  skip_repository_checkout: false
  skip_setup_commands: true
triggers:
  - uses: pull_request_updated
  - uses: manual
    run_context: [task]
steps:
  - name: Collect findings
    prompt: |-
      Review rules
      - Find bugs introduced on changed lines.
      - Check callers and tests for the expected behavior.
      - Show how a user can trigger the bug and what goes wrong.
      - Skip feature requests, intentional changes, style, and speculation.

      Call start_review_collection with the rules above verbatim as instructions.
      Call get_review_status with wait=true until completed or failed.
      Stop when collection ends. A separate step verifies findings. Do not post on GitHub.
  - name: Verify findings
    prompt: |-
      Review rules
      - Check each finding against the current code.
      - Keep only bugs that break existing behavior.
      - Drop feature ideas, refactors, missing tests alone, and uncertain claims.
      - Mark a previous issue fixed only if its original trigger no longer fails.
      - Use a short title and at most two sentences about the trigger and impact.
      - Do not suggest a solution.

      Always call start_review_verification, even with zero findings, to check earlier threads.
      Pass the rules above verbatim as instructions.
      Call get_review_status with wait=true until completed or failed.
      Stop on failure. Do not post on GitHub.
  - name: Publish review
    bash: superplane task review publish
```

Keep both [triggers](/automations/triggers/). The `pull_request_updated` trigger skips drafts. It starts a review when the pull request opens, reopens, leaves draft status, changes its base branch, or receives a new commit. The manual trigger lets you [repeat the review](#repeat-a-review).

SuperPlane runs reviews for the same pull request in sequence. Different pull requests can run in parallel. The two RoboRev passes share 45 minutes of the 50-minute timeout in this example.

## Edit the review rules

Open **Review pull request** and select a Prompt step. Edit the bullets under **Review rules**. Keep the tool instructions below the list. Each prompt names the tool for its own pass and waits for that pass to finish.

- **Collect findings** tells RoboRev which changes to inspect and which defects to report.
- **Verify findings** sets the evidence a candidate needs, how to describe the impact, and when to resolve an earlier finding. Run this step even when collection returns zero candidates. A new commit can fix an earlier defect without introducing another one.

For example, if your checkout service retries payments, add this rule to **Collect findings**.

```text
- Check whether retrying a timed-out payment can charge the customer twice.
```

Add a matching rule to **Verify findings** to specify what counts as evidence.

```text
- Keep a duplicate charge finding only if the first charge can succeed
  and the retry can submit a second charge for the same order.
```

Keep **Publish review** as the last Bash step and click **Save**. This step publishes only verified findings. The reviewer does not push fixes or edit the pull request description.

## Set the minimum severity

In **Review settings**, select **Default minimum severity**. P0 is the most severe. The default, P2, includes P0, P1, and P2. Select P1 to include only P0 and P1, or P3 to include all four levels. The threshold applies to new findings. The reviewer still checks earlier threads.

If the workspace manifest sets `with.minimum_severity`, that value takes precedence. For example, this entry in the **Verify** stage uses P1 and leaves the shared automation file unchanged.

```yaml
- id: review-pull-request
  name: Review pull request
  uses: automations/review-pull-request.yml
  with:
    minimum_severity: P1
```

## Read the GitHub check

Open **SuperPlane / Code review** on the commit. The result describes what changed in this run.

| Result | What it means |
| --- | --- |
| Neutral | The reviewer posted a new finding or reopened an earlier one. The check title shows an orange indicator and counts by severity. |
| Success | The reviewer found no new defects. Earlier findings can still be open. Check the counts in the title. |
| Failure | The review did not finish. Open the run to see which step failed. |

SuperPlane posts new findings on added lines. It checks existing threads before posting, so a change in wording or line number alone does not create a second discussion. When the reviewer verifies a fix, it can resolve its own thread even if someone replied. It does not post a summary of fixes.

## Repeat a review

In the GitHub check, select **View in SuperPlane** to open the task with the review expanded. Select **Retrigger** and confirm to review the latest commit on that pull request. You need permission to start the automation manually.

A retry on the same commit reuses the check. For example, a review that posts two findings has a neutral result. If the next run finds no new issues, the check turns green and both threads stay open until you address them.

## Diagnose an incomplete review

Open the run log and find the first step that failed. If **Publish review** reports that verification did not finish, check **Collect findings** and **Verify findings** for the original error.

- If the check never appears, check the GitHub App permissions.
- If either branch has a `.roborev.toml` at the repository root, the reviewer stops. The built-in reviewer reads rules from the Prompt steps and cannot use repository configuration.
- If a verified defect has no added line for a comment, read the finding in the run log.
- If the head or base commit changes during a review, run the review again on the latest revision.

See [Code review tools](/integrations/agent-tools/#code-review) for the Prompt and Bash interfaces, or use the [JavaScript SDK](/automations/javascript-sdk/#code-review) to run the two passes from a script.
