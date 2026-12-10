# StackVeya — Product Requirements (V1)

## Problem
Beginners can generate code with AI but often struggle to plan scope, write precise prompts, understand generated files, test the result and deploy it independently.

## Product promise
A guided educational workspace that helps a learner turn one website idea into a small static website while explaining the concepts and recording learning progress.

## Primary user
A beginner developer, student, career changer, educator or small-business owner with little or no programming experience.

## Core journey
1. Register and complete onboarding.
2. Create a website project and approve its brief.
3. Follow a personalized Plan → Prompt → Design → Build → Test → Deploy → Reflect roadmap.
4. Learn through lessons and short quizzes.
5. Improve prompts using a transparent rubric.
6. Generate and edit HTML/CSS files in an isolated preview workflow.
7. Export a portable ZIP and follow deployment guidance.
8. Save progress and return later.
9. Record real testing observations in checklists and follow a static hosting tutorial.
10. Record the learner-reported public HTTPS URL and write a portfolio case study from genuine project decisions.

## V1 non-goals
Arbitrary full-stack generation, arbitrary code execution, one-click deployment, collaboration, billing, autonomous infrastructure access and multi-agent orchestration.

## Roles
- Visitor: public information and sample lessons.
- Learner: private projects, prompts, files and progress.
- Administrator: curated learning content and aggregate operational data, with server-verified permissions.

## Acceptance criteria
- A learner can only read or mutate their own private records.
- Project and learning progress is persisted in PostgreSQL.
- Roadmap fallback works without AI and is labelled as template-generated.
- AI output is schema-validated before persistence.
- Exported static site works without a proprietary runtime.
- Preview isolates untrusted HTML and does not grant scripts or same-origin access.
- The happy path is covered by automated tests before release.
- Test/deploy checklist entries and portfolio reflections are saved per learner/project, with cross-account access denied.
- A portfolio case study includes only user-supplied narrative and measured project/checklist status, with an owner-protected downloadable Markdown file.
- Password recovery works through a verified email flow and a trusted application callback before production release.
