import { Link } from 'react-router-dom';
import {
  BookOpen,
  Globe2,
  Award,
  Users,
  Download,
  PlayCircle,
  CheckCircle2,
  ArrowRight,
  Wifi,
  Smartphone,
} from 'lucide-react';
import { useCourses } from '@/hooks/useCourses';
import CourseCard from '@/components/CourseCard';

const features = [
  {
    icon: PlayCircle,
    title: 'Video lessons',
    text: 'Learn at your own pace with clear, structured video lessons on any device.',
  },
  {
    icon: Download,
    title: 'Downloadable materials',
    text: 'Save notes, guides and worksheets to study offline when internet is limited.',
  },
  {
    icon: CheckCircle2,
    title: 'Instant quiz grading',
    text: 'Check your understanding with quizzes that are graded automatically.',
  },
  {
    icon: Award,
    title: 'Progress tracking',
    text: 'Watch your progress grow lesson by lesson, course by course.',
  },
];

const stats = [
  { icon: Users, value: '12,000+', label: 'Students learning' },
  { icon: BookOpen, value: '40+', label: 'Courses & growing' },
  { icon: Globe2, value: '20', label: 'Countries reached' },
  { icon: Wifi, value: 'Low-data', label: 'Friendly platform' },
];

export default function Home() {
  const { courses, loading } = useCourses();
  const featured = courses.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-100">
              <Smartphone className="h-3.5 w-3.5" /> Works on any device, anywhere
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Quality education, within reach of every African student.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-blue-100">
              LearnHub Africa gives you practical courses, downloadable lessons and
              interactive quizzes — built for low-data environments and designed to
              help you gain real, job-ready skills.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-blue-900 shadow transition hover:bg-blue-50"
              >
                Browse courses <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                Create free account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <s.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xl font-bold text-slate-900">{s.value}</p>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Built for the way you learn</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Everything on LearnHub Africa is designed around the realities of
            learning in Africa — limited bandwidth, shared devices and busy lives.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured courses */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Featured courses</h2>
              <p className="mt-2 text-slate-600">Start with one of our most popular courses.</p>
            </div>
            <Link
              to="/courses"
              className="hidden items-center gap-1 font-medium text-blue-700 hover:text-blue-800 sm:inline-flex"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />
                ))
              : featured.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-900 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white">Ready to start learning?</h2>
          <p className="mx-auto mt-3 max-w-xl text-blue-100">
            Join thousands of students across Africa. Registration is free and takes
            less than a minute.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-8 py-3 font-semibold text-blue-900 shadow transition hover:bg-blue-50"
          >
            Sign up free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
