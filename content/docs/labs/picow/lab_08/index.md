---
title: "Lab 8 Version Control: Git and GitHub"
subtitle: "Raspberry Pi Pico W laboratories"
date: 2026-12-29
type: book
draft: false
commentable: false
summary: "Complete converted source handout: Lab 8 Version Control: Git and GitHub."
weight: 8
tags:
  - teaching
  - picow
  - labs
---

[All Pico W labs](../) · [Original PDF](original.pdf)

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_08/index.md)

<!-- Source page 1 -->

**Lab 8 Version Control: Git and GitHub**
November 10, 2025
G. Sasaki

**Contents**

- Version Control

- Git, GitHub and Desktop GitHub

- Task 1: Solo Project

- GitHub Portfolio Project

- Task 3: Group Project

**Components**

- Raspberry Pi Pico W

**Tasks**

- **Task 1. Solo project**

- **Task 2. Create a simple README.md file for your project**

- **Task 3. Group project**

## 1 Version Control

_Version_ _control is a system that tracks changes to files over time, allowing developers to collaborate, revert to_
earlier versions, and maintain a history of their work. It’s essential for managing code in software development,
especially when working in teams.

Imagine you're developing a MicroPython program called my_project.py for your Raspberry Pi Pico W. Over
time, you plan to improve and experiment with it. Without version control, you might end up manually saving
multiple versions of your file — just in case you want to go back. Let’s walk through an example.

You start with a simple script that turns the onboard LED on for one second:
```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT) 
 
led.value(1)    
time.sleep(1)  # Keep it on for 1 second 
led.value(0)
```
Then you modify the code to blink the LED five times. To preserve the original, you save this as
`my_project_ver2.py`:

```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT)
```

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 8, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

```python
for i in range(5): 
    led.value(1)    
    time.sleep(1)  # Keep it on for 1 second 
    led.value(0)
```
Now you allow the user to decide how many times the LED should blink. You save this version as
`my_project_ver3.py`:

```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT) 
 
loops = int(input("Enter the number of blinks:")) 
 
for i in range(loops): 
    led.value(1) 
    time.sleep(1)   
    led.value(0) 
    time.sleep(1)
```
Later, you decide that the last change was unnecessary, so you return to the fixed count of 5 blinks. But now
you want the user to control the duration of a blink. You revisit my_project_ver2.py, modify it, and save it
as my_project_ver4.py:
```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT) 
 
duration = int(input("Enter duration of a blink:")) 
 
for i in range(5): 
    led.value(1)    
    time.sleep(duration)  
    led.value(0) 
    time.sleep(1)
```
At this point, you’ve created four separate files. The following figure tracks your progress:
![Version history: my_project.py leads to my_project_ver2.py, which branches to my_project_ver3.py and my_project_ver4.py.](images/version-history.png)

It’s easy to lose track of the versions, and reverting changes means manually copying and pasting code.

As your working directory fills up with versions, things start to get messy. To stay organized, you move all previous
versions into a subfolder called Repository, leaving only your active file in the main directory.

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 8, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

Imagine a tool that could:

- Keep track of every change you make to a single file

- Let you instantly roll back to any previous version

- For each version, record clear notes like “Added loop for 5 blinks” or “Prompt user for blink duration”

- Eliminate the need to save multiple copies like my_project_ver2.py, my_project_ver3.py, and
so on

In this lab, we will discuss such tools:

- Git: A distributed version control system that tracks changes to files and enables multiple developers to

collaborate efficiently.

- GitHub: A web-based platform that helps developers store, manage, and collaborate on code using

version control. It’s built on Git, a system that tracks changes to files over time. May 2025, GitHub has
over 150 million users and hosts more than 500 million projects, making it the world’s largest source
code platform. It’s used by students to showcase projects and build portfolios, which are very useful
when looking for student internships and entry level jobs.

Pro Tip: Version control can be used to manage changes in any type of file — from essays to spreadsheets to
code. For example, you could use version control to track revisions in an English composition on medieval French
literature.

However, most version control tools are designed with software development in mind. In that context, version
control is often called source control.

The term “source” refers to source code — programs written in human-readable languages like Python, C, or
C++. These files contain the original instructions developers write.

When source code is _compiled, it’s transformed into_ _executable code or_ _binaries — a program made up of_
_machine instructions, that a CPU can run. Unlike source code, executables are designed for hardware, not_
humans.

## 2. Git, GitHub and Desktop GitHub

Git is a free, open-source version control system that tracks changes to files and enables multiple people to
collaborate on software projects. It’s the backbone of platforms like GitHub and is widely used in both industry
and education. It was created by Linus Torvalds, the creator of the Linux operating system, in 2005 for Linux
kernel development.

What Git does:

- Tracks changes: Every time you save your work (a “commit”), Git records a snapshot of your project.

- Supports branching: You can create separate branches to test features or fixes without affecting the main
code.

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 8, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

- Enables collaboration: Multiple developers can work on the same project, merge their changes, and
resolve conflicts.

- Works offline: Git is distributed, meaning every user has a full copy of the project history on their local
machine.

GitHub Desktop is a free application that makes it easier to use Git and GitHub without needing to type
commands in the terminal. It gives you a visual interface for version control, so you can manage your
repositories, commits, branches, and pull requests with simple clicks.

Figure 1 shows the tools we will use:

- You are working on a laptop which has software tools

  - Thonny: The editor and Integrated Development Environment (IDE) tool you use to write and run
your MicroPython code.

  - GitHub Desktop: A client application that manages a local GitHub repository on your laptop.

- Your laptop has a folder referred to as the working space. It contains

  - Your project program, which in this case is called my_program.py.
  - A folder that is the local repository for GitHub Desktop.

- _Remote repository at the GitHub server. This allows_

  - Groups of students to work together on projects
  - Recruiters to view and evaluate the projects of a student

![Figure 1. Working space with Thonny, my_progam.py, a local repository and GitHub Desktop; a laptop connects through the Internet Cloud to the GitHub remote repository.](images/github-tools.png)

**Figure 1. Tools, folders and files in GitHub version control.**

## 3  Task 1: Solo Project

We’ll learn how to use version control tools by starting with a simple solo project: making the Raspberry Pi Pico
W blink its onboard LED. This Task 1 will guide you through twelve easy-to-follow steps:

1. Getting started.
2. Creating a new Repository
3. Add your python code to your Repo folder
4. Commit your changes
5. Make improvements to blink.py and track them
6. Create a branch

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 8, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

7. Merge the branch into main
8. Publish to GitHub
9. Another change
10. Revert the commit
11. Shut down your laptop
12. Startup your laptop

### 3.1 Step 1: Getting started

- [Sign in to your Github account: GitHub](https://github.com/)

  - Get an account if you don’t have one:

[GitHub · Build and ship software on a single, collaborative platform · GitHub](https://github.com/)

- Download and install Github Desktop:

[GitHub Desktop | Simple collaboration from your desktop · GitHub](https://github.com/apps/desktop)

- Open Thonny

### 3.2 Step 2: Create a new Repository (Repo)

- Open Github Desktop

- Click File --> New Repository

- Fill in:

  - Name: pico-blink (or any project name)
  - Local Path: Choose a folder on your computer
  - Description: CENG freshman lab Lab 8 Task 1 (or whatever you want)

- Click Create Repository

  - This creates a Repo folder with the name pico-blink

### 3.3 Step 3: Add your python code to your Repo folder

- Use Thonny to write a simple program for your Pico W, like blinking the onboard LED
```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT) 
 
for i in range(5): 
    led.value(1) 
    time.sleep(1) 
    led.value(0) 
    time.sleep(1)
```
Save this file in your new repo folder as blink.py

### 3.4 Step 4: Commit your changes

- Go back to GitHub Desktop

- You’ll see blink.py listed as a new file

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 8, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

- In the Summary box, type a message like:  Initial blink code

  - This is where you write a short message describing what you changed.
  - The Description box (optional) is where you add more detail if needed, but most solo
developers just use the Summary box.

- Click Commit to main

  - This saves a snapshot of your code with a message.

Pro Tip:  How often should you commit?

Commit often but with a purpose. Here’s a simple rule of thumb: Commit whenever you complete a meaningful
change that you’d want to describe or undo.

_Good times to commit:_

- After writing a working function or feature

- After fixing a bug

- After adding documentation or comments

- After refactoring code (e.g., cleaning up logic or renaming variables)

- After testing a change that works

_When not to commit:_

- After every keystroke or tiny change

- If your code is broken and you’re not sure why (unless you’re saving a snapshot for debugging)

Each commit tells a story — and helps you go back if something breaks.

Pro Tip: Your commit messages should be meaningful:

- Terrible message: “Fixed a bunch of things”

- Better message: “Corrected the calculation of median scores”

You can’t say much on a one-line commit message, so commit often.

Pro Tip: A commit is assigned a unique ID number, e.g.,

538013eaa1433b854ca54a4fdbc61b71c7230d14

This identifier is generated by a cryptographic hash function called SHA-1. The function takes several pieces of
information as input:
![GitHub Desktop commit message fields shown in the original handout.](images/Lab-8--Github.pdf-5-0.png)

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 8, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

- The contents of the commit (code changes)

- The commit message

- The timestamp

- Author details

- The hash of the previous commit (if any)

From these inputs, SHA-1 produces a 40-character hexadecimal string. Although it looks random, it is a
deterministic and compact representation of the commit’s data, stored in just 20 bytes. Importantly, the output
reveals almost nothing about the original input, making it computationally infeasible to reverse the process or
guess the commit contents from the hash alone.

Hash functions like SHA-1 are widely used beyond version control. For example, in a web service with user logins:

- Instead of storing raw passwords, the system stores their hash values.

- When a user enters a password, the system hashes it and compares the result to the stored hash.

- Because only the hash outputs are stored, even if a hacker gains access to the database, they cannot
easily recover the original passwords.

### 3.5 Step 5: Make improvements to blink.py and track them

- In Thonny, modify the program to allow user input to control the blink duration:
```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT) 
 
duration = int(input("Enter blink duration in seconds:")) 
 
for i in range(5): 
    led.value(1) 
    time.sleep(duration) 
    led.value(0) 
    time.sleep(1)
```
- Save the program file

- Go to GitHub Desktop

- Write a new commit message in the Summary box: Added user input for blink duration

- Click Commit to main

### 3.6 Step 6: Create a branch

Branches let you test new ideas safely.

- Click Current Branch → New Branch

- Name the branch: add_function

- In the branch, reorganize code in Thonny to use functions:

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 8, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

```python
from machine import Pin 
import time 
 
def pulse(led, pulse_on, pulse_off): 
    led.value(1) 
    time.sleep(pulse_on) 
    led.value(0) 
    time.sleep(pulse_off) 
     
led = Pin("LED", Pin.OUT) 
duration = int(input("Enter blink duration in seconds:")) 
     
for i in range(5): 
    pulse(led, duration, 1)
```
- Make changes in Thonny

- Commit them in GitHub Desktop using an appropriate commit message in the Summary box, e.g., “add
function”

- Check if the changes to the branch are committed by selecting the Changes tab.

You can continue the branch and make more commits.

Pro Tip:  When should you branch?

Use a branch when you’re about to:

| Situation | Why branching helps |
| --- | --- |
| Add a new feature | Keeps your main code stable while you experiment (e.g., adding Wi-Fi or button input) |
| Try something risky | You can test without breaking your working code |
| Refactor or reorganize code | Lets you clean up logic safely before merging |
| Debug a tricky issue | Isolate your changes and test fixes without cluttering main |
| Compare two approaches | Try different versions side-by-side, then choose the best one |
| Prepare for a milestone | Keep your main branch clean while building toward a release |


Skip branching if you’re:

| Situation | Why you can just commit |
| --- | --- |
| Fixing a typo or comment | Too small to need isolation |
| Making a quick, confident change | No risk to your main code |
| Working solo and iterating fast | You can commit directly and revert if needed |


### 3.7 Step 7: Merge the branch into main:

- Select Current Branch and choose main

- Click Branch → Merge into Current Branch from the top menu

- In the popup, select the branch you want to merge

- Click Merge

- GitHub Desktop will show a success message

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 8, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

- Your changes from the branch are now part of main, and you’ll see it on Github Desktop.

### 3.8 Step 8: Publish to GitHub

- Click Publish repository

- You can choose Public or Private, but since this is practice, choose Private.

- You can add a README file that describes the project, e.g., “This is a simple project to practice Desktop
Github”

- Your code is now backed up online

### 3.9 Step 9: Another change

- In Thonny, change program so that the user can determine the number of blinks:
```python
from machine import Pin 
import time 
 
def pulse(led, pulse_on, pulse_off): 
    led.value(1) 
    time.sleep(pulse_on) 
    led.value(0) 
    time.sleep(pulse_off) 
 
led = Pin("LED", Pin.OUT) 
duration = int(input("Enter blink duration in seconds: ")) 
num_blinks = int(input("Enter number of blinks: ")) 
 
for i in range(num_blinks): 
    pulse(led, duration, 1)
```
- Save the program file

- Go to GitHub Desktop

- Write a new commit message in the Summary box: Added user input for blink duration

- Click Commit to main

### 3.10 Step 10: Revert the commit

We realize that we don’t like the last commit, and want to revert back to the previous commit:

- Go to GitHub Desktop

- Select History

- Find the commit you want to undo (which is the last one)

- Right-click it → choose “Revert This Commit”

- GitHub Desktop creates a new commit that undoes the changes

  - This is safe and preserves your timeline — great for fixing mistakes

- Notice that your program in Thonny has been reverted automatically

Pro Tip: What’s the difference between “Revert This Commit” and “Undo Commit”

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 8, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

An alternative to “Revert This Commit” is “Undo Commit”. But “Revert This Commit” is better. Here’s a
comparison:

|  | “Revert This Commit” | “Undo Commit” |
| --- | --- | --- |
| What it does | • Creates a new commit that undoes the changes made by a previous commit.<br>• Keeps your history intact – nothing is deleted.<br>• Ideal for fixing mistakes without erasing your timeline. | • Immediately removes the most recent commit — as if it never happened.<br>• Only works on the last commit and only if you haven’t pushed it to GitHub.<br>• Doesn’t create a new commit — it rewinds your local history. |
| Example | You committed a broken Wi-Fi feature:<br>→ Right-click the commit<br>→ “Revert This Commit”<br>→ GitHub Desktop creates a new commit that removes the Wi-Fi code. | You just committed a typo fix but realize you forgot something:<br>→ Click “Undo”<br>→ Your changes come back to the “Changes” tab, ready to edit and recommit. |
| Characteristic | Safe and traceable:<br>• You can always see what was reverted and when.<br>• Great for solo projects and teaching version control. | Less traceable<br>• The commit disappears from history.<br>• Best used for quick corrections before publishing |


Summary Table:

| Action | “Revert This Commit” | “Undo Commit” |
| --- | --- | --- |
| Creates new commit? | Yes | No |
| Works on any commit? | Yes | Only the latest |
| Keeps history? | Yes | Deletes it locally |
| Safe for published repos? | Yes | Only before publishing |


### 3.11 Step 11: Shut down your laptop

- Save your code on Thonny:

  - Click File --> Save (or Control-S)
  - Make sure your .py file (e.g., blink.py) is saved in your project folder

- Commit your changes in Github Desktop

  - In Github Desktop, in the Changes tab, write a commit message (e.g., Saved blink logic)
  - Click Commit to [branch name]

    - This stores your changes in Git’s local history — even if you haven’t published to
GitHub.com

- (Optional) Push to GitHub.com

  - If your repo is published online, click Push origin
  - This backs up your work to the cloud

- Now you can safely shut down

  - Close Thonny and Github Desktop
  - Shut down your laptop — your project is preserved locally (and online if pushed)

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 8, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

### 3.12 Step 12: Start up your laptop

- Open GitHub Desktop

  - It will remember your last repo and branch
  - You can switch branches if needed

- Open Thonny

  - Open your .py file from the same folder
  - You’ll see the exact version from your last commit
  - Now you can continue working

GitHub Desktop: Basic Commands Cheat Sheet, which compares Git features with GitHub actions.

| Git Concept | GitHub Desktop Action | What it Does |
| --- | --- | --- |
| git init | Create New Repository | Starts a new Git project |
| git clone | Clone Repository | Copies a repo from GitHub.com to your computer |
| git add | Changes Tab (auto) | Stages modified files for commit In GitHub Desktop, a git add occurs whenever the program in Thonny is saved, which happens when<br>• The user explicitly saves the program.<br>• The program is run in Thonny, which automatically saves the program. These changes are recorded in Changes Tab (next to the History Tab) in GitHub Desktop |
| git commit | Commit to [branch] | Saves a snapshot of your changes |
| git push | Push Origin | Uploads commits to GitHub.com |
| git pull | Fetch Origin | Downloads new commits from GitHub.com |
| git branch | Branch → New Branch | Creates a new branch |
| git checkout | Current Branch dropdown | Switches between branches |
| git merge | Branch → Merge into Current Branch | Combines changes from another branch |
| git revert | Right-click → Revert This Commit | Creates a commit that undoes a previous one |
| git reset | Undo (top-left button) | Removes the most recent commit (local only) |


Section 5 will cover

- The clone and pull/fetch features: the last features in the cheat sheet that we haven’t used.

- Using branch/merge in a collaborative group project.

- `fork to copy any repo on GitHub to your own GitHub site.`

## 4 GitHub Portfolio Project

To impress recruiters, organize each GitHub repository like a polished _portfolio project: clear structure,_
professional documentation, and evidence of collaboration. A recruiter should be able to open your repo and,
in under 2 minutes, understand what the project is, why it matters, and what skills it demonstrates.

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 8, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

Elements of a Portfolio Project:

- Start with a Strong README

  - Treat the README as your project’s landing page
  - Include:

    - Project description (what it does, why it matters).

    - Tech stack (languages, frameworks, tools).

    - Setup instructions (how to run it locally)

    - Usage examples (screenshots, sample commands).

    - Outcomes (what problem it solves, metrics if available).

  - Keep it professional, concise, and recruiter-friendly

- Organize the File Structure

  - Use a clean, conventional layout:

```text
/src    → source code
/docs    → documentation, diagrams
/tests   → unit/integration tests
README.md  → project overview
LICENSE   → license file
CONTRIBUTING.md → (optional) contribution guidelines
```

_The suffix “.md” means that the file is in the Markdown language. This is in plain text under the_
_Markdown rules:_
_[What is a Markdown File (.md)? Explained for Beginners](https://copymarkdown.com/what-is-markdown-file/)_
_README and LICENSE files are typically in the Markdown language._

  - Avoid clutter (no random files in the root)
  - Use descriptive names for files and folders

- Show Professional Practices

  - Commit messages: clear and descriptive (“Add login validation” vs. “fix stuff”)
  - Branching: demonstrate feature branches and pull requests
  - Issues/Projects: optional, but shows you can track work like in industry
  - Tests: even a small test suite signals quality focus
  - CI/CD: a simple GitHub Actions workflow (e.g., run tests on push) is a big plus

    - CI/CD stands for Continuous Integration and Continuous Delivery/Deployment. It’s a set
of practices that automate how code is built, tested, and released, making software
development faster, more reliable, and less error-prone.

- Highlight Collaboration

  - If it’s a team project, keep pull requests and reviews visible
  - Show evidence of resolving merge conflicts, commenting on code, and peer approvals
  - Recruiters value teamwork as much as technical skill

- Polish the Presentation

  - Add a LICENSE (MIT, Apache, etc.) to show professionalism.
  - Use topics/tags on the repo (e.g., iot, education, embedded-systems)
  - Pin your best repos on your profile so they’re front and center
  - Archive or hide half-finished experiments – recruiters should only see your best work

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 8, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

Recruiter Friendly README.md (markdown file) template:
```markdown
# Raspberry Pi Pico W LED Blink Project 
 
## Overview 
This project demonstrates how to use **version control tools** (GitHub and GitHub 
Desktop) while programming the Raspberry Pi Pico W with MicroPython.   
The goal is to blink the onboard LED, a classic "first project" for embedded 
systems, while practicing professional repository organization. 
 
## Tools & Environment 
- **Hardware**: Raspberry Pi Pico W (SunFounder Kepler Kit) 
- **Software**: 
  - Thonny IDE (MicroPython development) 
  - GitHub Desktop (local repository management) 
  - GitHub (remote repository hosting) 
 
## Features 
- Feature 1 (short, recruiter-friendly phrasing)   
- Feature 2   
- Feature 3   
 
## Project Structure 
 
/src → source code  
/tests → unit/integration tests  
/docs → documentation, diagrams
README.md → project overview
LICENSE → license file
## How to Run 
1. Connect the Raspberry Pi Pico W via USB. 
2. Open **Thonny IDE** and select the Pico W as the interpreter. 
3. Load `src/my_program.py`. 
4. Run the program to blink the onboard LED. 
 
## Learning Objectives 
- Practice using GitHub for version control. 
- Understand the workflow between local and remote repositories. 
- Gain hands-on experience with MicroPython and embedded systems. 
 
## Collaboration & Evaluation (if applicable) 
- **Students**: This repository can be forked and extended for group projects.   
- **Recruiters**: Demonstrates ability to organize code, document workflows, and 
apply version control in a hardware/software context. 
 
## License 
This project is licensed under the MIT License – see the [LICENSE](LICENSE) file 
for details.
```
The MIT License is one of the most popular open-source software licenses. It’s permissive, meaning it allows
anyone to freely use, copy, modify, and distribute the software — even in commercial projects — as long as they

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 8, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

include the original copyright notice and license text. Appendix A has a ready-to-use MIT License file and
instructions about how to use it.

**Task 2: Create a simple README.md file for your project.**

Pro Tip: GitHub professional profile

A GitHub Professional Profile is essentially your public-facing portfolio on GitHub that showcases your coding
projects, documentation, and collaboration skills in a way that recruiters, hiring managers, or professors can
quickly understand. Think of it as the software engineer’s equivalent of a résumé + portfolio combined.

These profiles are beyond the scope of this lab but if you are interested, Appendix B has a discussion.

## 5 Task 3: Group Project

In practice, engineers work in teams, so it’s important to understand how version control supports collaboration.
For Task 3, you will work with a partner on a simple project to practice using GitHub.

**Task 3: Group project**

You will form a group of two students (A and B). If the class has an odd number of students, one group will
include three members (A, B, and C).

This task has six steps:

1. Student A creates a new repository using a provided template.
2. Set up the repository so all collaborators have access.
3. Each collaborator sets up their local repository in GitHub Desktop.
4. Students make coding changes in parallel.
5. Submit pull requests in GitHub.
6. Review and merge the changes.

This exercise helps you practice teamwork, parallel development, and the GitHub workflow

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 8, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

### 5.1 Step 1: Student A creates a new repo from an existing repo template

| Action | Student A (owner of the project repo) | Students B and C |
| --- | --- | --- |
| • Login to GitHub in your browser if you haven’t already. | X | X |
| • Visit the template repo: [galensasaki/blinky_led: Initial code for a blinking LED project](https://github.com/galensasaki/blinky_led) | X |  |
| • Click Use this template<br>• Choose Create a new repository.<br>• Select owner (personal account or organization).<br>• Name the new repo and add a description.<br>• Choose visibility (public/private)<br>• You can optionally include all branches from the template but don’t do this. | X |  |


Alternatively, you can fork a repository to your GitHub account. This is necessary if the repo is not a template.
Instead of “Click Use this template”, Student A does the following:

- Click the Fork button in the top-right corner:

- GitHub will create a copy under your account.

- This will be the remote repo for the project of this task.

Pro Tip: What’s the difference between using a template repo and a forked repo?

Use a template repository when you want to start a new, independent project with a clean history. Use a fork
when you want to contribute back to the original project. A GitHub user “uses” a template repo by clicking “Use
this template” on the repo’s page, which generates a brand-new repository with the same files and structure
but no shared commit history.

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 8, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

### 5.2 Step 2. Set up the repos for the collaborators of the project

| Action | Student A (owner of the project repo) | Students B and C |
| --- | --- | --- |
| • Go to Settings tab (at the top)<br>• On the left sidebar, select Collaborators (the other students)<br>• Under Manage Access, invite your collaborators<br>• GitHub sends them an invitation email and a notification in their GitHub dashboard<br>• When adding collaborators, you can assign them the Write role, which gives them write access. This access allows them to merge code, which will be discussed later. You can ignore this for now. | X |  |
| • Accept the invitation to join Student A’s repo<br>• Once accepted, the repo shows up in their GitHub account under Repositories |  | X |


### 5.3 Step 3. Set up the local repos om GitHub Desktop for the collaborators

| Action | Student A (owner of the project repo) | Students B and C |
| --- | --- | --- |
| • Go to the project repo in GitHub if you’re not there already<br>• Click the green Code button<br>• Select Open with GitHub Desktop to clone it locally.<br>• When it asks how do you want to use it, select “For my own purposes”<br>• Now you have a local repo for the project | X | X |


Pro Tip: What’s the difference between a fork and clone?

A fork is a copy of a repository that lives on GitHub under your account and is independent of the original. It is a
remote copy that is good for

    - Independence from the original repository

    - Collaboration in a project team since the remote repository is accessible from different computers
(laptops)

A clone is a copy of a repository that lives on your local computer.  This is good for editing and running code.

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 8, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

Fork vs. Clone — Side-by-Side

| Feature | Fork | Clone |
| --- | --- | --- |
| Where it lives | On GitHub (remote, under your account) | On your computer (local folder) |
| How you create it | Click the Fork button on GitHub | Click Code → Open with GitHub Desktop (or git clone in terminal) |
| Purpose | To make your own independent copy of someone else’s repo on GitHub | To download a repo (original or fork) so you can edit and run it locally |
| Connection to original | Keeps a link to the upstream repo (so you can propose changes via pull requests) | Connected to whichever remote you cloned from (usually your fork, sometimes the original) |
| Collaboration | Useful for group projects or contributing to open source — each group/person has their own fork | Useful for day-to-day coding, testing, and committing changes |
| Visibility | Publicly visible on GitHub (unless private) | Only visible on your machine |
| Next step | After forking, you usually clone your fork to your laptop | After cloning, you edit, commit, push back to the remote (fork or original) |


### 5.4 Step 4: Students make coding changes in parallel

| Action | GitHub Desktop | Thonny |
| --- | --- | --- |
| Open Thonny |  | Go to the local repo folder and open the program, which should automatically open in Thonny. |
| Start from Main | • Select your repo<br>• Make sure you’re on the main branch<br>• Click Fetch origin --> Pull origin to get the latest updates |  |
| Create a new Branch | • Click the Current Branch dropdown (top bar)<br>• Select New Branch<br>• Name it clearly (e.g., feature-login or feature-database)<br>• Click Create Branch |  |
| Make changes in Thonny |  | • Open Thonny if it’s not already<br>• Use File --> Open... and navigate to your cloned repo folder<br>• Open the .py file you want to work on<br>• Make your changes and save. Changes are shown below, highlighted in yellow. |

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 8, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

Initially, the code looks like this:

![Initial blink.py code as shown in the source.](images/Lab-8--Github.pdf-17-0.png)

```python
from machine import Pin
import time

led = Pin("LED", Pin.OUT)

for i in range(5):
    led.value(1)
    time.sleep(1)
    led.value(0)
    time.sleep(1)
```

Students make the following changes:

Student A:
```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT) 
num_times = int(input("Enter number of blinks: ")) 
 
for i in range(num_times): 
    led.value(1) 
    time.sleep(1) 
    led.value(0) 
    time.sleep(1)
```
Student B:
```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT) 
on_time = int(input("LED on duration: ")) 
 
for i in range(5): 
    led.value(1) 
    time.sleep(on_time) 
    led.value(0) 
    time.sleep(1)
```
Student C: Student B does this if there is no Student B.
```python
from machine import Pin 
import time 
 
led = Pin("LED", Pin.OUT)
```

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 8, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

```python
off_time = int(input("LED off duration: ")) 
 
for i in range(5): 
    led.value(1) 
    time.sleep(1) 
    led.value(0) 
    time.sleep(off_time)
```
### 5.5 Step 5: Pull requests in GitHub

| Action | GitHub Desktop by Students A, B, and C | GitHub by Student A |
| --- | --- | --- |
| Commit your changes | • Switch back to GitHub Desktop<br>• In the Changes tab, check the files you edited<br>• Write a short commit message (e.g., “user inputs number of blinks”)<br>• Click Commit to [your branch] |  |
| Push your Branch | • After committing, click Push origin (or Publish Branch if it’s the first push)<br>• Your branch is now on GitHub, visible to your teammate(s) |  |
| Create a Pull Request | • Create Pull Request<br>• This opens GitHub in your browser This gets you started on a Pull Request, but the real Pull Request is done on GitHub, as you will see<br>• Pull Requests should be done one at a time. |  |
|  |  | • Confirm:<br>  ◦ Base branch = main<br>  ◦ Compare branch = your branch<br>• Click Create Pull Request<br>• As mentioned earlier, Pull Requests should be done one at a time. |


When you click Create Pull Request on GitHub,

- GitHub automatically generates a notification

- By default, anyone who is a collaborator on that repository is “watching” it, so they’ll get notified

  - On GitHub.com: A red badge appears on the bell icon (top right)
  - By Email: GitHub also sends an email to collaborators (unless they’ve turned off email notifications)

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 8, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

Pro Tip: At least one teammate should approve (this is optional but a good idea in practice)

Requiring at least one teammate to approve a pull request before merging is a good idea because it builds in
quality control, accountability, and collaboration. Here’s why it’s valuable in both professional teams and student
projects:

- Catch Mistakes Early
  - A second set of eyes often spots typos, logic errors, or missing files that the author overlooked.
  - Prevents broken code from slipping into main.

- Encourage Collaboration
  - Students learn to read and understand each other’s code, not just their own.
  - Builds the habit of giving and receiving constructive feedback.

- Protect the Main Branch
  - Keeps main stable and working, since nothing merges without review.
  - Reduces the chance of conflicts or regressions later.

- Teach Real-World Practices
  - Peer review is standard in industry (code reviews are part of every professional workflow).
  - Students practice explaining their changes and justifying design decisions.

- Promote Shared Ownership
  - Everyone feels responsible for the project’s quality, not just their own piece.
  - Builds trust: “I know my teammate reviewed this before it went in.”

On GitHub.com, go to your repository.

- Click Settings → Branches.

- Under Branch protection rules, add a rule for the main branch.

- Check Require a pull request before merging.

- Then check Require approvals and set it to 1 (or more).

Pro Tip:
Pull requests (PRs) should generally be kept small, focused, and one at a time. Each PR should address a single
bug, feature, or improvement. This makes them easier to review, test, and merge without introducing errors or
delays.

Best Practices for Pull Requests:

- Single Responsibility Principle: Each PR should fix one bug, add one feature, or refactor one area of code.

- Keep them small: Research shows PRs under ~200 lines of code are reviewed faster and with fewer errors.

- Iterative development: Break large features into multiple smaller PRs that build on each other.

- Avoid overlapping PRs: If two PRs touch the same code, merge one before opening the next to reduce
merge conflicts.

- Communicate scope: Use the PR description to clearly state what the change does and what it doesn’t
do.

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 8, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

### 5.6 Step 6. Merge the changes

| Action | GitHub Desktop by Students A, B, and C | GitHub by Student A |
| --- | --- | --- |
| Merge |  | • Teammate reviews the Pull Request<br>• When a teammate approves, click Merge pull request on GitHub<br>• Pull Requests one at a time into main This ensures that main stays stable and avoids multiple conflicting merges happening simultaneously. By default, only the owner of the GitHub repository can merge pull requests on GitHub, i.e., the owner has write access. The owner of the repository can allow other students to have write access. |
| Synch after Merge | After each merge:<br>• Switch to main<br>• Click Fetch origin --> Pull origin<br>• Your local main now has everyone’s changes.<br>• Delete your old branch if it’s no longer needed<br>  ◦ This keeps each feature branch aligned with the latest main<br>• GitHub Desktop will show any conflicts in the mergings, as shown below.<br>• Students manually edit the file to keep the correct code.<br>• Students decide together, which code to keep, then commit the resolved file |  |


Example of conflict markers:
```text
<<<<<<< HEAD 
print("Student A’s version") 
======= 
print("Student B’s version") 
>>>>>>> branch-name
```
Pro Tip:

- One branch per feature/task --> keeps work clean

- Commit often --> small, clear steps

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 8, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

- Push before you stop working --> so your teammate sees your progress

- Pull before you start working --> so you’re up to date

Pro Tip:

- Appendix C has a discussion about how to organize a group project.

[Review what you’ve learned: Git, GitHub, & GitHub Desktop for beginners - YouTube (22 min)](https://www.youtube.com/watch?v=8Dd7KRpKeaE)

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 8, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

## Appendix A Ready-To-Use MIT License File

```text
MIT License

Copyright (c) 2025 <Your name>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### How to Use


1. Create a file named LICENSE (or LICENSE.md) in the root of your repo.
2. Paste the text above.
3. Update the copyright line with your name and the current year.
4. In your README, add a line at the bottom:

This project is licensed under the MIT License – see the LICENSE file for details.

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 8, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

## Appendix B GitHub Professional Profile

Here’s what a recruiter-friendly profile often includes:

- Profile README: A short bio, skills list, and links to portfolio/LinkedIn.

- Pinned Projects: 3–6 repos that are clean, documented, and relevant.

- Professional Presentation: Clear repo names, meaningful commit messages, and READMEs with setup
instructions.

- Evidence of Collaboration: Branches, pull requests, and reviews in team projects.

- Consistency: A contribution graph that shows steady activity (not necessarily daily).

Organize Your GitHub Profile

- Add a bio and profile photo

- Pin your lab repo

Include a markdown resume or portfolio README

If you don’t have one, you can start one as follows:

- Go to your GitHub account

- Create a repository for your professional profile

- The repository name should be `<yourusername>/<yourusername>`, e.g., johndoe/johndoe

- Fill in Description, e.g.,

  
  - _“Professional GitHub profile README highlighting projects, skills, and contact information.”_
  - _“Computer engineering student portfolio: embedded systems, IoT, and AI projects.”_
  - _“Recruiter-ready GitHub profile with pinned repos, documentation templates, and project_
_highlights.”_

Keep it short (8 – 12 words), include keywords recruiters search for (IoT, AI, embedded systems,
portfolio), and make it clear that this is a professional profile, not a single project.

- Choose visibility: Public

- Add README

  - Include a markdown resume

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 8, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

## Appendix C Organizing a Group Project

Designing starter code for a multi-student project is about more than just writing Python — it’s about scaffolding
the collaboration so students can divide tasks cleanly, avoid merge conflicts, and learn professional habits. Think
of it as building a “playground” where each student has their own section to work in, but the pieces fit together
into one system

Principles for Starter Code:

- Clear modular structure

  - Break the project into separate files or functions (e.g., sensor.py, display.py, main.py)
  - Each student owns one module, reducing overlap.

- Define interfaces

  - Provide function signatures and docstrings up front
  - Example:
```python
def read_sensor() -> float: 
    """Return temperature in Celsius."""
```
- Integration scaffold

  - A main.py that imports both modules and calls their functions
  - See how their code plugs into the bigger system

- Comments and TODOs

  - Use comments to mark where students should add code.
  - Example: #TODO: implement LED logic here

- Version control awareness

  - Starter repo should include README.md, LICENSE, and .gitignore (which we won’t discuss here)

---

[All Pico W labs](../) · [Original PDF](original.pdf)

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 8, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}


## Conversion notes (editorial)

The original author, date, tasks, code, figures, tables, README template, and MIT License template are preserved. The initial blink program shown as a screenshot on source page 18 is also transcribed as selectable code.

The source sentence “Student C: Student B does this if there is no Student B” is retained as printed. Its GitHub interface labels and simplified explanations reflect the original November 2025 handout. The examples have not been hardware-tested during this conversion.
