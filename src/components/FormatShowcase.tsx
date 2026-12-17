import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { ProductFormat } from '../types';
import { ProductCard } from './ProductCard';

type FormatTab = 'all' | ProductFormat;

const FORMAT_TABS: { id: FormatTab; label: string }[] = [
  { id: 'all', label: 'All Formats' },
  { id: 'decant', label: 'Perfume Decants' },
  { id: 'full_bottle', label: 'Full Bottles' },
  { id: 'combo', label: 'Combo Packs' },
];

export function FormatShowcase() {
  const { products, settings, loading } = useStore();
  const [activeTab, setActiveTab] = useState<FormatTab>('all');

  const decants = products.filter((p) => p.product_type === 'decant');
  const fullBottles = products.filter((p) => p.product_type === 'full_bottle');
  const combos = products.filter((p) => p.product_type === 'combo');

  return (
    <section className="py-12 sm:py-16 bg-[#FFFFFF] border-y border-[#E5E2DC]">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Section Header & Format Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#E5E2DC]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#525252] font-medium">
              Three Ways to Collect
            </p>
            <h2 className="mt-1.5 font-serif font-semibold text-2xl sm:text-3xl text-[#111111]">
              Curated Fragrance Formats
            </h2>
            {settings.promotional_message && (
              <p className="mt-1.5 text-sm text-[#525252] max-w-xl">
                {settings.promotional_message}
              </p>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter by fragrance format"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            {FORMAT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                      : 'bg-[#FAF9F6] text-[#111111]/75 border-[#E5E2DC] hover:border-[#111111] hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="py-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {[0, 1, 2, 3].map((skeleton) => (
              <div
                key={skeleton}
                className="h-72 rounded-xl bg-[#F2F0EB] animate-pulse border border-[#E5E2DC]"
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 space-y-14">
            {/* A. PERFUME DECANTS */}
            {(activeTab === 'all' || activeTab === 'decant') && decants.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#525252]">
                      Format 01 · Travel Atomizers
                    </p>
                    <h3 className="mt-1 font-serif font-semibold text-xl sm:text-2xl text-[#111111]">
                      Perfume Decants
                    </h3>
                  </div>
                  <Link
                    to="/shop?format=decant"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-medium text-[#111111] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <span>All Decants</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {(activeTab === 'all' ? decants.slice(0, 4) : decants).map((item, idx) => (
                    <ProductCard key={item.id} product={item} index={idx} />
                  ))}
                </div>
              </div>
            )}

            {/* B. FULL BOTTLES */}
            {(activeTab === 'all' || activeTab === 'full_bottle') && fullBottles.length > 0 && (
              <div className={activeTab === 'all' ? 'pt-6 border-t border-[#E5E2DC]' : ''}>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#525252]">
                      Format 02 · Original Presentations
                    </p>
                    <h3 className="mt-1 font-serif font-semibold text-xl sm:text-2xl text-[#111111]">
                      Full Bottles
                    </h3>
                  </div>
                  <Link
                    to="/shop?format=full_bottle"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-medium text-[#111111] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <span>All Full Bottles</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {(activeTab === 'all' ? fullBottles.slice(0, 4) : fullBottles).map(
                    (item, idx) => (
                      <ProductCard key={item.id} product={item} index={idx} />
                    )
                  )}
                </div>
              </div>
            )}

            {/* C. COMBO PACKS */}
            {(activeTab === 'all' || activeTab === 'combo') && combos.length > 0 && (
              <div className={activeTab === 'all' ? 'pt-6 border-t border-[#E5E2DC]' : ''}>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[#525252]">
                      Format 03 · Value Sets & Gifting
                    </p>
                    <h3 className="mt-1 font-serif font-semibold text-xl sm:text-2xl text-[#111111]">
                      Combo Packs
                    </h3>
                  </div>
                  <Link
                    to="/shop?format=combo"
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-medium text-[#111111] hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
                  >
                    <span>All Combo Packs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {(activeTab === 'all' ? combos.slice(0, 4) : combos).map((item, idx) => (
                    <ProductCard key={item.id} product={item} index={idx} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
