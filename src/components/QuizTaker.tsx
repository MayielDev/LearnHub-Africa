import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, CheckCircle2, XCircle, FileDown, Award } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Quiz, QuizQuestion, QuizAttempt } from '@/lib/types';

type Props = {
  quiz: Quiz;
  onCompleted: () => void;
};

export default function QuizTaker({ quiz, onCompleted }: Props) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    supabase
      .from('quiz_questions')
      .select('*')
      .eq('quiz_id', quiz.id)
      .order('position', { ascending: true })
      .then(({ data }) => {
        setQuestions(data ?? []);
        setLoading(false);
      });
  }, [quiz.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(answers).length < questions.length) {
      alert('Please answer all questions before submitting.');
      return;
    }
    setSubmitting(true);
    const correct = questions.filter((q) => answers[q.id] === q.correct_index).length;
    const pct = Math.round((correct / questions.length) * 100);
    const attempt = {
      quiz_id: quiz.id,
      score: pct,
      total: 100,
      passed: pct >= quiz.pass_score,
    };
    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert(attempt)
      .select()
      .maybeSingle();
    if (!error && data) {
      setResult(data);
      onCompleted();
    }
    setSubmitting(false);
  };

  if (loading) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-700" />;

  if (result) {
    return (
      <div className="rounded-xl border p-6 text-center">
        {result.passed ? (
          <>
            <Award className="mx-auto h-12 w-12 text-amber-500" />
            <h3 className="mt-3 text-xl font-bold text-slate-900">
              Congratulations — you passed!
            </h3>
          </>
        ) : (
          <>
            <XCircle className="mx-auto h-12 w-12 text-red-500" />
            <h3 className="mt-3 text-xl font-bold text-slate-900">Not quite this time</h3>
            <p className="mt-2 text-slate-600">Review the lesson and try again.</p>
          </>
        )}
        <p className="mt-4 text-4xl font-extrabold text-blue-700">{result.score}%</p>
        <p className="mt-1 text-sm text-slate-500">
          Pass mark: {quiz.pass_score}%
        </p>
        {result.passed && (
          <a
            href={quiz.lesson_id ? undefined : '#'}
            onClick={(e) => e.preventDefault()}
            className="mt-4 hidden"
            aria-hidden
          />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {questions.map((q, idx) => (
        <fieldset key={q.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <legend className="px-1 text-sm font-semibold text-blue-700">
            Question {idx + 1}
          </legend>
          <p className="font-medium text-slate-900">{q.question}</p>
          <div className="mt-3 space-y-2">
            {(q.options ?? []).map((opt, oi) => {
              const checked = answers[q.id] === oi;
              return (
                <label
                  key={oi}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition ${
                    checked
                      ? 'border-blue-600 bg-blue-50 text-slate-900'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    checked={checked}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className="h-4 w-4 text-blue-700"
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      {questions.length === 0 && (
        <p className="text-slate-600">No questions available for this quiz yet.</p>
      )}

      <button
        type="submit"
        disabled={submitting || questions.length === 0}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
        {submitting ? 'Grading...' : 'Submit quiz'}
      </button>
    </form>
  );
}
