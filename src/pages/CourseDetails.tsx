import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Clock,
  BarChart3,
  GraduationCap,
  PlayCircle,
  Download,
  CheckCircle2,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Course, Lesson } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

export default function CourseDetails() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [enrolled, setEnrolled] = useState(false);
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data: courseData, error: courseErr } = await supabase
        .from('courses')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (courseErr) {
        setError(courseErr.message);
        setLoading(false);
        return;
      }
      if (!courseData) {
        setError('Course not found.');
        setLoading(false);
        return;
      }
      setCourse(courseData);

      const { data: lessonData } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', courseData.id)
        .order('position', { ascending: true });
      setLessons(lessonData ?? []);

      if (user) {
        const { data: enrollData } = await supabase
          .from('enrollments')
          .select('id')
          .eq('user_id', user.id)
          .eq('course_id', courseData.id)
          .maybeSingle();
        setEnrolled(!!enrollData);
      }
      setLoading(false);
    })();
  }, [slug, user]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/courses/${slug}` } });
      return;
    }
    setEnrollLoading(true);
    setEnrollError(null);
    const { error: err } = await supabase
      .from('enrollments')
      .insert({ course_id: course!.id });
    if (err) {
      if (err.code === '23505') {
        setEnrolled(true);
      } else {
        setEnrollError('Could not enroll. Please try again.');
      }
    } else {
      setEnrolled(true);
    }
    setEnrollLoading(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-700" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-xl font-semibold text-slate-900">{error ?? 'Course not found.'}</p>
        <Link to="/courses" className="mt-6 inline-flex items-center gap-2 font-medium text-blue-700">
          <ArrowLeft className="h-4 w-4" /> Back to courses
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 to-blue-700 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-blue-200 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <span className="rounded-full bg-blue-500/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-100">
            {course.category}
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold text-white sm:text-4xl">
            {course.title}
          </h1>
          <p className="mt-4 max-w-2xl text-blue-100">{course.description}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4" /> {course.instructor}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {course.duration_hours} hours
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4" /> {course.level}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        {/* Lessons */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-slate-900">Course content</h2>
          <p className="mt-2 text-sm text-slate-600">
            {lessons.length} lesson{lessons.length !== 1 ? 's' : ''} · quizzes included ·
            materials where available
          </p>
          <ol className="mt-6 space-y-3">
            {lessons.length === 0 && (
              <li className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                Lessons for this course are coming soon.
              </li>
            )}
            {lessons.map((lesson, idx) => (
              <li
                key={lesson.id}
                className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-700">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{lesson.title}</h3>
                    {lesson.video_url && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                        <PlayCircle className="h-3 w-3" /> Video
                      </span>
                    )}
                    {lesson.material_url && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        <Download className="h-3 w-3" /> Downloadable
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{lesson.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Enroll card */}
        <div>
          <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-6 shadow-md">
            <p className="text-3xl font-extrabold text-slate-900">Free</p>
            <p className="mt-1 text-sm text-slate-500">Full lifetime access to this course.</p>

            {enrolled ? (
              <div className="mt-5 rounded-lg bg-emerald-50 p-4 text-center">
                <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
                <p className="mt-2 text-sm font-medium text-emerald-800">
                  You are enrolled in this course.
                </p>
                <Link
                  to="/dashboard"
                  className="mt-4 block w-full rounded-lg bg-blue-700 px-4 py-2.5 text-center font-semibold text-white hover:bg-blue-800"
                >
                  Go to my dashboard
                </Link>
              </div>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrollLoading}
                className="mt-5 w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
              >
                {enrollLoading ? 'Enrolling...' : user ? 'Enroll now' : 'Log in to enroll'}
              </button>
            )}

            {enrollError && <p className="mt-3 text-sm text-red-600">{enrollError}</p>}

            <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              {[
                'Video lessons with instant playback',
                'Downloadable study materials',
                'Auto-graded quizzes',
                'Progress tracking on your dashboard',
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
