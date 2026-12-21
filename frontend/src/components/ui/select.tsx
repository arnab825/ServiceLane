'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ParsedOption {
  value: string;
  label: string;
  disabled: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  leadingIcon?: React.ReactNode;
  optionIcons?: Record<string, React.ReactNode>;
  tone?: 'auto' | 'dark';
}

function parseOptions(children: React.ReactNode): ParsedOption[] {
  const result: ParsedOption[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === 'option') {
      const props = child.props as React.OptionHTMLAttributes<HTMLOptionElement>;
      const label =
        typeof props.children === 'string'
          ? props.children
          : typeof props.children === 'number'
            ? String(props.children)
            : String(props.value ?? '');
      result.push({
        value: props.value !== undefined ? String(props.value) : label,
        label,
        disabled: Boolean(props.disabled),
      });
    }
  });
  return result;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      leadingIcon,
      optionIcons,
      children,
      value,
      defaultValue,
      onChange,
      disabled,
      id,
      name,
      tone = 'auto',
      ...rest
    },
    ref,
  ) => {
    const options = React.useMemo(() => parseOptions(children), [children]);
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState<string>(
      defaultValue !== undefined ? String(defaultValue) : (options[0]?.value ?? ''),
    );
    const [open, setOpen] = React.useState(false);
    const [activeIndex, setActiveIndex] = React.useState<number>(-1);

    const containerRef = React.useRef<HTMLDivElement>(null);
    const hiddenSelectRef = React.useRef<HTMLSelectElement | null>(null);

    const currentValue = isControlled ? String(value) : internalValue;
    const selectedOption =
      options.find((opt) => opt.value === currentValue) ?? options[0] ?? null;
    const activeLeadingIcon =
      (optionIcons && optionIcons[currentValue]) || leadingIcon;

    function assignRef(node: HTMLSelectElement | null) {
      hiddenSelectRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLSelectElement | null>).current = node;
      }
    }

    React.useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      }
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    function selectValue(nextValue: string) {
      if (!isControlled) {
        setInternalValue(nextValue);
      }

      // Sync the hidden native <select> so React Hook Form and DOM consumers stay accurate
      const el = hiddenSelectRef.current;
      if (el) {
        const setter = Object.getOwnPropertyDescriptor(
          HTMLSelectElement.prototype,
          'value',
        )?.set;
        setter?.call(el, nextValue);
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (onChange) {
        onChange({
          target: { value: nextValue, name: name ?? '' },
          currentTarget: { value: nextValue, name: name ?? '' },
        } as React.ChangeEvent<HTMLSelectElement>);
      }

      setOpen(false);
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
      if (disabled) return;
      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(
            Math.max(
              0,
              options.findIndex((o) => o.value === currentValue),
            ),
          );
          return;
        }
        setActiveIndex((prev) => Math.min(options.length - 1, prev + 1));
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(
            Math.max(
              0,
              options.findIndex((o) => o.value === currentValue),
            ),
          );
          return;
        }
        setActiveIndex((prev) => Math.max(0, prev - 1));
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActiveIndex(
            Math.max(
              0,
              options.findIndex((o) => o.value === currentValue),
            ),
          );
          return;
        }
        const opt = options[activeIndex];
        if (opt && !opt.disabled) {
          selectValue(opt.value);
        }
      }
    }

    const isDarkTone = tone === 'dark';

    return (
      <div ref={containerRef} className="relative w-full min-w-0">
        {/* Hidden native select preserves form registration & accessibility */}
        <select
          ref={assignRef}
          id={id ? `${id}-native` : undefined}
          name={name}
          value={currentValue}
          onChange={(e) => {
            if (!isControlled) setInternalValue(e.target.value);
            onChange?.(e);
          }}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          {...rest}
        >
          {children}
        </select>

        {/* Styled Trigger Button */}
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            if (disabled) return;
            setOpen((prev) => {
              const next = !prev;
              if (next) {
                setActiveIndex(
                  Math.max(
                    0,
                    options.findIndex((o) => o.value === currentValue),
                  ),
                );
              }
              return next;
            });
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            'flex h-10 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
            isDarkTone
              ? 'border-white/15 bg-white/5 text-white hover:bg-white/10'
              : 'border-border-strong bg-surface text-foreground hover:border-foreground-muted',
            open && !isDarkTone && 'border-accent ring-2 ring-accent/20',
            activeLeadingIcon && 'pl-9',
            className,
          )}
        >
          {activeLeadingIcon && (
            <span
              className="pointer-events-none absolute left-3 flex items-center text-accent"
              aria-hidden="true"
            >
              {activeLeadingIcon}
            </span>
          )}
          <span className="truncate">{selectedOption?.label ?? 'Select...'}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-4 w-4 shrink-0 transition-transform duration-200',
              isDarkTone ? 'text-slate-300' : 'text-foreground-muted',
              open && 'rotate-180 text-accent',
            )}
          />
        </button>

        {/* Custom Animated Dropdown Menu */}
        <AnimatePresence>
          {open && (
            <motion.ul
              role="listbox"
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 top-[calc(100%+6px)] z-50 max-h-72 w-max min-w-full max-w-[300px] overflow-y-auto rounded-xl border border-border bg-surface-elevated p-1.5 shadow-[var(--shadow-float)]"
            >
              {options.map((opt, idx) => {
                const isSelected = opt.value === currentValue;
                const isActive = idx === activeIndex;
                return (
                  <li key={`${opt.value}-${idx}`} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      disabled={opt.disabled}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectValue(opt.value)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-45',
                        isSelected
                          ? 'bg-accent-subtle font-medium text-accent'
                          : isActive
                            ? 'bg-surface-muted text-foreground'
                            : 'text-foreground-secondary hover:bg-surface-muted hover:text-foreground',
                      )}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        {optionIcons && optionIcons[opt.value] && (
                          <span
                            className={cn(
                              'flex shrink-0 items-center',
                              isSelected ? 'text-accent' : 'text-foreground-muted',
                            )}
                            aria-hidden="true"
                          >
                            {optionIcons[opt.value]}
                          </span>
                        )}
                        <span className="truncate">{opt.label}</span>
                      </span>
                      {isSelected && <Check className="h-4 w-4 shrink-0 text-accent" />}
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    );
  },
);
Select.displayName = 'Select';
