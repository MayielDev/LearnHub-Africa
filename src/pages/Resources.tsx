import { FolderOpen, FileText, Download } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Resource as ResourceType } from '@/lib/types';
import { useEffect, useState } from 'react';

export default function Resources() {
  const [resources, setResources] = useState<ResourceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setResources(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900">Learning resources</h1>
        <p className="mt-3 text-slate-600">
          Free study materials, templates and guides you can download and keep —
          perfect for studying offline.
        </p>
      </div>

      {error && (
        <p className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">Could not load resources: {error}</p>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      ) : resources.length === 0 ? (
        <p className="mt-8 rounded-xl bg-white border border-slate-200 p-12 text-center text-slate-600">
          No resources available yet. Check back soon.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((r) => (
            <div
              key={r.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <FolderOpen className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-bold text-slate-900">{r.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{r.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {r.category}
                </span>
                <a
                  href={r.file_url}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  <Download className="h-4 w-4" /> Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
