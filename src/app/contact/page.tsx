'use client';

import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Please check your message fields.');
      else setSent(true);
    } catch {
      setError('Network error submitting message.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">Contact LiveBus NG</h1>
        <p className="text-sm sm:text-base text-slate-600">
          Reach out for operator onboarding, LAMATA/agency data partnerships, Cowry API inquiries, or reporting data errors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 space-y-4">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" />
              <div>
                <p className="font-bold text-[#0B1F3A]">Partnerships &amp; Support</p>
                <p className="text-slate-600 text-xs mt-0.5">Configure your production support address via environment/CMS before launch.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#0B1F3A] mt-1 shrink-0" />
              <div>
                <p className="font-bold text-[#0B1F3A]">Launch City</p>
                <p className="text-slate-600 text-xs mt-0.5">Lagos, Nigeria — expanding to Abuja, Ibadan, and Port Harcourt.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          {sent ? (
            <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h2 className="text-lg font-bold text-[#0B1F3A]">Message Received</h2>
              <p className="text-sm text-slate-600">
                Thank you for contacting LiveBus NG. Your inquiry has been logged for follow-up.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
            >
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-semibold text-slate-700 mb-1">Email *</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 mb-1">Topic</span>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="general">General Inquiry</option>
                  <option value="operator_onboarding">Operator Onboarding</option>
                  <option value="api_partnership">Transport Data / GPS API Partnership</option>
                  <option value="cowry_integration">Cowry / Touch and Pay Integration</option>
                  <option value="report_issue">Report Data or App Issue</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-slate-700 mb-1">Message *</span>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </label>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-sm px-5 py-2.5 disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
