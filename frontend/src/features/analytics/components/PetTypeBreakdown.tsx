import { Icon } from '../../../components/Icon';
import type { PetType } from '../../../types/reports';
import type { StatusCounts } from '../../../types/analytics';

interface PetTypeBreakdownProps {
  byPetType: Record<PetType, StatusCounts>;
}

const PET_LABELS: Record<PetType, { label: string; icon?: string }> = {
  DOG: { label: 'Dogs', icon: 'pets' },
  CAT: { label: 'Cats' },
  BIRD: { label: 'Birds' },
  OTHER: { label: 'Other Animals', icon: 'category' },
};

function CatIcon() {
  return (
    <svg
      className="pet-type-svg-icon"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 4l3.5 2.5A7.4 7.4 0 0 1 12 5.7c1.3 0 2.5.3 3.5.8L19 4l.8 5.2A7 7 0 0 1 20 11c0 4.4-3.6 8-8 8s-8-3.6-8-8c0-.6.1-1.2.2-1.8L5 4zm4 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm6 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm-4.2 4.1c.4.4.8.6 1.2.6s.8-.2 1.2-.6l-.7-.7-.5.4-.5-.4-.7.7z" />
    </svg>
  );
}

function BirdIcon() {
  return (
    <svg
      className="pet-type-svg-icon"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 7h.01" />
      <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
      <path d="m20 7 2 .5-2 .5" />
      <path d="M10 18v3" />
      <path d="M14 17.75V21" />
      <path d="M7 18a6 6 0 0 0 3.84-10.61" />
    </svg>
  );
}

export function PetTypeBreakdown({ byPetType }: PetTypeBreakdownProps) {
  const petTypes = Object.keys(byPetType) as PetType[];

  return (
    <article className="analytics-panel" aria-labelledby="pet-breakdown-title">
      <header className="analytics-panel__header">
        <h3 id="pet-breakdown-title" className="analytics-panel__title">
          <Icon name="tune" />
          Breakdown by Pet Type
        </h3>
      </header>

      <div className="pet-type-grid">
        {petTypes.map((type) => {
          const stats = byPetType[type];
          const info = PET_LABELS[type] ?? { label: type, icon: 'pets' };
          const total =
            stats.activeLost + stats.activeFound + stats.reunited + stats.closed;

          return (
            <div key={type} className="pet-type-card" data-testid={`pet-type-${type.toLowerCase()}`}>
              <div className="pet-type-title">
                {type === 'CAT' ? (
                  <CatIcon />
                ) : type === 'BIRD' ? (
                  <BirdIcon />
                ) : (
                  <Icon name={info.icon ?? 'pets'} />
                )}
                <span>{info.label}</span>
              </div>
              <div className="pet-type-counts">
                <span>Total: <strong>{total}</strong></span>
                <span>Lost: {stats.activeLost} | Found: {stats.activeFound}</span>
                <span className="pet-type-reunited">Reunited: {stats.reunited}</span>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
