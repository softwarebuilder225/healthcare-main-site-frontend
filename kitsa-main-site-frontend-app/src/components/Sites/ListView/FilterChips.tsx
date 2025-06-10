import { X } from "lucide-react";

interface FilterBounds {
  west: string | null;
  south: string | null;
  east: string | null;
  north: string | null;
}

interface FilterChipsProps {
  filterBounds: FilterBounds;
  locationValue: string;
  locationType: string;
  condition: string;
  sponsor: string | null;
  facilityName: string | undefined;
  nctID: string | undefined;
  onClearFilter: (filterType: string) => void;
}

interface FilterChipProps {
  label: string;
  value: string;
  onClear: () => void;
  variant?: 'default' | 'location' | 'bounds';
}

const FilterChip = ({ label, value, onClear, variant = 'default' }: FilterChipProps) => {
  const getChipStyles = () => {
    switch (variant) {
      case 'location':
        return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
      case 'bounds':
        return 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100';
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${getChipStyles()}`}>
      <span className="truncate max-w-xs">
        {label}: {value}
      </span>
      <button
        onClick={onClear}
        className="flex-shrink-0 p-0.5 hover:bg-black/10 rounded-full transition-colors"
        aria-label={`Remove ${label} filter`}
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
};

const FilterChips = ({
  filterBounds,
  locationValue,
  locationType,
  condition,
  sponsor,
  facilityName,
  nctID,
  onClearFilter,
}: FilterChipsProps) => {
  const hasMapBounds = filterBounds.west && filterBounds.south && filterBounds.east && filterBounds.north;
  const hasLocation = locationValue && locationType;

  const filters = [
    {
      key: 'bounds',
      show: hasMapBounds,
      label: 'Map Bounds',
      value: 'Applied',
      variant: 'bounds' as const,
    },
    {
      key: 'location',
      show: hasLocation,
      label: locationType.toUpperCase(),
      value: locationValue || '',
      variant: 'location' as const,
    },
    {
      key: 'condition',
      show: !!condition,
      label: 'Condition',
      value: condition || '',
      variant: 'default' as const,
    },
    {
      key: 'sponsor',
      show: !!sponsor,
      label: 'Sponsor',
      value: sponsor || '',
      variant: 'default' as const,
    },
    {
      key: 'facilityName',
      show: !!facilityName,
      label: 'Facility',
      value: facilityName || '',
      variant: 'default' as const,
    },
    {
      key: 'nctID',
      show: !!nctID,
      label: 'NCT ID',
      value: nctID || '',
      variant: 'default' as const,
    },
  ];

  const activeFilters = filters.filter(filter => filter.show);

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-600 mr-2">
          Active Filters:
        </span>
        {activeFilters.map((filter) => (
          <FilterChip
            key={filter.key}
            label={filter.label}
            value={filter.value}
            variant={filter.variant}
            onClear={() => onClearFilter(filter.key)}
          />
        ))}
      </div>
    </div>
  );
};

export default FilterChips;