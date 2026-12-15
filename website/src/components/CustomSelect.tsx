import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from './Icons';

export interface SelectOptionItem {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id: string;
  variant: 'theme' | 'field' | 'console';
  labelledby: string;
  leading: IconName;
  options: SelectOptionItem[];
  value: string;
  onChange: (nextValue: string) => void;
  optionIcons?: Record<string, IconName>;
  ariaLabel?: string;
}

export function CustomSelect({
  id,
  variant,
  labelledby,
  leading,
  options,
  value,
  onChange,
  optionIcons,
  ariaLabel,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [showAbove, setShowAbove] = useState(false);
  const [availableHeight, setAvailableHeight] = useState(280);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((opt) => opt.value === value)),
  );
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const restoreFocusRef = useRef(false);
  const typeaheadRef = useRef('');
  const typeaheadTimerRef = useRef<number | undefined>(undefined);

  const selectedIndex = Math.max(0, options.findIndex((opt) => opt.value === value));
  const selectedOption = options[selectedIndex] || options[0];
  const leadingIcon = optionIcons?.[value] || leading;

  const positionPopover = () => {
    const trigger = triggerRef.current;
    const listbox = listboxRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 16;
    const above = rect.top - 16;
    const desired = Math.min(280, (listbox?.scrollHeight || 220) + 8);
    const shouldShowAbove = below < Math.min(desired, 200) && above > below;
    const avail = Math.max(96, Math.min(280, shouldShowAbove ? above : below));
    setShowAbove(shouldShowAbove);
    setAvailableHeight(avail);
  };

  useLayoutEffect(() => {
    if (open) {
      positionPopover();
      listboxRef.current?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (open && wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        restoreFocusRef.current = false;
        setOpen(false);
      }
    };
    const onResize = () => {
      if (open) positionPopover();
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const moveActive = (nextIdx: number) => {
    if (!options.length) return;
    const wrapped = (nextIdx + options.length) % options.length;
    setActiveIndex(wrapped);
    optionRefs.current[wrapped]?.scrollIntoView({ block: 'nearest' });
  };

  const openMenu = (targetIndex = selectedIndex) => {
    setActiveIndex(Math.max(0, targetIndex));
    setOpen(true);
  };

  const closeMenu = (restoreFocus: boolean) => {
    restoreFocusRef.current = restoreFocus;
    setOpen(false);
  };

  const commitSelection = (idx: number) => {
    const opt = options[idx];
    if (opt && opt.value !== value) {
      onChange(opt.value);
    }
    closeMenu(true);
  };

  return (
    <>
      <select
        id={id}
        value={value}
        aria-label={ariaLabel}
        aria-labelledby={!ariaLabel ? labelledby : undefined}
        onChange={(event) => onChange(event.target.value)}
        hidden
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <div
        ref={wrapperRef}
        className={`custom-select custom-select--${variant}${showAbove ? ' custom-select--above' : ''}`}
        data-custom-select-for={id}
        data-open={open ? 'true' : undefined}
        data-value={value}
      >
        <button
          ref={triggerRef}
          type="button"
          className="select-trigger"
          id={`${id}-trigger`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-labelledby={`${labelledby} ${id}-value`}
          onClick={() => (open ? closeMenu(true) : openMenu(selectedIndex))}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              openMenu(selectedIndex);
            } else if (event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              openMenu(event.key === 'Home' ? 0 : options.length - 1);
            }
          }}
        >
          <Icon name={leadingIcon} className="select-leading" />
          <span className="select-value" id={`${id}-value`}>
            {selectedOption?.label || ''}
          </span>
          <Icon name="chevron" className="select-chevron" />
        </button>

        <div
          className="select-popover"
          hidden={!open}
          style={{ '--select-available': `${availableHeight}px` } as React.CSSProperties}
        >
          <ul
            ref={listboxRef}
            className="select-options"
            id={`${id}-listbox`}
            role="listbox"
            aria-labelledby={labelledby}
            tabIndex={-1}
            aria-activedescendant={open && options[activeIndex] ? `${id}-option-${activeIndex}` : undefined}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                moveActive(activeIndex + (event.key === 'ArrowDown' ? 1 : -1));
              } else if (event.key === 'Home' || event.key === 'End') {
                event.preventDefault();
                moveActive(event.key === 'Home' ? 0 : options.length - 1);
              } else if (event.key === 'Enter' || (event.key === ' ' && !typeaheadRef.current)) {
                event.preventDefault();
                commitSelection(activeIndex);
              } else if (event.key === 'Escape') {
                event.preventDefault();
                closeMenu(true);
              } else if (event.key === 'Tab') {
                closeMenu(true);
              } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                window.clearTimeout(typeaheadTimerRef.current);
                typeaheadRef.current += event.key.toLowerCase();
                typeaheadTimerRef.current = window.setTimeout(() => {
                  typeaheadRef.current = '';
                }, 500);
                const ahead = options.findIndex(
                  (opt, idx) => idx > activeIndex && opt.label.toLowerCase().startsWith(typeaheadRef.current),
                );
                const fallback = options.findIndex((opt) =>
                  opt.label.toLowerCase().startsWith(typeaheadRef.current),
                );
                if (ahead !== -1 || fallback !== -1) {
                  moveActive(ahead !== -1 ? ahead : fallback);
                }
              }
            }}
          >
            {options.map((opt, idx) => {
              const optIcon = optionIcons?.[opt.value];
              const isSelected = idx === selectedIndex;
              const isActive = open && idx === activeIndex;
              return (
                <li
                  key={opt.value}
                  ref={(node) => {
                    optionRefs.current[idx] = node;
                  }}
                  className="select-option"
                  id={`${id}-option-${idx}`}
                  data-value={opt.value}
                  data-active={isActive ? 'true' : 'false'}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => commitSelection(idx)}
                  onPointerEnter={() => moveActive(idx)}
                >
                  {optIcon && <Icon name={optIcon} className="option-leading" />}
                  <span className="option-label">{opt.label}</span>
                  <span className="option-check">
                    <Icon name="check" />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
