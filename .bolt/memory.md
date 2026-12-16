# Project memory

## Product intent & audience

- LearnHub Africa — full-stack e-learning platform empowering African students through accessible digital education.
- Full functional app (not static): registration/login, course browsing/search, enrollment, video lessons, downloadable materials, auto-graded quizzes, progress tracking, admin dashboard.
- Audience: African students (learners primarily; admins manage content).

## Brand personality & voice

- Professional, encouraging, education-focused; mission-driven tone for the African market.

## Visual design & UX direction

- Professional blue-and-white theme; modern educational dashboard aesthetic.
- Mobile-first responsive layout; attractive course cards and clear navigation.
- Professional typography (custom font configured in `index.html`/CSS).
- Component patterns: navbar/footer layout, reusable course card, progress bars, quiz UI.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite, Tailwind CSS, lucide-react icons, `@/` path alias (see `.bolt/prompt` for global authoring rules).
- Backend: Supabase (Bolt Database) with migrations: core tables (courses, lessons, materials, enrollments, progress, quiz results, contact messages), quizzes with pass-mark auto-grading, auto profile-creation trigger, seeded with 6 sample courses (technology, business, education) incl. lessons, quizzes, materials.
- Auth: email registration/login via Supabase; role-based access — RLS on all tables; students see only their own enrollments/progress/quiz results; catalog public; only admins manage content; admin dashboard link and route guard visible to admins only.
- First registered user is a regular student; admins promoted manually by email (role update in DB) — do not store credentials or role-change values here.
- Build staged: schema → auth/frontend foundation → shared components → public pages → student dashboard → admin dashboard → wiring → build/typecheck verification (passes).
- Known fix: `Resource` icon doesn't exist in this lucide-react version; use `FolderOpen` instead.
- Contact page writes messages directly to database; admin reads them.
- GitHub export (via Bolt Connectors, account MayielDev): README.md was added to the project specifically to be included in the push; no other files changed. Target repo `MayielDev/LearnHub-Africa`, intended public. Bolt pushes happen via the GitHub icon UI in Bolt, not from chat; Bolt initially creates repos private, so user must flip visibility to public on GitHub. Existing project and published website preserved untouched.

## Open questions & assumptions

- Admin promotion workflow is manual (user provides email after signup); may need a scripted/automated path later.
- Backend choice "Bolt Database or Supabase" — Supabase was implemented; confirm if that should remain.
- No payment/monetization model yet; enrollment is currently free.
- Quiz format is multiple-choice with a pass mark; richer assessment types unconfirmed.
- Confirm the user completed the GitHub push and the repo visibility change to public.