import React from 'react';
import { Phone, MessageCircle, Mail, ExternalLink, HeartHandshake } from 'lucide-react';

export default function Footer({ t, isVolunteerPortal = false }) {
  const ft = t.footer;

  return (
    <footer className="bg-espresso-900 text-sandstone-100 pt-14 pb-8 border-t border-saffron-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-espresso-800">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-saffron-500 to-marigold-500 flex items-center justify-center text-white font-serif font-bold text-lg">
                P
              </div>
              <div>
                <div className="font-bold tracking-wide text-white text-base">
                  PUSHKARA MITRA
                </div>
                <div className="text-xs text-saffron-300">
                  Godavari Pushkaralu 2027
                </div>
              </div>
            </div>
            <p className="text-sm text-sandstone-300 leading-relaxed">
              {ft.aboutText}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-marigold-300 mb-3">
              {ft.contactsHeading}
            </h4>
            <ul className="space-y-2.5 text-sm text-sandstone-200">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-saffron-400 shrink-0" />
                <span>Helpline: 1800-XXX-XXXX (Placeholder)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-godavari-400 shrink-0" />
                <span>WhatsApp: +91-XXXX-XXXXXX (Placeholder)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-marigold-400 shrink-0" />
                <span>Email: helpdesk@pushkaramitra-placeholder.org</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-marigold-300 mb-3">
              {ft.linksHeading}
            </h4>
            <ul className="space-y-2 text-sm text-sandstone-200">
              {isVolunteerPortal ? (
                <>
                  <li>
                    <a href="#helpdesk" className="hover:text-marigold-300 transition-colors">
                      {t.nav.helpdesk}
                    </a>
                  </li>
                  <li>
                    <a href="#system-workflow" className="hover:text-marigold-300 transition-colors">
                      {t.workflow.title}
                    </a>
                  </li>
                  <li className="pt-1 flex items-center gap-1.5 text-saffron-300 text-xs">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Pilgrim Website located in sibling folder: pushkara_mitra_user</span>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <a href="#home" className="hover:text-marigold-300 transition-colors">
                      {t.nav.home}
                    </a>
                  </li>
                  <li>
                    <a href="#voice-assistant" className="hover:text-marigold-300 transition-colors">
                      {t.nav.assistant}
                    </a>
                  </li>
                  <li>
                    <a href="#pilgrim-info" className="hover:text-marigold-300 transition-colors">
                      {t.nav.info}
                    </a>
                  </li>
                  <li>
                    <a href="#system-workflow" className="hover:text-marigold-300 transition-colors">
                      {t.nav.about}
                    </a>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-sandstone-300">
          <p className="max-w-3xl leading-relaxed">{ft.disclaimer}</p>
          <span className="inline-flex items-center gap-1.5 text-saffron-300 shrink-0">
            <HeartHandshake className="w-4 h-4" />
            Pushkara Mitra • 2027 Preview
          </span>
        </div>
      </div>
    </footer>
  );
}
