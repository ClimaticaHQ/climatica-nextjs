"use client";

import { Badge } from "@/components/UI";
import { ExternalLink } from "@/components/UI/ExternalLink";
import { INFO_BLOCK_IDS, KOPPEN_GEIGER_MAPS_URL } from "@/constants";
import { EBadgeSize } from "@/enums";
import { getTypicalClimateHref } from "@/utils/info.util";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { TYPICAL_CLIMATE_FIGURES } from "../figures/figures.constant";
import { LazyTypicalClimateChart } from "../figures/LazyFigureCharts";
import {
  INFO_CLASSES as C,
  TECH_BADGE_TONE,
  TYPICAL_CLIMATES_CLASSES as T,
} from "../info.constant";

export function TypicalClimates() {
  const t = useTranslations("info.guide.walterLieth.climates");
  const tPages = useTranslations("pages");
  const page = tPages("climateStatistics.title");

  return (
    <div id={INFO_BLOCK_IDS.TYPICAL_CLIMATES} className={T.BLOCK}>
      <h3 className={C.SUBHEADING}>{t("title")}</h3>
      <ul className={T.LIST}>
        {TYPICAL_CLIMATE_FIGURES.map(({ KEY, LAT, LNG, KOPPEN, SERIES_LIST }) => {
          const name = t(`cities.${KEY}`);
          return (
            <li key={KEY} className={T.ITEM} data-typical-climate={KEY}>
              <div className={T.TEXT}>
                <p className={T.NAME}>
                  {name}
                  <Badge tone={TECH_BADGE_TONE} size={EBadgeSize.SM} title={t("koppen")}>
                    {KOPPEN}
                  </Badge>
                </p>
                <p className={T.DESCRIPTION}>{t(`descriptions.${KEY}`)}</p>
                <Link href={getTypicalClimateHref({ name, lat: LAT, lng: LNG })} className={T.LINK}>
                  {t("open", { page })}
                </Link>
              </div>
              <div aria-hidden className={T.CHART}>
                <LazyTypicalClimateChart seriesList={SERIES_LIST} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className={C.SMALL}>
        {t("classification")}{" "}
        <ExternalLink href={KOPPEN_GEIGER_MAPS_URL}>{t("mapsLink")}</ExternalLink>
      </p>
    </div>
  );
}
