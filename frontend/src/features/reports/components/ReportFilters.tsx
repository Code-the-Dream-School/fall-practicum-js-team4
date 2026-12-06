import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { Icon } from '../../../components/Icon';
import type { ReportFilters as Filters } from '../../../types/reports';
import {
  GENDER_OPTIONS,
  PET_TYPE_OPTIONS,
  SEARCH_MAX_LENGTH,
  SIZE_OPTIONS,
  SORT_OPTIONS,
  REPORT_TYPE_OPTIONS,
  REPORT_STATUS_OPTIONS,
  activeFilterChips,
} from '../filters';
import './ReportFilters.css';
import { useMediaQuery } from '../../../hooks/useMediaQuery';

// Wait this long after the last keystroke before searching
export const SEARCH_DELAY_MS = 300;

interface ReportFiltersProps {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
  onClear: () => void;
  // e.g. "lost pets", for labels read by screen readers
  noun: string;
  hideSizeAndGender?: boolean;
  showReportType?: boolean;
  showStatus?: boolean;
}

interface FilterSelectProps<T extends string> {
  label: string;
  allLabel?: string;
  value: T | undefined;
  options: { value: T; label: string }[];
  onChange: (value: T | undefined) => void;
}

function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const items: { value: T | undefined; label: string }[] = [
    ...(allLabel ? [{ value: undefined, label: allLabel }] : []),
    ...options,
  ];
  const selectedIndex = items.findIndex((item) => item.value === value);
  const selectedLabel = items[selectedIndex]?.label ?? label;

  // Closing the list when clicking outside
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  // Focus on the selected option upon opening
  useEffect(() => {
    if (!isOpen) return;

    const index = selectedIndex >= 0 ? selectedIndex : 0;
    optionRefs.current[index]?.focus();
  }, [isOpen, selectedIndex]);

  // Selecting an option and closing with focus restoration
  const closeAndFocusTrigger = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const selectOption = (index: number) => {
    const item = items[index];
    if (!item) return;

    onChange(item.value);
    closeAndFocusTrigger();
  };

  // Handle keyboard navigation and selection in the dropdown
  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const current = optionRefs.current.findIndex(
      (option) => option === document.activeElement,
    );

    const focusOption = (index: number) => {
      event.preventDefault();
      optionRefs.current[index]?.focus();
    };

    switch (event.key) {
      case 'ArrowDown':
        focusOption((current + 1) % items.length);
        break;
      case 'ArrowUp':
        focusOption((current - 1 + items.length) % items.length);
        break;
      case 'Home':
        focusOption(0);
        break;
      case 'End':
        focusOption(items.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        selectOption(current);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        closeAndFocusTrigger();
        break;
    }
  };

  return (
    <div
      ref={rootRef}
      className="report-filters__select"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="report-filters__trigger"
        aria-label={`${label}: ${selectedLabel}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
      >
        <span>{selectedLabel}</span>
        <Icon name="expand_more" />
      </button>
      {isOpen && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className="report-filters__options"
          onKeyDown={handleListKeyDown}
        >
          {items.map((item, index) => (
            <li
              key={item.value ?? 'all'}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              role="option"
              aria-selected={item.value === value}
              tabIndex={-1}
              className="report-filters__option"
              onClick={() => selectOption(index)}
            >
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ReportFilters({
  filters,
  onChange,
  onClear,
  noun,
  hideSizeAndGender = false,
  showReportType = false,
  showStatus = false,
}: ReportFiltersProps) {
  const applied = filters.search ?? '';
  const [text, setText] = useState(applied);
  const [lastApplied, setLastApplied] = useState(applied);

  // The search was changed from outside (chip removed, "Clear all", Back):
  // show it in the box. When the change is just our own debounced search,
  // keep what was typed: "new " must not lose its space mid-word
  if (applied !== lastApplied) {
    setLastApplied(applied);
    if (applied !== text.trim()) setText(applied);
  }

  // Search once the user pauses typing
  useEffect(() => {
    const search = text.trim();
    if (search === applied) return;
    const id = setTimeout(
      () => onChange({ search: search || undefined }),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(id);
  }, [text, applied, onChange]);

  // Enter searches right away
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onChange({ search: text.trim() || undefined });
  };

  const chips = activeFilterChips(filters);

  const isMobile = useMediaQuery('(max-width: 640px)');

  return (
    <div className="report-filters">
      <div className="report-filters__panel">
        <form
          role="search"
          className="report-filters__search"
          onSubmit={submit}
        >
          <label htmlFor="report-search" className="visually-hidden">
            Search {noun}
          </label>
          <Icon name="search" />
          <input
            id="report-search"
            name="search"
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={SEARCH_MAX_LENGTH}
            placeholder={
              isMobile
                ? 'Search pets...'
                : 'Search by type, name, breed, color or city...'
            }
            autoComplete="off"
          />
        </form>

        <div className="report-filters__menus">
          <FilterSelect
            label="Pet type"
            allLabel="All pet types"
            value={filters.petType}
            options={PET_TYPE_OPTIONS}
            onChange={(petType) => onChange({ petType })}
          />
          {showReportType && (
            <FilterSelect
              label="Report type"
              allLabel="All reports"
              value={filters.type}
              options={REPORT_TYPE_OPTIONS}
              onChange={(type) => onChange({ type })}
            />
          )}

          {showStatus && (
            <FilterSelect
              label="Report status"
              allLabel="All statuses"
              value={filters.status}
              options={REPORT_STATUS_OPTIONS}
              onChange={(status) => onChange({ status })}
            />
          )}

          {!hideSizeAndGender && (
            <>
              <FilterSelect
                label="Size"
                allLabel="All sizes"
                value={filters.size}
                options={SIZE_OPTIONS}
                onChange={(size) => onChange({ size })}
              />
              <FilterSelect
                label="Gender"
                allLabel="All genders"
                value={filters.gender}
                options={GENDER_OPTIONS}
                onChange={(gender) => onChange({ gender })}
              />
            </>
          )}
          <FilterSelect
            label="Sort by"
            value={filters.sort ?? 'newest'}
            options={SORT_OPTIONS}
            onChange={(sort) => onChange({ sort })}
          />
        </div>
      </div>

      {chips.length > 0 && (
        <div className="report-filters__active">
          <span className="report-filters__active-label">Active filters:</span>
          <ul className="report-filters__chips">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  className="report-filters__chip"
                  onClick={() => onChange({ [chip.key]: undefined })}
                  aria-label={`Remove filter: ${chip.label}`}
                >
                  {chip.label}
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="report-filters__clear"
            onClick={onClear}
          >
            <Icon name="filter_alt_off" />
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
