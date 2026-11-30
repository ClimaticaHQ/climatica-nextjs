import { EDisplayMetric } from "@/enums";
import type { TCellArea, TCellSize } from "@/types";

export const CELL_SIZES = {
  TEN_MINUTES: "10m",
  FIVE_MINUTES: "5m",
  TWO_POINT_FIVE_MINUTES: "2.5m",
  THIRTY_SECONDS: "30s",
} as const;

export const CELL_SIZE_OPTIONS = {
  [CELL_SIZES.TEN_MINUTES]: "10 min",
  [CELL_SIZES.FIVE_MINUTES]: "5 min",
  [CELL_SIZES.TWO_POINT_FIVE_MINUTES]: "2.5 min",
  [CELL_SIZES.THIRTY_SECONDS]: "30 sec",
} as const;

// * WORLDCLIM_KM2: the rounded areas WorldClim's download page gives; the precise area is computed
export const CELL_AREAS: Readonly<Record<TCellSize, TCellArea>> = {
  [CELL_SIZES.TEN_MINUTES]: {
    WORLDCLIM_KM2: 340,
    DISPLAY_METRIC: EDisplayMetric.CELL_AREA,
    COMPARISON: "malta",
  },
  [CELL_SIZES.FIVE_MINUTES]: {
    WORLDCLIM_KM2: 86,
    DISPLAY_METRIC: EDisplayMetric.CELL_AREA,
    COMPARISON: "paris",
  },
  [CELL_SIZES.TWO_POINT_FIVE_MINUTES]: {
    WORLDCLIM_KM2: 21,
    DISPLAY_METRIC: EDisplayMetric.CELL_AREA_TENTHS,
    COMPARISON: "pitches",
  },
  [CELL_SIZES.THIRTY_SECONDS]: {
    WORLDCLIM_KM2: 1,
    DISPLAY_METRIC: EDisplayMetric.CELL_AREA_HUNDREDTHS,
    COMPARISON: "pitches",
  },
};

// * FIFA's recommended pitch, 105 × 68 m
export const FOOTBALL_PITCH_KM2 = (105 * 68) / 1_000_000;
export const COMPARISON_SIGNIFICANT_DIGITS = 2;

export const CLIMATE_PERIODS = {
  C1951_1980: "c1951-1980",
  C1961_1990: "c1961-1990",
  C1970_2000: "c1970-2000",
  C1981_2010: "c1981-2010",
  C1991_2020: "c1991-2020",
} as const;

export type TClimatePeriod = (typeof CLIMATE_PERIODS)[keyof typeof CLIMATE_PERIODS];

export const CLIMATE_PERIOD_LABELS: Record<TClimatePeriod, string> = {
  "c1951-1980": "1951–1980",
  "c1961-1990": "1961–1990",
  "c1970-2000": "1970–2000",
  "c1981-2010": "1981–2010",
  "c1991-2020": "1991–2020",
};

export const CLIMATE_PERIOD_START_YEAR: Record<TClimatePeriod, number> = {
  "c1951-1980": 1951,
  "c1961-1990": 1961,
  "c1970-2000": 1970,
  "c1981-2010": 1981,
  "c1991-2020": 1991,
};

/** tavg isn't fetched: it's derived as (tmax + tmin) / 2 */
export const CLIMATE_VARIABLES = ["tmax", "tmin", "prec", "srad", "wind", "vapr"] as const;

/** the weather dataset only has these three variables */
export const WEATHER_VARIABLES = ["tmax", "tmin", "prec"] as const;

export const REGIONAL_PROFILE_VARIABLES = WEATHER_VARIABLES;

/** only available in the c1970-2000 climate period */
export const PERIOD_RESTRICTED_VARIABLES = ["srad", "wind", "vapr"] as const;

export type TClimateVariable = (typeof CLIMATE_VARIABLES)[number];
export type TWeatherVariable = (typeof WEATHER_VARIABLES)[number];
export type TVariable = TClimateVariable | TWeatherVariable;

export const VARIABLE_LABELS: Record<TVariable, string> = {
  tmax: "Max temp",
  tmin: "Min temp",
  prec: "Precip",
  srad: "Solar rad",
  wind: "Wind",
  vapr: "Vapor",
};

export const VARIABLE_UNITS: Record<TVariable, string> = {
  tmax: "°C",
  tmin: "°C",
  prec: "mm",
  srad: "kJ m⁻² day⁻¹",
  wind: "m/s",
  vapr: "kPa",
};

export const WEATHER_MIN_YEAR = 1951;
export const WEATHER_MAX_YEAR = 2024;

export const GRID_DELTA: Record<string, number> = {
  "10m": 10 / 60,
  "5m": 5 / 60,
  "2.5m": 2.5 / 60,
  "30s": 30 / 3600,
};

export const GRIDS_FINEST_FIRST = [
  CELL_SIZES.THIRTY_SECONDS,
  CELL_SIZES.TWO_POINT_FIVE_MINUTES,
  CELL_SIZES.FIVE_MINUTES,
  CELL_SIZES.TEN_MINUTES,
] as const;

// * WorldClim caps a region answer at this many rows whatever its limit, and offset paging repeats and skips rows: regions are split into strips
export const WORLDCLIM_MAX_ROWS = 10_000;

// * strip edges are rounded grid lines: the same region always asks for the same strips
export const REGION_STRIP_EDGE_DECIMALS = 6;

export const WORLDCLIM_CACHED_QUERY_IDS: readonly string[] = [
  "pixelvaluesinbox",
  "avgpixelvaluesinbox",
  "avgpixelvaluesinpolygonGEO",
];

// * cached by the raster cell holding the point, not by lat/lng
export const WORLDCLIM_POINT_QUERY_IDS = {
  PIXEL_VALUES: "pixelvaluesofapoint",
  CELL: "cellofpoint",
} as const;

export const POINT_QUERY_PARAMS = {
  LAT: "lat",
  LNG: "lng",
  GRID: "grid",
  VAR: "var",
  IS_CLIMATE: "isClimate",
  IS_WEATHER: "isWeather",
  YEAR: "year",
} as const;

// * whole cells per degree: a cell index is never a division by an inexact 10/60
export const CELLS_PER_DEGREE = {
  [CELL_SIZES.TEN_MINUTES]: 6,
  [CELL_SIZES.FIVE_MINUTES]: 12,
  [CELL_SIZES.TWO_POINT_FIVE_MINUTES]: 24,
  [CELL_SIZES.THIRTY_SECONDS]: 120,
} as const;

// * SCRAPI puts a point up to ~1e-4° from a cell edge in either cell (measured 2026-10-29): nearer points go uncached
export const POINT_CELL_EDGE_MARGIN_DEG = 5e-4;

export const CELL_IRI_ROW_COL_REGEX = /Cell_[^_]+_r(\d+)c(\d+)/;
export const WKT_COORDINATE_PRECISION = 5;
export const WKT_POINT_REGEX = /(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g;
