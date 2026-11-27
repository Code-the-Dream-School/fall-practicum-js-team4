import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { PATHS } from '../../../app/paths';
import { Icon } from '../../../components/Icon';
import './CreateReportMenu.css';

const ITEMS = [
  { label: 'Lost pet', to: PATHS.reportLost, icon: 'add_alert', tone: 'lost' },
  { label: 'Found pet', to: PATHS.reportFound, icon: 'radar', tone: 'found' },
] as const;

interface CreateReportMenuProps {
  // navbar: text button, menu opens below.
  // fab: round "+" button above the mobile bottom nav, menu opens above.
  variant?: 'navbar' | 'fab';
}

// "File New Report" button that opens a Lost pet / Found pet menu.
// Keyboard: Enter/Space/ArrowDown open, ArrowUp/ArrowDown/Home/End move,
// Escape closes and returns focus to the button, Tab closes.
export function CreateReportMenu({
  variant = 'navbar',
}: CreateReportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Move focus to the first item when the menu opens
  useEffect(() => {
    if (isOpen) itemRefs.current[0]?.focus();
  }, [isOpen]);

  // Close the menu on a click or tap outside of it
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  const closeAndFocusTrigger = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
    }
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const items = itemRefs.current.filter(
      (item): item is HTMLAnchorElement => item !== null,
    );
    const current = items.indexOf(document.activeElement as HTMLAnchorElement);
    const focusItem = (index: number) => {
      event.preventDefault();
      items[(index + items.length) % items.length]?.focus();
    };

    switch (event.key) {
      case 'ArrowDown':
        focusItem(current + 1);
        break;
      case 'ArrowUp':
        focusItem(current - 1);
        break;
      case 'Home':
        focusItem(0);
        break;
      case 'End':
        focusItem(items.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        closeAndFocusTrigger();
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  return (
    <div
      ref={rootRef}
      className={`create-report-menu create-report-menu--${variant}`}
    >
      <button
        ref={triggerRef}
        type="button"
        className="create-report-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        aria-label={variant === 'fab' ? 'File new report' : undefined}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleTriggerKeyDown}
      >
        <Icon name="add" />
        {variant === 'navbar' && 'File New Report'}
      </button>

      {isOpen && (
        <ul
          id={menuId}
          role="menu"
          aria-label="Report type"
          className="create-report-menu__list"
          onKeyDown={handleMenuKeyDown}
        >
          {ITEMS.map((item, index) => (
            <li key={item.to} role="none">
              <Link
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                to={item.to}
                role="menuitem"
                tabIndex={-1}
                className={`create-report-menu__item create-report-menu__item--${item.tone}`}
                onClick={() => setIsOpen(false)}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
