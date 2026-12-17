import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Collections', to: '/collections' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { settings, cartCount, setCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchValue.trim();
    setSearchOpen(false);
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop');
  };

  const showAnnouncement =
    settings.announcement_enabled &&
    Boolean(settings.announcement_text?.trim()) &&
    !announcementDismissed;

  return (
    <>
      {showAnnouncement && (
        <div className="bg-[#111111] text-[#FFFFFF] text-xs px-4 py-2 border-b border-[#262626]">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <span className="w-6 shrink-0" aria-hidden="true" />
            <p className="text-center tracking-wide truncate font-normal">
              {settings.announcement_text}
            </p>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
              className="w-6 h-6 flex items-center justify-center text-[#A3A3A3] hover:text-[#FFFFFF] transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-serif font-semibold text-xl tracking-[0.14em] text-[#111111] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            AUREVIA
          </Link>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#111111]/75"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111111] ${
                    isActive
                      ? 'text-[#111111] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#111111]'
                      : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Functional Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search fragrances"
              aria-expanded={searchOpen}
              className="w-10 h-10 flex items-center justify-center text-[#111111] hover:bg-[#F2F0EB] transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="relative w-10 h-10 flex items-center justify-center text-[#111111] hover:bg-[#F2F0EB] transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#111111] text-[#FFFFFF] text-[10px] font-medium tabular-nums leading-none">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              to="/admin"
              aria-label="Admin dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium tracking-wide text-[#111111] border border-[#E5E2DC] hover:border-[#111111] hover:bg-[#FFFFFF] rounded-full transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-11 h-11 flex items-center justify-center text-[#111111] rounded-full hover:bg-[#F2F0EB] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Inline Quick Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="border-t border-[#E5E2DC] bg-[#FFFFFF]"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3"
              >
                <Search className="w-4 h-4 text-[#525252] shrink-0" />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search by perfume name or brand (e.g., Oud Velours, Maison Ambre)..."
                  autoFocus
                  className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[#737373] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-[#111111] text-[#FFFFFF] rounded-full hover:bg-[#2B2B2B] transition-colors whitespace-nowrap shrink-0"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-[#111111]/40 backdrop-blur-[2px] md:hidden"
            />
            <motion.aside
              initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile navigation"
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-xs bg-[#FFFFFF] border-l border-[#E5E2DC] flex flex-col md:hidden"
            >
              <div className="flex items-center justify-between px-6 h-16 border-b border-[#E5E2DC]">
                <span className="font-serif font-semibold text-lg tracking-[0.14em] text-[#111111]">
                  AUREVIA
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 flex items-center justify-center text-[#111111] rounded-full hover:bg-[#F2F0EB]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `py-3.5 px-2 text-base font-display font-medium border-b border-[#E5E2DC] transition-colors ${
                        isActive ? 'text-[#111111] font-semibold' : 'text-[#525252] hover:text-[#111111]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}

                <div className="mt-6 pt-2">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#737373] mb-3">
                    Browse Formats
                  </p>
                  <div className="flex flex-col gap-1">
                    <Link
                      to="/shop?format=decant"
                      className="py-2.5 text-sm text-[#111111]/85 hover:text-[#111111]"
                    >
                      Perfume Decants (5ml – 10ml)
                    </Link>
                    <Link
                      to="/shop?format=full_bottle"
                      className="py-2.5 text-sm text-[#111111]/85 hover:text-[#111111]"
                    >
                      Original Full Bottles
                    </Link>
                    <Link
                      to="/shop?format=combo"
                      className="py-2.5 text-sm text-[#111111]/85 hover:text-[#111111]"
                    >
                      Curated Combo Packs
                    </Link>
                  </div>
                </div>
              </nav>

              <div className="p-6 border-t border-[#E5E2DC] bg-[#FAF9F6]">
                <Link
                  to="/admin"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-[#FFFFFF] bg-[#111111] rounded-full hover:bg-[#2B2B2B] transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
