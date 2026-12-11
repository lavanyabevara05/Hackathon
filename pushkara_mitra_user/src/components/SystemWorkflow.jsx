import React from 'react';
import {
  Globe,
  MessageCircle,
  PhoneCall,
  Cpu,
  Database,
  Languages,
  ArrowRight,
  ArrowDown,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';

export default function SystemWorkflow({ t }) {
  const wf = t.workflow;

  const channelIcons = [Globe, MessageCircle, PhoneCall];
  const channelStyles = [
    'border-saffron-200 bg-saffron-50/70 text-saffron-700',
    'border-godavari-200 bg-godavari-50/70 text-godavari-700',
    'border-marigold-300 bg-marigold-50/80 text-saffron-800',
  ];

  const pipeIcons = [Cpu, Database, Languages];

  return (
    <section
      id="system-workflow"
      className="py-14 sm:py-18 bg-gradient-to-b from-sandstone-100/70 to-sandstone-50 border-t border-sandstone-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-saffron-100 text-saffron-800 text-xs font-semibold tracking-wide uppercase mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            {wf.eyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso-900 mb-3">
            {wf.title}
          </h2>
          <p className="text-espresso-700 text-base sm:text-lg leading-relaxed">
            {wf.subtitle}
          </p>
        </div>

        {/* Visual Flow Architecture */}
        <div className="bg-white rounded-3xl border border-sandstone-200 shadow-soft p-6 sm:p-10">
          {/* Step 1: Three Entry Channels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {wf.channels.map((ch, idx) => {
              const Icon = channelIcons[idx] || Globe;
              return (
                <div
                  key={ch.title}
                  className={`rounded-2xl border p-5 flex items-center gap-4 transition-transform hover:-translate-y-0.5 ${channelStyles[idx]}`}
                >
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold tracking-wider uppercase opacity-80">
                      {ch.title}
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-espresso-900 mt-0.5">
                      {ch.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Converging Arrows */}
          <div className="flex flex-col items-center my-5">
            <div className="hidden md:flex items-center justify-between w-2/3 px-12 text-saffron-400">
              <div className="h-6 w-0.5 bg-saffron-300" />
              <div className="h-6 w-0.5 bg-saffron-300" />
              <div className="h-6 w-0.5 bg-saffron-300" />
            </div>
            <div className="hidden md:block w-2/3 h-0.5 bg-saffron-300" />
            <div className="w-8 h-8 rounded-full bg-saffron-100 text-saffron-700 flex items-center justify-center my-2 shadow-sm">
              <ArrowDown className="w-4 h-4" />
            </div>
          </div>

          {/* Step 2: Unified AI Pipeline */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {wf.pipeline.map((step, idx) => {
              const Icon = pipeIcons[idx] || Cpu;
              return (
                <div key={step.title} className="relative flex items-center">
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-sandstone-50 to-saffron-50/50 border border-saffron-200 p-5 shadow-card">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-500 to-saffron-600 text-white flex items-center justify-center shadow-sm shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-saffron-700">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-espresso-900 mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-espresso-700 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                  {idx < wf.pipeline.length - 1 && (
                    <div className="hidden lg:flex items-center justify-center -mx-2 z-10 text-saffron-500">
                      <div className="w-7 h-7 rounded-full bg-white border border-saffron-200 shadow-sm flex items-center justify-center">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Step 3: Human Helpdesk Escalation */}
          <div className="mt-6 pt-6 border-t border-dashed border-sandstone-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-godavari-50/60 border border-godavari-200 rounded-2xl p-5">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-godavari-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-espresso-900">
                  {wf.escalationTitle}
                </h4>
                <p className="text-sm text-espresso-700 mt-0.5">
                  {wf.escalationDesc}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-godavari-200 text-xs font-semibold text-godavari-800 shrink-0">
              AI Fallback → Volunteer Desk
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
