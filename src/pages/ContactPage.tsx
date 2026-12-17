import { motion, useReducedMotion } from 'motion/react';
import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function ContactPage() {
  const { settings } = useStore();
  const shouldReduceMotion = useReducedMotion();

  const [name, setName] = useState('');
  const [formatPref, setFormatPref] = useState('Perfume Decants');
  const [categoryPref, setCategoryPref] = useState('Unisex');
  const [notes, setNotes] = useState('');

  const conciergeMessage = [
    'Hello AUREVIA Fragrance Concierge,',
    name.trim() ? `My name is ${name.trim()}.` : '',
    `I am interested in: ${formatPref} (${categoryPref}).`,
    notes.trim()
      ? `Scent preferences / question: ${notes.trim()}`
      : 'Please share your recommendations.',
  ]
    .filter(Boolean)
    .join('\n');

  const conciergeWhatsAppUrl = buildGeneralWhatsAppUrl(
    settings.whatsapp_number,
    conciergeMessage
  );

  const directWhatsAppUrl = buildGeneralWhatsAppUrl(
    settings.whatsapp_number,
    'Hello AUREVIA Concierge, I would like to enquire about your fragrances.'
  );

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Direct Channels */}
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
            Personal Concierge
          </p>
          <h1 className="mt-2 font-serif font-semibold text-3xl sm:text-4xl text-[#111111] text-balance">
            Contact AUREVIA
          </h1>
          <p className="mt-4 text-base text-[#525252] leading-relaxed">
            Every order and scent consultation happens directly with our concierge via WhatsApp for
            prompt availability checks, gift guidance, and tailored suggestions.
          </p>

          <div className="mt-8 space-y-4 pt-8 border-t border-[#E5E2DC]">
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E2DC] hover:border-[#111111] transition-colors"
            >
              <MessageCircle className="w-5 h-5 text-[#111111] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-[#111111]">WhatsApp Fragrance Concierge</p>
                <p className="text-xs text-[#525252] mt-0.5">
                  Direct ordering, decant advice & combo enquiries
                </p>
              </div>
            </a>

            {settings.contact_email && (
              <a
                href={`mailto:${settings.contact_email}`}
                className="flex items-start gap-4 p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E2DC] hover:border-[#111111] transition-colors"
              >
                <Mail className="w-5 h-5 text-[#111111] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#111111]">Email</p>
                  <p className="text-xs text-[#525252] mt-0.5">{settings.contact_email}</p>
                </div>
              </a>
            )}

            {settings.store_location && (
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E2DC]">
                <MapPin className="w-5 h-5 text-[#111111] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#111111]">Studio</p>
                  <p className="text-xs text-[#525252] mt-0.5">{settings.store_location}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: WhatsApp Concierge Consultation Form */}
        <div className="lg:col-span-7">
          <div className="bg-[#FFFFFF] border border-[#E5E2DC] rounded-2xl p-6 sm:p-10 space-y-6">
            <div>
              <h2 className="font-serif font-semibold text-2xl sm:text-3xl text-[#111111]">
                Send a WhatsApp Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#525252]">
                Share what you are looking for and continue seamlessly in WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-4 py-3 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-2">
                  Category Preference
                </label>
                <select
                  value={categoryPref}
                  onChange={(e) => setCategoryPref(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Unisex">Unisex</option>
                  <option value="Combo Packs">Combo Packs</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-2">
                Preferred Format
              </label>
              <div className="flex flex-wrap gap-2">
                {['Perfume Decants', 'Full Bottles', 'Combo Packs', 'Not Sure Yet'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFormatPref(opt)}
                    className={`px-4 py-2 text-xs font-medium rounded-full border transition-colors ${
                      formatPref === opt
                        ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                        : 'bg-[#FAF9F6] text-[#111111]/80 border-[#E5E2DC] hover:border-[#111111]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#525252] mb-2">
                Notes, Occasion, or Product Question
              </label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Looking for a warm vanilla & amber evening scent in 10ml decant, or gift recommendations..."
                className="w-full px-4 py-3 rounded-lg bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            <a
              href={conciergeWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Continue in WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
