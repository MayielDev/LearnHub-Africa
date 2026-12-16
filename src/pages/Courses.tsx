import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useCourses } from '@/hooks/useCourses';
import CourseCard from '@/components/CourseCard';

const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function Courses() {
  const { courses, loading, error } = useCourses();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(courses.map((c) => c.category)))],
    [courses]
  );

  const filtered = useMemo(
    () =>
      courses.filter((c) => {
        const matchesQuery =
          !query ||
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.description.toLowerCase().includes(query.toLowerCase()) ||
          c.instructor.toLowerCase().includes(query.toLowerCase());
        const matchesCategory = category === 'All' || c.category === category;
        const matchesLevel = level === 'All' || c.level === level;
        return matchesQuery && matchesCategory && matchesLevel;
      }),
    [courses, query, category, level]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900">Explore our courses</h1>
        <p className="mt-3 text-slate-600">
          Practical, self-paced courses across technology, business and education.
          Enroll for free with your LearnHub account.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Search courses, topics or instructors..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
            <SlidersHorizontal className="h-4 w-4" /> Filter:
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>
            ))}
          </select>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          >
            {levels.map((l) => (
              <option key={l} value={l}>{l === 'All' ? 'All levels' : l}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">
          Could not load courses: {error}
        </p>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-medium text-slate-900">No courses found</p>
          <p className="mt-2 text-slate-600">Try a different search term or clear your filters.</p>
        </div>
      ) : (
        <>
          <p className="mt-8 text-sm text-slate-500">
            Showing {filtered.length} of {courses.length} courses
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
