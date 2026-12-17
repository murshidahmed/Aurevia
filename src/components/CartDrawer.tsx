import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  buildCartWhatsAppUrl,
  formatCurrency,
  formatProductTypeLabel,
} from '../utils/whatsapp';
import { ResilientImage } from './ResilientImage';

export function CartDrawer() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    settings,
  } = useStore();

  const shouldReduceMotion = useReducedMotion();
  const [customerNote, setCustomerNote] = useState('');

  useEffect(() => {
    if (!cartOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [cartOpen, setCartOpen]);

  const whatsappOrderUrl = buildCartWhatsAppUrl(
    settings.whatsapp_number,
    cartItems,
    customerNote
  );

  return (
    <AnimatePresence>
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#FFFFFF] border-l border-[#E5E2DC] flex flex-col h-full"
          >
            {/* Header */}
            <div className="px-6 h-16 border-b border-[#E5E2DC] flex items-center justify-between bg-[#FAF9F6] shrink-0">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#111111]" />
                <h2 id="cart-drawer-title" className="font-display font-semibold text-lg text-[#111111]">
                  Your Bag
                </h2>
                <span className="text-xs text-[#525252] tabular-nums">
                  ({cartCount} {cartCount === 1 ? 'item' : 'items'})
                </span>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="w-10 h-10 flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F2F0EB] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            {cartItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-14 h-14 rounded-full bg-[#FAF9F6] border border-[#E5E2DC] flex items-center justify-center mb-4">
                  <ShoppingBag className="w-6 h-6 text-[#111111]" />
                </div>
                <h3 className="font-display font-semibold text-xl text-[#111111]">Your bag is empty</h3>
                <p className="mt-2 text-sm text-[#525252] max-w-xs">
                  Add perfume decants, full bottles, or curated combo packs to build your WhatsApp
                  order list.
                </p>
                <Link
                  to="/shop"
                  onClick={() => setCartOpen(false)}
                  className="mt-6 px-6 py-3 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B] transition-colors"
                >
                  Browse Fragrances
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#E5E2DC]">
                  {cartItems.map((item) => (
                    <div key={item.cartKey} className="py-4 first:pt-0 flex gap-4">
                      <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F2F0EB] border border-[#E5E2DC] shrink-0">
                        <ResilientImage
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] uppercase tracking-[0.12em] text-[#525252] truncate">
                                {item.brand} · {formatProductTypeLabel(item.product_type)}
                              </p>
                              <h3 className="font-display font-semibold text-sm text-[#111111] leading-snug truncate">
                                {item.name}
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartKey)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1 text-[#737373] hover:text-[#111111] transition-colors shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {item.selectedSize && (
                            <p className="mt-0.5 text-xs text-[#525252]">
                              Size: {item.selectedSize}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center border border-[#E5E2DC] rounded-full bg-[#FAF9F6]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#111111] hover:bg-[#F2F0EB] rounded-l-full transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium text-[#111111] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#111111] hover:bg-[#F2F0EB] rounded-r-full transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#111111] tabular-nums">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Summary & WhatsApp Redirect Footer */}
                <div className="p-6 border-t border-[#E5E2DC] bg-[#FAF9F6] space-y-4 shrink-0">
                  <div>
                    <label
                      htmlFor="cart-customer-note"
                      className="block text-[11px] uppercase tracking-[0.14em] text-[#525252] mb-1.5"
                    >
                      Delivery City or Gift Note (Optional)
                    </label>
                    <input
                      id="cart-customer-note"
                      type="text"
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="e.g., Colombo 03 / Gift wrap please"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#E5E2DC] text-xs text-[#111111] placeholder:text-[#737373] focus:outline-none focus:border-[#111111]"
                    />
                  </div>

                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#525252]">
                      Order Subtotal
                    </span>
                    <span className="font-display font-semibold text-xl text-[#111111] tabular-nums">
                      {formatCurrency(cartSubtotal)}
                    </span>
                  </div>

                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#111111] text-[#FFFFFF] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2B2B2B] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Order Summary via WhatsApp</span>
                  </a>

                  <div className="flex items-center justify-between text-xs text-[#525252]">
                    <span>Sends itemized order list to concierge</span>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="underline underline-offset-4 hover:text-[#111111]"
                    >
                      Clear Bag
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
