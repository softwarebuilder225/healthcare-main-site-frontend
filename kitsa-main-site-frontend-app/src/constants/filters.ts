// constants/filters.ts

export const FILTER_CONSTANTS = {
  DEFAULT_LOCATION_TYPE: 'state' as const,

  // Breakpoints (matching Tailwind defaults)
  BREAKPOINTS: {
    MOBILE: 768,
    TABLET: 1024,
  },

  // Heights
  HEIGHTS: {
    MOBILE_HEADER: '44px',
    DESKTOP_HEADER: '64px',
    MOBILE_FILTER_MENU: '64px',
    DESKTOP_FILTER_MENU: '72px',
  },

  // Events
  EVENTS: {
    APPLY_FILTERS: 'apply-filters-list',
    CLEAR_FILTERS: 'list-filters-cleared',
  },
} as const;

export type LocationType = 'state' | 'city' | 'zip';

export interface FilterState {
  condition: string;
  sponsor: string;
  facilityName: string;
  nctID: string;
  locationType: LocationType;
  locationValue: string;
}

export const INITIAL_FILTER_STATE: FilterState = {
  condition: '',
  sponsor: '',
  facilityName: '',
  nctID: '',
  locationType: FILTER_CONSTANTS.DEFAULT_LOCATION_TYPE,
  locationValue: '',
};

// URL parameter mapping
export const URL_PARAM_MAP: Record<keyof FilterState, string> = {
  condition: 'condition',
  sponsor: 'sponsor',
  facilityName: 'facility_name',
  nctID: 'nct_id',
  locationType: 'location-type',
  locationValue: 'location-value',
};

// Utility functions
export const filterUtils = {
  /**
   * Check if a filter value is considered active
   */
  isFilterActive: (value: string | null | undefined): boolean => {
    return Boolean(value && value.toString().trim());
  },

  /**
   * Get only the active filters from a filter state
   */
  getActiveFilters: (filters: FilterState): Record<string, string> => {
    return Object.entries(filters).reduce((acc, [key, value]) => {
      if (filterUtils.isFilterActive(value) && key !== 'locationType') {
        acc[key] = value.toString().trim();
      }
      return acc;
    }, {} as Record<string, string>);
  },

  /**
   * Clean filter metadata by removing empty values
   */
  cleanFilterMetadata: (metadata: any): Record<string, any> => {
    if (!metadata) return {};

    return Object.entries(metadata).reduce((acc, [key, value]) => {
      if (filterUtils.isFilterActive(value as string)) {
        acc[key] = value;
      }
      return acc;
    }, {} as Record<string, any>);
  },

  /**
   * Calculate dynamic height for components
   */
  calculateHeight: (isMobile: boolean): string => {
    const headerHeight = isMobile
      ? FILTER_CONSTANTS.HEIGHTS.MOBILE_HEADER
      : FILTER_CONSTANTS.HEIGHTS.DESKTOP_HEADER;
    const filterMenuHeight = isMobile
      ? FILTER_CONSTANTS.HEIGHTS.MOBILE_FILTER_MENU
      : FILTER_CONSTANTS.HEIGHTS.DESKTOP_FILTER_MENU;

    return `calc(100vh - ${headerHeight} - ${filterMenuHeight})`;
  },
};