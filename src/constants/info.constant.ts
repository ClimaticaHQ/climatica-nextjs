import type { TInfoPage, TInfoSection } from "@/types";
import { PROJECT_INFO } from "./project.constant";
import { CELL_SIZES, CLIMATE_PERIOD_LABELS, CLIMATE_PERIODS } from "./worldclim.constant";
import { ROUTES } from "./route.constant";
import { TEAM } from "./team.constant";
import { TIME } from "./time.constant";

export const INFO_SECTION_IDS = {
  HOW_IT_WORKS: "how-it-works",
  DATA_SOURCES: "data-sources",
  TEAM: "team",
  SOURCE_CODE: "source-code",
  CITE: "cite",
  PRIVACY: "privacy",
  FIND_PLACE: "find-a-place",
  WALTER_LIETH: "walter-lieth",
  COMPARE: "compare",
  FILTERS: "filters",
  EXPORT: "export-and-share",
  QUESTIONS: "questions",
  CELL_VALUES: "cell-values",
  RESOLUTIONS: "resolutions",
  PERIODS: "periods-and-variables",
  INDICATORS: "indicators",
  REFERENCES: "references",
} as const;

export const INFO_PAGES: readonly TInfoPage[] = [
  {
    route: ROUTES.ABOUT,
    labelKey: "info.nav.about",
    sections: [
      { id: INFO_SECTION_IDS.HOW_IT_WORKS, labelKey: "info.sections.howItWorks", isShown: true },
      { id: INFO_SECTION_IDS.DATA_SOURCES, labelKey: "info.sections.dataSources", isShown: true },
      {
        id: INFO_SECTION_IDS.TEAM,
        labelKey: "info.sections.team",
        isShown: TEAM.length > 0,
      },
      { id: INFO_SECTION_IDS.SOURCE_CODE, labelKey: "info.sections.sourceCode", isShown: true },
      {
        id: INFO_SECTION_IDS.CITE,
        labelKey: "info.sections.cite",
        isShown: PROJECT_INFO.citation !== "",
      },
      { id: INFO_SECTION_IDS.PRIVACY, labelKey: "info.sections.privacy", isShown: true },
    ],
  },
  {
    route: ROUTES.ABOUT_GUIDE,
    labelKey: "info.nav.guide",
    sections: [
      { id: INFO_SECTION_IDS.FIND_PLACE, labelKey: "info.sections.findPlace", isShown: true },
      { id: INFO_SECTION_IDS.WALTER_LIETH, labelKey: "info.sections.walterLieth", isShown: true },
      { id: INFO_SECTION_IDS.COMPARE, labelKey: "info.sections.compare", isShown: true },
      { id: INFO_SECTION_IDS.FILTERS, labelKey: "info.sections.filters", isShown: true },
      { id: INFO_SECTION_IDS.EXPORT, labelKey: "info.sections.export", isShown: true },
      { id: INFO_SECTION_IDS.QUESTIONS, labelKey: "info.sections.questions", isShown: true },
    ],
  },
  {
    route: ROUTES.ABOUT_DATA,
    labelKey: "info.nav.data",
    sections: [
      { id: INFO_SECTION_IDS.CELL_VALUES, labelKey: "info.sections.cellValues", isShown: true },
      { id: INFO_SECTION_IDS.RESOLUTIONS, labelKey: "info.sections.resolutions", isShown: true },
      { id: INFO_SECTION_IDS.PERIODS, labelKey: "info.sections.periods", isShown: true },
      { id: INFO_SECTION_IDS.INDICATORS, labelKey: "info.sections.indicators", isShown: true },
      { id: INFO_SECTION_IDS.REFERENCES, labelKey: "info.sections.references", isShown: true },
    ],
  },
  { route: ROUTES.ABOUT_FEEDBACK, labelKey: "info.nav.feedback", sections: [] },
];

export const INFO_SECTIONS: Readonly<Record<string, TInfoSection>> = Object.fromEntries(
  INFO_PAGES.flatMap(({ sections }) => sections.map((entry) => [entry.id, entry])),
);

export const EQUATOR_KM_PER_DEGREE = 111.32;

export const ARC_UNITS = {
  SECONDS_PER_DEGREE: 3600,
  SECONDS_PER_MINUTE: 60,
  MINUTE_SYMBOL: "′",
  SECOND_SYMBOL: "″",
} as const;

export const COPY_FEEDBACK_MS = TIME.IN_MILLISECONDS.SECOND * 2;

export const SCROLL_SPY = {
  LINE_PERCENT: 30,
  END_TOLERANCE_PX: 4,
  USER_SCROLL_EVENTS: ["wheel", "touchmove", "keydown", "pointerdown"],
} as const;

export const INFO_BLOCK_IDS = {
  TYPICAL_CLIMATES: "typical-climates",
  WALTER_LIETH_LIMITS: "walter-lieth-limits",
} as const;

export const TYPICAL_CLIMATES = {
  PERIOD: CLIMATE_PERIODS.C1970_2000,
  GRID: CELL_SIZES.THIRTY_SECONDS,
  PLACES: [
    { KEY: "madrid", LAT: 40.4168, LNG: -3.7038, KOPPEN: "Csa" },
    { KEY: "london", LAT: 51.5074, LNG: -0.1278, KOPPEN: "Cfb" },
    { KEY: "beijing", LAT: 39.9042, LNG: 116.4074, KOPPEN: "Dwa" },
    { KEY: "cairo", LAT: 30.0444, LNG: 31.2357, KOPPEN: "BWh" },
    { KEY: "kyiv", LAT: 50.4501, LNG: 30.5234, KOPPEN: "Dfb" },
  ],
} as const;

export const KOPPEN_GEIGER_MAPS_URL = "https://doi.org/10.1038/s41597-023-02549-6";

export const FIGURE_PLACES = {
  WALTER_LIETH: {
    NAME: "Beijing",
    PERIOD: CLIMATE_PERIOD_LABELS[CLIMATE_PERIODS.C1970_2000],
    GRID_KEY: "30s",
  },
  INDICATORS: {
    NAME: "Soria",
    PERIOD: CLIMATE_PERIOD_LABELS[CLIMATE_PERIODS.C1970_2000],
    GRID_KEY: "2_5m",
  },
} as const;

// * never a Scholar record or cluster URL: those can change
export const REFERENCE_LINKS = {
  DOI_PREFIX: "https://doi.org/",
  DOI_LABEL_PREFIX: "doi:",
  SCHOLAR_SEARCH_URL: "https://scholar.google.com/scholar?q=",
  SCHOLAR_LABEL: "Google Scholar",
} as const;
