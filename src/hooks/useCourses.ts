import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Course } from '@/lib/types';

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('courses')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setCourses(data ?? []);
        setLoading(false);
      });
  }, []);

  return { courses, loading, error };
}
