import { Link } from 'react-router-dom';
import { PhoneCall, Mail, Sparkles } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { UI_TRANSLATIONS } from '../data/translations';
import { BRAND } from '../utils/constants';

export default function Footer() {
  const { language } = useLanguage();
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  return (
    <footer className="border-t border-indigo-200/70 bg-gradient-to-br from-[#1e1b4b] via-[#272462] to-[#4a1942] py-10 text-indigo-100">
      <div className="page-container">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-pink-500 text-white shadow-sm">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-base font-bold text-white">{BRAND.name}</p>
                <p className="text-xs text-pink-200">{BRAND.subtitle}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-indigo-100/80">
              Multilingual AI pilgrim assistance system supporting Telugu, Tamil, English, and Hindi for Godavari Pushkaralu.
            </p>
          </div>

          <div className="space-y-2.5 md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.contactTitle}
            </h3>
            <ul className="space-y-2 text-xs text-indigo-100/90">
              <li className="flex items-start gap-2">
                <PhoneCall className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-300" />
                <span>Emergency: 112 (Police) • 108 (Ambulance)</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-200" />
                <span>Portal Support: admin@pushkaralusahayak.org</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.linksTitle}
            </h3>
            <nav className="flex flex-col gap-2 text-xs" aria-label="Footer navigation">
              <Link to="/" className="hover:text-pink-200">
                Home
              </Link>
              <Link to="/about" className="hover:text-pink-200">
                About Us
              </Link>
              <Link to="/emergency" className="hover:text-pink-200">
                Emergency Information
              </Link>
              <Link to="/login" className="hover:text-pink-200">
                Staff &amp; Volunteer Login
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-8 border-t border-white/15 pt-5 text-center text-xs text-indigo-200/75 sm:flex sm:items-center sm:justify-between sm:text-left">
          <p>{BRAND.name} • Godavari Pushkaralu Multilingual AI Pilgrim Assistance</p>
          <p className="mt-1 sm:mt-0">Telugu • Tamil • English • Hindi</p>
        </div>
      </div>
    </footer>
  );
}
