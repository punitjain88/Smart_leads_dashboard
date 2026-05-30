import { LeadFilters, LEAD_SOURCES, LEAD_STATUSES } from '../../types';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

interface LeadFiltersBarProps {
  filters: LeadFilters;
  onFilterChange: (filters: Partial<LeadFilters>) => void;
}

export function LeadFiltersBar({ filters, onFilterChange }: LeadFiltersBarProps) {
  return (
    <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:grid-cols-2 lg:grid-cols-4">
      <Input
        label="Search"
        placeholder="Search by name or email..."
        value={filters.search}
        onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
      />
      <Select
        label="Status"
        value={filters.status}
        onChange={(e) =>
          onFilterChange({
            status: e.target.value as LeadFilters['status'],
            page: 1,
          })
        }
        placeholder="All Statuses"
        options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
      />
      <Select
        label="Source"
        value={filters.source}
        onChange={(e) =>
          onFilterChange({
            source: e.target.value as LeadFilters['source'],
            page: 1,
          })
        }
        placeholder="All Sources"
        options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))}
      />
      <Select
        label="Sort By"
        value={filters.sort}
        onChange={(e) =>
          onFilterChange({
            sort: e.target.value as LeadFilters['sort'],
            page: 1,
          })
        }
        options={[
          { value: 'latest', label: 'Latest First' },
          { value: 'oldest', label: 'Oldest First' },
        ]}
      />
    </div>
  );
}
