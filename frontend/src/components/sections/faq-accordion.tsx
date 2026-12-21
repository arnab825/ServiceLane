'use client';

import * as React from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ENHANCED_FAQ_ITEMS,
  HELP_CATEGORIES,
  type HelpCategoryId,
} from '@/lib/help-data';
import { EmptyState } from '@/components/shared/async-states';
import { cn } from '@/lib/utils';

type GroupFilter = 'All' | 'Vehicle Owners' | 'Workshops';

interface FaqAccordionProps {
  defaultGroup?: GroupFilter;
  showSearch?: boolean;
  showCategoryFilter?: boolean;
  selectedCategory?: HelpCategoryId | 'all';
  onCategoryChange?: (category: HelpCategoryId | 'all') => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  compactLimit?: number;
}

export function FaqAccordion({
  defaultGroup = 'All',
  showSearch = false,
  showCategoryFilter = false,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  compactLimit,
}: FaqAccordionProps) {
  const [group, setGroup] = React.useState<GroupFilter>(defaultGroup);
  const [internalCategory, setInternalCategory] = React.useState<HelpCategoryId | 'all'>('all');
  const [internalQuery, setInternalQuery] = React.useState('');
  const [openId, setOpenId] = React.useState<string>(() => ENHANCED_FAQ_ITEMS[0]?.id ?? '');

  const activeCategory = selectedCategory ?? internalCategory;
  const activeQuery = searchQuery ?? internalQuery;

  const setCategory = onCategoryChange ?? setInternalCategory;
  const setQuery = onSearchChange ?? setInternalQuery;

  const visibleItems = React.useMemo(() => {
    const q = activeQuery.trim().toLowerCase();
    const filtered = ENHANCED_FAQ_ITEMS.filter((item) => {
      const matchesGroup = group === 'All' || item.group === group;
      const matchesCategory = activeCategory === 'all' || item.categoryId === activeCategory;
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchesGroup && matchesCategory && matchesSearch;
    });
    return compactLimit ? filtered.slice(0, compactLimit) : filtered;
  }, [group, activeCategory, activeQuery, compactLimit]);

  function resetFilters() {
    setGroup('All');
    setCategory('all');
    setQuery('');
  }

  return (
    <div className="space-y-4">
      {showSearch && (
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={activeQuery}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions, answers, or topics (e.g. booking, estimate, RBAC)..."
            aria-label="Search frequently asked questions"
            className="h-11 w-full rounded-xl border border-border-strong bg-surface pl-10 pr-10 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          {activeQuery && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear FAQ search"
              className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-lg text-foreground-muted hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Audience Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter FAQs by audience">
          {(['All', 'Vehicle Owners', 'Workshops'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={group === tab}
              onClick={() => setGroup(tab)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                group === tab
                  ? 'border-accent bg-accent-subtle text-accent'
                  : 'border-border bg-surface text-foreground-secondary hover:border-border-strong hover:text-foreground',
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {(activeQuery || activeCategory !== 'all' || group !== 'All') && showCategoryFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-accent hover:underline"
          >
            Clear all filters ({visibleItems.length} result{visibleItems.length === 1 ? '' : 's'})
          </button>
        )}
      </div>

      {/* Topic Category Filter Chips */}
      {showCategoryFilter && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter FAQs by topic">
          <button
            type="button"
            aria-pressed={activeCategory === 'all'}
            onClick={() => setCategory('all')}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
              activeCategory === 'all'
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-background text-foreground-secondary hover:border-border-strong',
            )}
          >
            All Topics
          </button>
          {HELP_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCategory === cat.id}
              onClick={() => setCategory(cat.id)}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                activeCategory === cat.id
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border bg-background text-foreground-secondary hover:border-border-strong',
              )}
            >
              {cat.title}
            </button>
          ))}
        </div>
      )}

      {/* Results / Empty State */}
      {visibleItems.length === 0 ? (
        <EmptyState
          title="No matching questions found"
          description="Try a shorter keyword or clear your active topic and audience filters."
          actionLabel="Reset FAQ filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;
            return (
              <div key={item.id}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent md:px-6"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-foreground-muted">
                      {item.group} · {item.categoryLabel}
                    </span>
                    <p className="mt-0.5 font-display text-[15px] font-semibold text-foreground">
                      {item.question}
                    </p>
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-foreground-muted transition-transform duration-200',
                      isOpen && 'rotate-180 text-accent',
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-foreground-secondary md:px-6">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
