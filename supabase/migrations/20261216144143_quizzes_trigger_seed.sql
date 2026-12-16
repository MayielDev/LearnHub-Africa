/*
# LearnHub Africa — quizzes, profile trigger, seed data

1. New Tables
- `quizzes`: a quiz attached to a lesson (title, passing score).
- `quiz_questions`: multiple-choice questions belonging to a quiz (question text, options as jsonb array, correct index).
2. Changes to existing tables
- Trigger `on_auth_user_created`: automatically creates a `profiles` row for every new auth user (role defaults to student).
- Add foreign key from `quiz_attempts.quiz_id` to `quizzes.id`.
3. Security
- Quizzes and questions are publicly readable; only admins write.
- Quiz attempts remain owner-scoped (previous migration).
- Grants updated for anon, authenticated, service_role.
4. Seed data
- 6 published courses with lessons, downloadable materials, quizzes, and questions inserted with explicit UUIDs (stable on rebuild).
*/

-- quizzes
CREATE TABLE IF NOT EXISTS public.quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  pass_score int NOT NULL DEFAULT 70,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question text NOT NULL,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  correct_index int NOT NULL DEFAULT 0,
  position int NOT NULL DEFAULT 0
);

-- link attempts to real quizzes
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'quiz_attempts_quiz_id_fkey'
  ) THEN
    ALTER TABLE public.quiz_attempts
      ADD CONSTRAINT quiz_attempts_quiz_id_fkey
      FOREIGN KEY (quiz_id) REFERENCES public.quizzes(id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.quizzes, public.quiz_questions TO anon, authenticated;
GRANT ALL ON public.quizzes, public.quiz_questions TO service_role;

DROP POLICY IF EXISTS "Quizzes are publicly readable" ON public.quizzes;
CREATE POLICY "Quizzes are publicly readable" ON public.quizzes
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Questions are publicly readable" ON public.quiz_questions;
CREATE POLICY "Questions are publicly readable" ON public.quiz_questions
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admins manage quizzes" ON public.quizzes;
CREATE POLICY "Admins manage quizzes" ON public.quizzes
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage questions" ON public.quiz_questions;
CREATE POLICY "Admins manage questions" ON public.quiz_questions
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Student'),
    'student'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SEED DATA (explicit uuids so rebuilds stay deterministic)
INSERT INTO public.courses (id, title, slug, description, category, level, duration_hours, thumbnail_url, instructor) VALUES
  ('11111111-1111-1111-1111-111111111101', 'Introduction to Web Development', 'intro-web-development', 'Learn the foundations of the web: HTML, CSS and JavaScript. Build and publish your first website from scratch, with no prior experience required.', 'Technology', 'Beginner', 12, NULL, 'Grace Adeyemi'),
  ('11111111-1111-1111-1111-111111111102', 'Data Analysis with Spreadsheets', 'data-analysis-spreadsheets', 'Master practical data skills using spreadsheets: cleaning, formulas, pivot tables and charts that turn raw numbers into clear insights.', 'Business', 'Beginner', 8, NULL, 'Kwame Mensah'),
  ('11111111-1111-1111-1111-111111111103', 'Digital Marketing Essentials', 'digital-marketing-essentials', 'Reach real customers online. Learn social media strategy, content marketing, email campaigns and simple analytics for growing businesses.', 'Business', 'Intermediate', 10, NULL, 'Amina Yusuf'),
  ('11111111-1111-1111-1111-111111111104', 'Foundations of Mathematics', 'foundations-of-mathematics', 'Strengthen the core maths skills every learner needs: arithmetic, algebra basics, geometry and problem-solving confidence.', 'Education', 'Beginner', 15, NULL, 'Daniel Okafor'),
  ('11111111-1111-1111-1111-111111111105', 'Mobile App Development with React', 'mobile-app-development-react', 'Build cross-platform mobile apps step by step. Components, navigation, data and deploying your first app to a real device.', 'Technology', 'Advanced', 20, NULL, 'Grace Adeyemi'),
  ('11111111-1111-1111-1111-111111111106', 'Entrepreneurship and Small Business', 'entrepreneurship-small-business', 'Turn an idea into a working business: validation, pricing, funding options and serving your first customers across African markets.', 'Business', 'Intermediate', 9, NULL, 'Fatima Diallo')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.lessons (id, course_id, title, description, video_url, content, material_url, material_title, position) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'How the Web Works', 'Browsers, servers and what happens when you press enter.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 'In this lesson we demystify the web. You will learn what a browser does, what a web server is, and how a request travels across the internet to bring a page to your screen.', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'Lesson 1 Notes (PDF)', 1),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101', 'Your First HTML Page', 'Structure a page with headings, paragraphs and links.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', 'HTML is the skeleton of every website. In this lesson you will write your first page using headings, paragraphs, links and images, then open it in a browser.', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'HTML Starter Guide (PDF)', 2),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111101', 'Styling with CSS', 'Add colour, spacing and layout to your pages.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', 'CSS controls how your page looks. We cover selectors, colours, spacing and the box model, and style the page you built in the previous lesson.', NULL, NULL, 3),
  ('22222222-2222-2222-2222-222222222211', '11111111-1111-1111-1111-111111111102', 'Getting Comfortable with Data', 'Rows, columns and clean data tables.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', 'Good analysis starts with clean data. Learn how to structure a spreadsheet, spot messy values and prepare a dataset for analysis.', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'Data Cleaning Checklist (PDF)', 1),
  ('22222222-2222-2222-2222-222222222212', '11111111-1111-1111-1111-111111111102', 'Formulas and Pivot Tables', 'Summarise thousands of rows in seconds.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', 'Formulas and pivot tables are the workhorses of spreadsheet analysis. We build summary tables step by step with a real sales dataset.', NULL, NULL, 2),
  ('22222222-2222-2222-2222-222222222221', '11111111-1111-1111-1111-111111111103', 'Understanding Your Audience', 'Define who you are talking to online.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerOptim.mp4', 'Marketing that works starts with a clear audience. Define customer segments, needs and the platforms they actually use.', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'Audience Research Worksheet (PDF)', 1),
  ('22222222-2222-2222-2222-222222222231', '11111111-1111-1111-1111-111111111104', 'Numbers and Operations', 'Build speed and accuracy with the four operations.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 'A refresher on addition, subtraction, multiplication and division, with techniques for doing everyday calculations with confidence.', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'Practice Problem Set (PDF)', 1),
  ('22222222-2222-2222-2222-222222222241', '11111111-1111-1111-1111-111111111105', 'Setting Up Your Development Environment', 'Install the tools every mobile developer uses.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', 'Get your computer and phone ready for app development, and run a first project on a real device.', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'Setup Guide (PDF)', 1),
  ('22222222-2222-2222-2222-222222222251', '11111111-1111-1111-1111-111111111106', 'Validating Your Business Idea', 'Test demand before you build anything.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', 'The cheapest failure is the one you avoid early. Learn interviews, landing-page tests and other ways to check real demand.', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'Idea Validation Template (PDF)', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.quizzes (id, lesson_id, course_id, title, pass_score) VALUES
  ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'How the Web Works — Quiz', 70),
  ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101', 'Your First HTML Page — Quiz', 70),
  ('33333333-3333-3333-3333-333333333311', '22222222-2222-2222-2222-222222222211', '11111111-1111-1111-1111-111111111102', 'Data Basics — Quiz', 70),
  ('33333333-3333-3333-3333-333333333321', '22222222-2222-2222-2222-222222222221', '11111111-1111-1111-1111-111111111103', 'Knowing Your Audience — Quiz', 70),
  ('33333333-3333-3333-3333-333333333331', '22222222-2222-2222-2222-222222222231', '11111111-1111-1111-1111-111111111104', 'Numbers Check — Quiz', 70),
  ('33333333-3333-3333-3333-333333333341', '22222222-2222-2222-2222-222222222241', '11111111-1111-1111-1111-111111111105', 'Tooling Check — Quiz', 70),
  ('33333333-3333-3333-3333-333333333351', '22222222-2222-2222-2222-222222222251', '11111111-1111-1111-1111-111111111106', 'Idea Validation — Quiz', 70)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.quiz_questions (id, quiz_id, question, options, correct_index, position) VALUES
  ('44444444-4444-4444-4444-444444444401', '33333333-3333-3333-3333-333333333301', 'What is the main job of a web browser?', '["To store websites permanently","To request, receive and display web pages","To create domain names","To host databases"]'::jsonb, 1, 1),
  ('44444444-4444-4444-4444-444444444402', '33333333-3333-3333-3333-333333333301', 'Where does a website''s content usually come from?', '["The browser generates it automatically","A web server sends it to your browser","It is built into your keyboard","The internet service provider writes it"]'::jsonb, 1, 2),
  ('44444444-4444-4444-4444-444444444403', '33333333-3333-3333-3333-333333333301', 'What does a URL identify?', '["The location of a resource on the web","The speed of your connection","The price of a website","The browser you must use"]'::jsonb, 0, 3),
  ('44444444-4444-4444-4444-444444444404', '33333333-3333-3333-3333-333333333302', 'Which HTML element creates a large heading?', '["<heading>","<h1>","<large>","<title-text>"]'::jsonb, 1, 1),
  ('44444444-4444-4444-4444-444444444405', '33333333-3333-3333-3333-333333333302', 'Which tag adds a link to another page?', '["<link>","<a>","<url>","<connect>"]'::jsonb, 1, 2),
  ('44444444-4444-4444-4444-444444444411', '33333333-3333-3333-3333-333333333311', 'What is a row in a data table?', '["A single record or entry","A type of chart","A spreadsheet formula","A column heading"]'::jsonb, 0, 1),
  ('44444444-4444-4444-4444-444444444412', '33333333-3333-3333-3333-333333333311', 'Why is cleaning data important?', '["It makes files larger","Mistakes and gaps can lead to wrong conclusions","Cleaning deletes all formulas","It is required to save a file"]'::jsonb, 1, 2),
  ('44444444-4444-4444-4444-444444444413', '33333333-3333-3333-3333-333333333311', 'What does a pivot table do?', '["Sends data to the cloud","Summarises large datasets quickly","Prints your spreadsheet","Protects data with a password"]'::jsonb, 1, 3),
  ('44444444-4444-4444-4444-444444444421', '33333333-3333-3333-3333-333333333321', 'What is a customer segment?', '["A group of customers with shared needs","A section of your shop","A type of advert","A sales receipt"]'::jsonb, 0, 1),
  ('44444444-4444-4444-4444-444444444422', '33333333-3333-3333-3333-333333333321', 'Why choose platforms based on your audience?', '["To spend time where your customers actually are","Because some platforms are cheaper to design","All platforms are identical","Platforms choose you, not the reverse"]'::jsonb, 0, 2),
  ('44444444-4444-4444-4444-444444444431', '33333333-3333-3333-3333-333333333331', 'What is 15 x 4?', '["45","60","65","75"]'::jsonb, 1, 1),
  ('44444444-4444-4444-4444-444444444432', '33333333-3333-3333-3333-333333333331', 'What is 144 divided by 12?', '["10","11","12","14"]'::jsonb, 2, 2),
  ('44444444-4444-4444-4444-444444444433', '33333333-3333-3333-3333-333333333331', 'Which operation would you use to share 24 items equally among 6 people?', '["Addition","Subtraction","Multiplication","Division"]'::jsonb, 3, 3),
  ('44444444-4444-4444-4444-444444444441', '33333333-3333-3333-3333-333333333341', 'What does an IDE (code editor) help you do?', '["Write and organise your code","Charge your phone","Post your app to social media","Replace the operating system"]'::jsonb, 0, 1),
  ('44444444-4444-4444-4444-444444444442', '33333333-3333-3333-3333-333333333341', 'Why run your app on a real device during development?', '["It is the only way to write code","To see how it truly behaves for users","To delete bugs automatically","To avoid writing tests"]'::jsonb, 1, 2),
  ('44444444-4444-4444-4444-444444444451', '33333333-3333-3333-3333-333333333351', 'What is the cheapest way to test a business idea?', '["Build the full product first","Talk to potential customers early","Buy advertising immediately","Register many company names"]'::jsonb, 1, 1),
  ('44444444-4444-4444-4444-444444444452', '33333333-3333-3333-3333-333333333351', 'What is a sign of real customer demand?', '["People say it is a nice idea","People commit money or time","Your friends approve","It sounds original"]'::jsonb, 1, 2);

INSERT INTO public.resources (title, description, category, file_url) VALUES
  ('Complete HTML & CSS Reference Sheet', 'A two-page quick reference covering the HTML tags and CSS properties used in the web development course.', 'Technology', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'),
  ('Business Plan Template', 'A simple, field-tested template for planning a small business: market, costs, pricing and goals.', 'Business', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'),
  ('Study Skills Handbook', 'Practical techniques for managing time, taking notes and preparing for exams effectively.', 'Education', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
