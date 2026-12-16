import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Trophy,
  PlayCircle,
  Download,
  CheckCircle2,
  FileQuestion,
  ArrowLeft,
  Loader2,
  FileText,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type {
  Course,
  Lesson,
  Enrollment,
  LessonProgress,
  Quiz,
  QuizAttempt,
} from '@/lib/types';
import QuizTaker from '@/components/QuizTaker';

type EnrolledCourse = {
  course: Course;
  lessons: Lesson[];
  completed: Set<string>;
  attempts: QuizAttempt[];
};

export default function Dashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [enrolled, setEnrolled] = useState<EnrolledCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const { data: enrollData, error: enrollErr } = await supabase
      .from('enrollments')
      .select('id, user_id, course_id, created_at, course:courses(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (enrollErr) {
      setError('Could not load your courses. Please refresh the page.');
      setLoading(false);
      return;
    }

    const enrollments = (enrollData ?? []) as unknown as (Enrollment & { course: Course })[];

    const { data: progressData } = await supabase
      .from('lesson_progress')
      .select('*')
      .eq('user_id', user.id);

    const { data: attemptData } = await supabase
      .from('quiz_attempts')
      .select('*')
      .eq('user_id', user.id);

    const allProgress = progressData ?? [];
    const allAttempts = attemptData ?? [];

    const result: EnrolledCourse[] = [];
    for (const e of enrollments) {
      const { data: lessons } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', e.course.id)
        .order('position', { ascending: true });
      result.push({
        course: e.course,
        lessons: lessons ?? [],
        completed: new Set(
          allProgress.filter((p) => (lessons ?? []).some((l) => l.id === p.lesson_id)).map((p) => p.lesson_id)
        ),
        attempts: allAttempts,
      });
    }

    setEnrolled(result);
    if (result.length > 0 && !activeCourseId) {
      setActiveCourseId(result[0].course.id);
      setActiveLessonId(result[0].lessons[0]?.id ?? null);
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!user) return;
    loadDashboard();
  }, [user, loadDashboard]);

  useEffect(() => {
    supabase.from('quizzes').select('*').then(({ data }) => setQuizzes(data ?? []));
  }, []);

  const activeCourse = enrolled.find((e) => e.course.id === activeCourseId);
  const activeLesson = activeCourse?.lessons.find((l) => l.id === activeLessonId) ?? null;

  const stats = useMemo(() => {
    const totalLessons = enrolled.reduce((acc, e) => acc + e.lessons.length, 0);
    const doneLessons = enrolled.reduce((acc, e) => acc + e.completed.size, 0);
    const quizzesPassed = new Set(
      enrolled
        .flatMap((e) => e.attempts)
        .filter((a) => a.passed)
        .map((a) => a.quiz_id)
    ).size;
    return {
      courses: enrolled.length,
      lessonsDone: doneLessons,
      totalLessons,
      quizzesPassed,
    };
  }, [enrolled]);

  const toggleComplete = async (lessonId: string) => {
    if (!user || !activeCourse) return;
    if (activeCourse.completed.has(lessonId)) {
      await supabase.from('lesson_progress').delete().eq('user_id', user.id).eq('lesson_id', lessonId);
    } else {
      await supabase.from('lesson_progress').insert({ lesson_id: lessonId });
    }
    await loadDashboard();
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-700" />
      </div>
    );
  }

  if (enrolled.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <BookOpen className="mx-auto h-12 w-12 text-blue-700" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Welcome, {profile?.full_name ?? 'student'}!
        </h1>
        <p className="mt-2 text-slate-600">
          You are not enrolled in any courses yet. Browse the catalog and enroll in your first course.
        </p>
        <Link
          to="/courses"
          className="mt-6 inline-block rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
        >
          Browse courses
        </Link>
      </div>
    );
  }

  const lessonQuiz = activeLesson
    ? quizzes.find((q) => q.lesson_id === activeLesson.id) ?? null
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">
        Welcome back, {profile?.full_name?.split(' ')[0] ?? 'student'}
      </h1>
      <p className="mt-1 text-slate-600">Continue where you left off.</p>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { icon: BookOpen, label: 'Enrolled courses', value: stats.courses },
          { icon: Trophy, label: 'Lessons completed', value: `${stats.lessonsDone}/${stats.totalLessons}` },
          { icon: FileQuestion, label: 'Quizzes passed', value: stats.quizzesPassed },
          {
            icon: CheckCircle2,
            label: 'Overall progress',
            value:
              stats.totalLessons > 0
                ? `${Math.round((stats.lessonsDone / stats.totalLessons) * 100)}%`
                : '0%',
          },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <s.icon className="h-5 w-5 text-blue-700" />
            <p className="mt-2 text-xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-4">
        {/* Sidebar: my courses + lessons */}
        <aside className="lg:col-span-1">
          <h2 className="px-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
            My courses
          </h2>
          <div className="mt-3 space-y-2">
            {enrolled.map((e) => {
              const pct =
                e.lessons.length > 0
                  ? Math.round((e.completed.size / e.lessons.length) * 100)
                  : 0;
              const isActive = e.course.id === activeCourseId;
              return (
                <button
                  key={e.course.id}
                  onClick={() => {
                    setActiveCourseId(e.course.id);
                    setActiveLessonId(e.lessons[0]?.id ?? null);
                    setActiveQuiz(null);
                  }}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    isActive
                      ? 'border-blue-600 bg-blue-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <p className="font-semibold text-sm text-slate-900">{e.course.title}</p>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200">
                    <div
                      className="h-1.5 rounded-full bg-blue-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{pct}% complete</p>
                </button>
              );
            })}
          </div>

          {activeCourse && (
            <>
              <h2 className="mt-6 px-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
                Lessons
              </h2>
              <div className="mt-3 space-y-1">
                {activeCourse.lessons.map((l, idx) => {
                  const isDone = activeCourse.completed.has(l.id);
                  const isActive = l.id === activeLessonId && !activeQuiz;
                  return (
                    <button
                      key={l.id}
                      onClick={() => {
                        setActiveLessonId(l.id);
                        setActiveQuiz(null);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                        isActive
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          isDone
                            ? 'bg-emerald-500 text-white'
                            : isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </span>
                      <span className="flex-1 truncate">{l.title}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </aside>

        {/* Main lesson area */}
        <div className="lg:col-span-3">
          {activeQuiz ? (
            <div>
              <button
                onClick={() => setActiveQuiz(null)}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
              >
                <ArrowLeft className="h-4 w-4" /> Back to lesson
              </button>
              <h2 className="mb-4 text-xl font-bold text-slate-900">{activeQuiz.title}</h2>
              <QuizTaker quiz={activeQuiz} onCompleted={loadDashboard} />
            </div>
          ) : activeLesson ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              {activeLesson.video_url ? (
                <video
                  key={activeLesson.id}
                  controls
                  className="aspect-video w-full bg-black"
                  src={activeLesson.video_url}
                />
              ) : (
                <div className="flex aspect-video w-full items-center justify-center bg-slate-100 text-slate-500">
                  No video for this lesson — read the notes below.
                </div>
              )}
              <div className="p-6">
                <h2 className="text-xl font-bold text-slate-900">{activeLesson.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{activeLesson.description}</p>
                <p className="mt-4 leading-relaxed text-slate-700">{activeLesson.content}</p>

                {activeLesson.material_url && (
                  <a
                    href={activeLesson.material_url}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100"
                  >
                    <FileText className="h-4 w-4" />
                    {activeLesson.material_title ?? 'Download material'}
                    <Download className="h-4 w-4" />
                  </a>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                  <button
                    onClick={() => toggleComplete(activeLesson.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-semibold transition ${
                      activeCourse?.completed.has(activeLesson.id)
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {activeCourse?.completed.has(activeLesson.id)
                      ? 'Completed'
                      : 'Mark as complete'}
                  </button>

                  {lessonQuiz && (
                    <button
                      onClick={() => setActiveQuiz(lessonQuiz)}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-5 py-2.5 font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      <FileQuestion className="h-4 w-4" /> Take the quiz
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-600">
              Select a lesson from the list to start learning.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
