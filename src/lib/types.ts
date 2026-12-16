export type Profile = {
  id: string;
  full_name: string;
  role: 'student' | 'admin';
  country: string | null;
  phone: string | null;
  created_at: string;
};

export type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration_hours: number;
  thumbnail_url: string | null;
  instructor: string;
  is_published: boolean;
  created_at: string;
};

export type Lesson = {
  id: string;
  course_id: string;
  title: string;
  description: string;
  video_url: string | null;
  content: string;
  material_url: string | null;
  material_title: string | null;
  position: number;
};

export type Resource = {
  id: string;
  title: string;
  description: string;
  category: string;
  file_url: string;
  created_at: string;
};

export type Quiz = {
  id: string;
  lesson_id: string | null;
  course_id: string;
  title: string;
  pass_score: number;
};

export type QuizQuestion = {
  id: string;
  quiz_id: string;
  question: string;
  options: string[];
  correct_index: number;
  position: number;
};

export type QuizAttempt = {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  total: number;
  passed: boolean;
  created_at: string;
};

export type Enrollment = {
  id: string;
  user_id: string;
  course_id: string;
  created_at: string;
};

export type LessonProgress = {
  id: string;
  user_id: string;
  lesson_id: string;
  completed_at: string;
};
