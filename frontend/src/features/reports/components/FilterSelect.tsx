import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Icon } from '../../../components/Icon';
import './ReportFilters.css';

interface FilterSelectProps<T extends string> {
  label: string;
  allLabel?: string;
  value: T | undefined;
  options: { value: T; label: string }[];
  onChange: (value: T | undefined) => void;
  id?: string;
  name?: string;
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  onBlur?: () => void;
  inputRef?: (element: HTMLButtonElement | null) => void;
}

export function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
  id,
  name,
  placeholder,
  required,
  invalid,
  describedBy,
  onBlur,
  inputRef,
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
  const selectedLabel = items[selectedIndex]?.label ?? placeholder ?? label;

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
          onBlur?.();
        }
      }}
    >
      <button
        ref={(element) => {
          triggerRef.current = element;
          inputRef?.(element);
        }}
        id={id}
        name={name}
        aria-required={required || undefined}
        aria-invalid={invalid}
        aria-describedby={describedBy}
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
