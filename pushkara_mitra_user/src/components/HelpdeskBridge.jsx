import React, { useState } from 'react';
import { LifeBuoy, Send, CheckCircle2, PhoneCall, MessageCircle } from 'lucide-react';

export default function HelpdeskBridge({ lang }) {
  const [question, setQuestion] = useState('');
  const [channel, setChannel] = useState('Website');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setSubmitted(true);
    setQuestion('');
  };

  return (
    <section id="helpdesk-support" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-espresso-900 to-saffron-900 rounded-3xl p-6 sm:p-10 text-white shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-marigold-300 text-xs font-bold uppercase tracking-wide">
              <LifeBuoy className="w-3.5 h-3.5" />
              Human Helpdesk Support
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              {lang === 'te'
                ? 'మానవ వాలంటీర్ సహాయం అవసరమా?'
                : lang === 'hi'
                ? 'क्या आपको मानव स्वयंसेवक सहायता चाहिए?'
                : 'Need Human Volunteer Assistance?'}
            </h2>
            <p className="text-sandstone-200 text-sm sm:text-base leading-relaxed">
              {lang === 'te'
                ? 'AI అసిస్టెంట్ సమాధానం ఇవ్వలేని ప్రత్యేక సందేహాలను మా పుష్కర మిత్ర హెల్ప్‌డెస్క్ వాలంటీర్లకు పంపవచ్చు.'
                : lang === 'hi'
                ? 'यदि आपका प्रश्न विशेष है, तो आप उसे सीधे पुष्कर मित्र हेल्पडेस्क स्वयंसेवकों को भेज सकते हैं।'
                : 'If you have a special request (wheelchair support, lost & found, or unanswered festival question), submit it here to reach the Pushkara Mitra Volunteer Helpdesk.'}
            </p>

            <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-marigold-200">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10">
                <PhoneCall className="w-3.5 h-3.5" />
                Helpline: 1800-XXX-XXXX (Placeholder)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10">
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp: +91-XXXX-XXXXXX (Placeholder)
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white text-espresso-900 rounded-2xl p-5 sm:p-6 shadow-xl">
              {submitted ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold">
                    Request Logged in Demo Preview
                  </h3>
                  <p className="text-sm text-espresso-700">
                    In production, this escalates directly to the Volunteer Helpdesk Dashboard (`user_dashboard`) in your preferred language.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2 rounded-xl bg-saffron-600 text-white text-sm font-bold"
                  >
                    Ask Another Question
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="text-sm font-bold text-espresso-900">
                    Send Escalation Request to Helpdesk (Demo)
                  </div>
                  <div className="flex gap-2">
                    {['Website', 'WhatsApp', 'Phone'].map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setChannel(ch)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                          channel === ch
                            ? 'bg-saffron-600 text-white border-saffron-600'
                            : 'bg-sandstone-50 text-espresso-700 border-sandstone-200'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Describe what help you need (e.g., wheelchair support, lost item, special assistance)..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sandstone-300 bg-sandstone-50 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400"
                  />
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-sm font-bold transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Submit to Helpdesk (Demo)
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
