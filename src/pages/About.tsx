import { Globe2, Target, HeartHandshake, Users } from 'lucide-react';

const values = [
  {
    icon: Target,
    title: 'Our mission',
    text: 'To empower African students through accessible, practical and affordable digital education — regardless of location or income.',
  },
  {
    icon: Globe2,
    title: 'Our vision',
    text: 'A continent where every young person can gain world-class skills from a phone in their pocket, on their own schedule.',
  },
  {
    icon: HeartHandshake,
    title: 'Our approach',
    text: 'Courses designed for low-bandwidth environments, with downloadable materials and assessments that work on any device.',
  },
];

export default function About() {
  return (
    <div>
      <section className="bg-gradient-to-br from-blue-900 to-blue-700 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold text-white">About LearnHub Africa</h1>
          <p className="mt-4 text-lg leading-relaxed text-blue-100">
            We believe talent is everywhere — opportunity is not. LearnHub Africa
            exists to close that gap with digital education built for African learners.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <v.icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-slate-900">{v.title}</h2>
              <p className="mt-3 leading-relaxed text-slate-600">{v.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid items-center gap-10 rounded-2xl bg-blue-50 p-8 md:grid-cols-2 lg:p-12">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Who we serve</h2>
            <p className="mt-4 leading-relaxed text-slate-700">
              From secondary students strengthening their mathematics, to graduates
              learning to code, to small business owners mastering digital marketing —
              our learners span every age and stage. What they share is the drive to
              learn and the need for education that fits their reality.
            </p>
            <p className="mt-4 leading-relaxed text-slate-700">
              Our instructors are educators and practitioners from across the continent
              who understand both the subject matter and the context our students learn in.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Users, label: 'Students', value: '12,000+' },
              { icon: Globe2, label: 'Countries', value: '20' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-white p-6 text-center shadow-sm">
                <s.icon className="mx-auto h-8 w-8 text-blue-700" />
                <p className="mt-3 text-2xl font-bold text-slate-900">{s.value}</p>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
