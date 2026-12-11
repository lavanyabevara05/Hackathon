import { Link } from 'react-router-dom';
import {
  Globe2,
  Mic,
  Languages,
  Database,
  Volume2,
  RotateCcw,
  Users,
  Siren,
  Compass,
  Sparkles,
  CheckCircle2,
  Target,
  Eye,
  LogIn,
} from 'lucide-react';

const KEY_FEATURES = [
  {
    icon: Globe2,
    title: 'Multilingual AI Voice Assistance',
    description: 'Supports Telugu, Tamil, English, and Hindi.',
    tone: 'bg-deepteal-50 text-deepteal-700 ring-deepteal-200',
  },
  {
    icon: Mic,
    title: 'Speech Recognition',
    description: 'Allows pilgrims to ask questions using their voice.',
    tone: 'bg-saffron-50 text-saffron-700 ring-saffron-200',
  },
  {
    icon: Languages,
    title: 'English Transcription',
    description: 'Helps volunteers understand queries spoken in different languages.',
    tone: 'bg-godavari-50 text-godavari-700 ring-godavari-200',
  },
  {
    icon: Database,
    title: 'AI-Powered Information Retrieval',
    description: 'Provides information from the verified Pushkaralu knowledge base.',
    tone: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  },
  {
    icon: Volume2,
    title: 'Native Language Voice Responses',
    description: 'Responds to pilgrims in their preferred language.',
    tone: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  {
    icon: RotateCcw,
    title: 'Audio Replay',
    description: 'Allows volunteers to replay AI-generated answers.',
    tone: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  {
    icon: Users,
    title: 'Volunteer Assistance',
    description: 'Enables volunteers to help pilgrims with their queries.',
    tone: 'bg-sky-50 text-sky-700 ring-sky-200',
  },
  {
    icon: Siren,
    title: 'Emergency Information',
    description: 'Provides access to verified emergency services and medical assistance.',
    tone: 'bg-rose-50 text-rose-700 ring-rose-200',
  },
];

const PILGRIM_BENEFITS = [
  'Reduces language barriers.',
  'Makes important information easier to access.',
  'Helps pilgrims locate essential facilities.',
  'Supports volunteers in communicating with pilgrims.',
  'Improves the overall pilgrim assistance experience.',
];

export default function About() {
  return (
    <div className="festival-pattern">
      {/* Hero / Project Title & Introduction */}
      <section className="border-b border-sandstone-200 bg-white py-12 sm:py-16">
        <div className="page-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron-200 bg-saffron-50 px-3.5 py-1 text-xs font-semibold text-saffron-800">
                <Sparkles className="h-3.5 w-3.5 text-saffron-600" />
                About Us
              </span>

              <h1 className="font-display text-3xl font-bold leading-tight text-godavari-900 sm:text-4xl lg:text-5xl">
                Godavari Pushkaralu – Multilingual AI Pilgrim Assistance System
              </h1>

              <p className="text-base leading-relaxed text-stone-600 sm:text-lg">
                Our platform is designed to provide easy, accessible, and multilingual information
                to pilgrims visiting Godavari Pushkaralu. It combines AI-powered voice assistance
                with volunteer support to help pilgrims access important information quickly and
                conveniently.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/login" className="btn-teal px-6 py-3 text-sm">
                  <LogIn className="h-4 w-4" />
                  Staff &amp; Volunteer Login
                </Link>
                <Link to="/emergency" className="btn-outline px-6 py-3 text-sm">
                  <Siren className="h-4 w-4 text-rose-600" />
                  Emergency Information
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-sandstone-200 bg-sandstone-50 shadow-soft">
                <img
                  src="/images/about-godavari.jpg"
                  alt="Sacred Godavari river ghat steps illuminated with diyas and marigold garlands"
                  className="h-72 w-full object-cover sm:h-80"
                />
                <div className="border-t border-sandstone-200 bg-white px-5 py-3 text-xs font-medium text-stone-600">
                  Serving pilgrims across Telugu, Tamil, English, and Hindi at Godavari Pushkaralu.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Mission & Vision */}
      <section className="border-b border-sandstone-200 py-12 sm:py-16">
        <div className="page-container grid gap-6 md:grid-cols-2">
          <div className="card-surface space-y-3 p-7 sm:p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-50 text-saffron-700 ring-1 ring-saffron-200">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-stone-900">Our Mission</h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              To make pilgrim assistance easier by eliminating language barriers and providing
              reliable information through an intelligent multilingual voice assistant.
            </p>
          </div>

          <div className="card-surface space-y-3 p-7 sm:p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-deepteal-50 text-deepteal-700 ring-1 ring-deepteal-200">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-stone-900">Our Vision</h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              To create a smarter, more accessible, and more inclusive pilgrim assistance experience
              through technology and multilingual AI.
            </p>
          </div>
        </div>
      </section>

      {/* 8 Key Features */}
      <section className="border-b border-sandstone-200 bg-white py-12 sm:py-16">
        <div className="page-container space-y-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-deepteal-200 bg-deepteal-50 px-3.5 py-1 text-xs font-semibold text-deepteal-800">
              <Compass className="h-3.5 w-3.5" />
              Platform Capabilities
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-stone-900 sm:text-4xl">
              Key Features
            </h2>
            <p className="mt-2 text-sm text-stone-600 sm:text-base">
              Built to support pilgrims and volunteers with fast, verified multilingual guidance.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {KEY_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="card-clean flex flex-col p-6">
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ${feat.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-stone-900">{feat.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Helps Pilgrims */}
      <section className="py-12 sm:py-16">
        <div className="page-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-sandstone-200 bg-white shadow-soft">
                <img
                  src="/images/pilgrim-support.jpg"
                  alt="Volunteers assisting elderly pilgrims at Godavari Pushkaralu riverside booth"
                  className="h-72 w-full object-cover sm:h-80"
                />
                <div className="border-t border-sandstone-200 bg-white px-5 py-3 text-xs font-medium text-stone-600">
                  Empowering volunteers with instant English transcriptions and verified answers.
                </div>
              </div>
            </div>

            <div className="space-y-5 lg:col-span-6">
              <span className="inline-flex items-center rounded-full border border-saffron-200 bg-saffron-50 px-3.5 py-1 text-xs font-semibold text-saffron-800">
                Pilgrim Impact
              </span>
              <h2 className="font-display text-2xl font-bold text-stone-900 sm:text-3xl">
                How It Helps Pilgrims
              </h2>

              <ul className="space-y-3">
                {PILGRIM_BENEFITS.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-3 rounded-2xl border border-sandstone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-800 shadow-xs"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-deepteal-700" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
