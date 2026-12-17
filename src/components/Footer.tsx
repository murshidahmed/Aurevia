import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export function Footer() {
  const { settings } = useStore();
  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsapp_number,
    'Hello AUREVIA Concierge, I would like assistance choosing a fragrance.'
  );

  const hasSocialLinks = Boolean(settings.instagram_url?.trim() || settings.facebook_url?.trim());

  return (
    <footer className="bg-[#111111] text-[#FFFFFF] border-t border-[#262626]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#FFFFFF]/15">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-serif font-semibold text-2xl tracking-[0.16em] text-[#FFFFFF] inline-block"
            >
              AUREVIA
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#D4D4D4] max-w-sm">
              Discover exceptional fragrances, thoughtfully curated across travel-friendly decants,
              original full bottles, and discovery combo sets.
            </p>
            <div className="mt-6">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#FFFFFF] text-[#111111] text-xs font-medium tracking-wide hover:bg-[#E5E5E5] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Fragrance Concierge</span>
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-2">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#A3A3A3] font-sans font-medium mb-4">
              Boutique
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E5E5E5]">
              <li>
                <Link to="/" className="hover:text-[#FFFFFF] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#FFFFFF] transition-colors">
                  Shop All
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#FFFFFF] transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#FFFFFF] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#FFFFFF] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories Column */}
          <div className="md:col-span-2">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#A3A3A3] font-sans font-medium mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E5E5E5]">
              <li>
                <Link to="/shop?category=Men" className="hover:text-[#FFFFFF] transition-colors">
                  Men
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Women" className="hover:text-[#FFFFFF] transition-colors">
                  Women
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Unisex" className="hover:text-[#FFFFFF] transition-colors">
                  Unisex
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Combo%20Packs"
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  Combo Packs
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#A3A3A3] font-sans font-medium mb-4">
              Concierge & Enquiries
            </h3>
            <div className="space-y-2.5 text-sm text-[#E5E5E5]">
              {settings.contact_email && (
                <p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="hover:text-[#FFFFFF] transition-colors"
                  >
                    {settings.contact_email}
                  </a>
                </p>
              )}
              {settings.store_location && (
                <p className="text-[#A3A3A3]">{settings.store_location}</p>
              )}
              <p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#FFFFFF]/40 underline-offset-4 hover:text-[#FFFFFF]"
                >
                  Enquire via WhatsApp
                </a>
              </p>

              {hasSocialLinks && (
                <div className="pt-2 flex items-center gap-4 text-xs uppercase tracking-wider text-[#A3A3A3]">
                  {settings.instagram_url?.trim() && (
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#FFFFFF] transition-colors"
                    >
                      Instagram
                    </a>
                  )}
                  {settings.facebook_url?.trim() && (
                    <a
                      href={settings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#FFFFFF] transition-colors"
                    >
                      Facebook
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A3A3A3]">
          <p>© {new Date().getFullYear()} AUREVIA. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/shop?format=decant" className="hover:text-[#FFFFFF] transition-colors">
              Decants
            </Link>
            <Link to="/shop?format=full_bottle" className="hover:text-[#FFFFFF] transition-colors">
              Full Bottles
            </Link>
            <Link to="/admin" className="hover:text-[#FFFFFF] transition-colors">
              Owner Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
