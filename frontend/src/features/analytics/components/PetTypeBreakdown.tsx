import { Icon } from '../../../components/Icon';
import type { PetType } from '../../../types/reports';
import type { StatusCounts } from '../../../types/analytics';

interface PetTypeBreakdownProps {
  byPetType: Record<PetType, StatusCounts>;
}

const PET_LABELS: Record<PetType, { label: string; icon: string }> = {
  DOG: { label: 'Dogs', icon: 'pets' },
  CAT: { label: 'Cats', icon: 'cruelty_free' },
  BIRD: { label: 'Birds', icon: 'flutter_dash' },
  OTHER: { label: 'Other Animals', icon: 'category' },
};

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
                <Icon name={info.icon} />
                <span>{info.label}</span>
              </div>
              <div className="pet-type-counts">
                <span>Total: <strong>{total}</strong></span>
                <span>Lost: {stats.activeLost} | Found: {stats.activeFound}</span>
                <span style={{ color: '#10b981' }}>Reunited: {stats.reunited}</span>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
