---
title: "Pico W Lab 8: Git and GitHub"
summary: "Classroom overview of version control, solo development, project documentation, and team pull requests."
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Git and GitHub

Pico W · Lab 8 · Laboratory overview

Track changes, explain a project, and collaborate.

Based on G. Sasaki's laboratory handout.

---

## Why version control?

- A program changes as you develop and debug it.
- A history records what changed and why.
- You can compare versions and recover earlier behavior.
- Teammates can contribute without relying on emailed copies.

**Opening question:** Which file is correct: `blink_final.py` or `blink_final2.py`?

---

## Three tools, different roles

| Tool | Role in this lab |
| --- | --- |
| Git | Records a project's version history |
| GitHub Desktop | Provides a graphical workflow for local Git work |
| GitHub | Hosts a remote repository and supports collaboration |

Your working files, local commits, and remote repository are distinct.

---

## The three tasks

- **Task 1:** develop a solo Pico W project under version control.
- **Task 2:** write a useful `README.md`.
- **Task 3:** make and review changes as a group.

Use the Pico W blink program as a small, testable starting point.

---

## Task 1: make useful commits

- Create a repository and add the Python program.
- Make a small change that you can describe.
- Inspect the diff and test the program.
- Commit with a message explaining that change.

**Checkpoint:** Locate the change in the repository history.

---

## Task 1: branch, then merge

- Create a branch for an improvement.
- Commit the improvement on that branch.
- Check the result before merging it into `main`.
- Compare the branch history with the main branch.

**Discuss:** How does a branch help you keep an experiment separate?

---

## Task 1: synchronize and recover

- Publish the repository to GitHub.
- Make another change and push the new commit.
- Practice reverting a commit and inspect the resulting history.
- Restart the laptop and reopen the project as the handout directs.

**Checkpoint:** Explain the difference between committing and pushing.

---

## Task 2: a README is a handoff

A new reader should be able to answer:

- What does the project do?
- What hardware and software does it need?
- How do I run it?
- What output should I expect?

Keep the description consistent with the code that is actually present.

---

## Show the project clearly

- Describe the main files and their roles.
- Explain features and learning objectives.
- Add useful screenshots or a demonstration when available.
- Record collaboration and licensing information where applicable.

**Peer check:** Can a classmate follow your README without asking you to fill in missing steps?

---

## Task 3: establish the team workflow

- Form a team of two; one team may have three students.
- Student A creates a repository from the provided template.
- Set up collaborator access and each student's local repository.
- Divide work into separate functions or modules.

Agree on interfaces before coding in parallel.

---

## Task 3: review a pull request

- Work on a branch for the assigned change.
- Push the branch and open a pull request.
- A teammate reviews the diff and tests the behavior.
- Merge reviewed changes, then synchronize everyone's local copy.

**Review question:** Does this change do what its description claims?

---

## When changes conflict

- Read both versions of the conflicting section.
- Decide together what the final behavior should be.
- Edit the file to keep the intended code.
- Test and commit the resolution.

One branch per task and clear module ownership reduce overlap.

---

## Demonstrate the workflow

- Show a meaningful commit and its diff.
- Explain a branch, a merge, and a revert.
- Open the README and identify the setup instructions.
- Show a teammate's reviewed pull request.

**Exit question:** What does Git preserve that a folder of copied files does not?

---

## Continue with the full lab

[Lab 8 instructions](../../docs/labs/picow/lab_08/) · [Original PDF](../../docs/labs/picow/lab_08/original.pdf)

The handout includes the detailed GitHub Desktop sequence, README example, and team-project appendices.

Interface labels may change; follow the workflow as well as the screenshots.
