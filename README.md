# LearnHub Africa

Empowering African students through accessible digital education.

LearnHub Africa is a full-stack e-learning platform where students can register, enroll in courses, watch video lessons, download study materials, take auto-graded quizzes, and track their progress — built for low-bandwidth environments and mobile-first use.

## Features

- **Student accounts** — email registration and login with secure sessions
- **Course catalog** — browsing, searching, and filtering by category and level
- **Enrollment** — one-click free enrollment in any course
- **Video lessons** — in-browser playback with structured lesson content
- **Downloadable materials** — PDFs and resources for offline study
- **Auto-graded quizzes** — multiple-choice quizzes with pass-mark grading
- **Progress tracking** — per-course progress bars, lessons completed, quizzes passed
- **Admin dashboard** — manage courses, view registered students, and read contact messages
- **Contact page** — visitor messages stored in the database and read by admins

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Supabase (PostgreSQL database, authentication, row-level security)
- lucide-react icons
- react-router-dom

## Getting started

### Prerequisites

- Node.js 18+
- A Supabase project (database and auth)

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/MayielDev/LearnHub-Africa.git
   cd LearnHub-Africa
   npm install
   ```

2. Create a `.env` file in the project root:

   ```bash
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. Apply the database migrations (the SQL files in `supabase/migrations/`) to your Supabase project. They create the tables, row-level security policies, profile-creation trigger, and seed data.

4. Run the development server:

   ```bash
   npm run dev
   ```

### Admin accounts

The first registered user becomes a regular student. To promote someone to administrator, update their `role` to `admin` in the `profiles` table (by email lookup). The Admin dashboard link and route are visible to admins only.

## Project structure

```
src/
  components/   # Shared UI (layout, course card, quiz)
  context/      # Auth context and session handling
  hooks/        # Data-fetching hooks
  lib/          # Supabase client and TypeScript types
  pages/        # All routed pages
supabase/
  migrations/   # Database schema, policies, and seed data
```

## Security model

- Row-level security is enabled on every table.
- The course catalog (courses, lessons, quizzes, resources) is publicly readable.
- Students can only read and write their own enrollments, progress, and quiz results.
- Only admin-role users can create, update, or delete catalog content.
- Contact messages can be submitted by anyone and read only by admins.

## License

All rights reserved. Built with Bolt.
