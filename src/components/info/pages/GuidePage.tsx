"use client";

import { PageHeader } from "@/components/PageHeader";
import { Badge, Disclosure, InfoSectionLink } from "@/components/UI";
import { INFO_BLOCK_IDS, INFO_SECTION_IDS as ID, ROUTES } from "@/constants";
import { EBadgeSize, EDisclosureSize, EInfoCardLayout } from "@/enums";
import { useGuidePage } from "@/hooks/pages/useGuidePage";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { WALTER_LIETH_FIGURE } from "../figures/figures.constant";
import { InfoFigure } from "../figures/InfoFigure";
import { LazyWalterLiethFigureChart } from "../figures/LazyFigureCharts";
import {
  COMPARE_LAYOUTS,
  COMPARE_PAGES,
  EXPORT_FORMAT_KEYS,
  FIND_PLACE_WAYS,
  GUIDE_QUESTIONS,
  INFO_CLASSES as C,
  TECH_BADGE_TONE,
  TYPICAL_CLIMATES_CLASSES as T,
  WALTER_LIETH_LIMITS,
} from "../info.constant";
import { InfoCardGrid } from "../parts/InfoCardGrid";
import { InfoList } from "../parts/InfoList";
import { InfoSection } from "../parts/InfoSection";
import { TypicalClimates } from "../parts/TypicalClimates";

export function GuidePage() {
  const t = useTranslations();
  const { getHref, settingsHref, stepNumber, scaleValues, questionValues } = useGuidePage();

  return (
    <>
      <PageHeader
        title={t("info.pages.guide.title")}
        description={t("info.pages.guide.description")}
      />
      <div className={C.COLUMN}>
        <InfoSection id={ID.FIND_PLACE} intro={t("info.guide.findPlace.intro")}>
          <InfoCardGrid
            columns={2}
            isOrdered
            layout={EInfoCardLayout.ROW}
            items={FIND_PLACE_WAYS.map((key, index) => ({
              key,
              number: stepNumber(index),
              title: t(`info.guide.findPlace.ways.${key}.title`),
              text: t(`info.guide.findPlace.ways.${key}.text`),
            }))}
          />
        </InfoSection>
        <InfoSection id={ID.WALTER_LIETH} intro={t("info.guide.walterLieth.intro")}>
          <p className={C.TEXT}>{t("info.guide.walterLieth.scale", scaleValues)}</p>
          <InfoFigure
            visual={<LazyWalterLiethFigureChart />}
            annotations={WALTER_LIETH_FIGURE.ANNOTATIONS}
            place={WALTER_LIETH_FIGURE.PLACE}
          />
          <p className={C.TEXT}>{t("info.guide.walterLieth.origin", scaleValues)}</p>
          <TypicalClimates />
          <div id={INFO_BLOCK_IDS.WALTER_LIETH_LIMITS} className={T.BLOCK}>
            <h3 className={C.SUBHEADING}>{t("info.guide.walterLieth.limits.title")}</h3>
            <InfoList
              items={WALTER_LIETH_LIMITS.map((key) => ({
                key,
                text: t.rich(`info.guide.walterLieth.limits.${key}`, {
                  link: (chunks) => (
                    <InfoSectionLink sectionId={ID.CELL_VALUES} className={C.LINK}>
                      {chunks}
                    </InfoSectionLink>
                  ),
                }),
              }))}
            />
          </div>
        </InfoSection>
        <InfoSection id={ID.COMPARE}>
          <InfoCardGrid
            columns={2}
            items={COMPARE_PAGES.map(({ key, route, titleKey }) => ({
              key,
              title: t(titleKey),
              titleHref: getHref(route),
              text: t(`info.guide.compare.${key}`),
            }))}
          />
          <InfoList
            items={COMPARE_LAYOUTS.map(({ key, Icon }) => ({
              key,
              icon: Icon,
              text: t(`info.guide.compare.layouts.${key}`),
            }))}
          />
        </InfoSection>
        <InfoSection id={ID.FILTERS}>
          <p className={C.TEXT}>
            {t("info.guide.filters.sidebar", { apply: t("sidebar.applyFilters") })}
          </p>
          <p className={C.TEXT}>
            {t.rich("info.guide.filters.autoApply", {
              apply: t("sidebar.applyFilters"),
              link: (chunks) => (
                <Link href={settingsHref} className={C.LINK}>
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </InfoSection>
        <InfoSection id={ID.EXPORT} intro={t("info.guide.export.intro")}>
          <ul className={C.CHIPS}>
            {EXPORT_FORMAT_KEYS.map((key) => (
              <li key={key}>
                <Badge tone={TECH_BADGE_TONE} size={EBadgeSize.LG}>
                  {t(`exportMenu.${key}`)}
                </Badge>
              </li>
            ))}
          </ul>
          <p className={C.TEXT}>{t("info.guide.export.share")}</p>
        </InfoSection>
        <InfoSection id={ID.QUESTIONS}>
          <div className={C.PROSE}>
            {GUIDE_QUESTIONS.map((key) => (
              <Disclosure
                key={key}
                size={EDisclosureSize.LG}
                summary={t(`info.guide.questions.${key}.question`, questionValues)}
              >
                <p className={C.TEXT}>
                  {t.rich(`info.guide.questions.${key}.answer`, {
                    ...questionValues,
                    link: (chunks) => (
                      <InfoSectionLink sectionId={ID.RESOLUTIONS} className={C.LINK}>
                        {chunks}
                      </InfoSectionLink>
                    ),
                  })}
                </p>
              </Disclosure>
            ))}
          </div>
          <p className={C.TEXT}>
            {t.rich("info.guide.moreQuestions", {
              link: (chunks) => (
                <Link href={ROUTES.ABOUT_FEEDBACK} className={C.LINK}>
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </InfoSection>
      </div>
    </>
  );
}
