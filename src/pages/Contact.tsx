import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    const { error: err } = await supabase.from('contact_messages').insert({
      name,
      email,
      subject,
      message,
    });
    if (err) {
      setError('Something went wrong sending your message. Please try again.');
    } else {
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }
    setSending(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-900">Contact us</h1>
        <p className="mt-3 text-slate-600">
          Questions about courses, enrollment or partnerships? Send us a message and
          our team will get back to you.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <div className="space-y-6">
          {[
            { icon: Mail, title: 'Email', text: 'support@learnhub.africa' },
            { icon: Phone, title: 'Phone', text: '+234 800 000 0000' },
            { icon: MapPin, title: 'Office', text: 'Plot 5, Innovation Way, Lagos, Nigeria' },
          ].map((c) => (
            <div key={c.title} className="flex items-start gap-4 rounded-xl bg-white p-5 shadow-sm border border-slate-200">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <c.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-slate-900">{c.title}</p>
                <p className="text-sm text-slate-600">{c.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 p-10 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <h2 className="mt-4 text-xl font-bold text-slate-900">Message sent!</h2>
              <p className="mt-2 text-slate-600">Thank you for reaching out. We will reply soon.</p>
              <button
                onClick={() => setSent(false)}
                className="mt-6 rounded-lg bg-blue-700 px-5 py-2 font-medium text-white hover:bg-blue-800"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Full name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Subject</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Message</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
              >
                <Send className="h-4 w-4" /> {sending ? 'Sending...' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
