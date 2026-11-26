import { InfoIcon } from "@/components/svg";
import { InfoSectionLink } from "@/components/UI/InfoSectionLink";
import { Popover } from "@/components/UI/Popover";
import { INFO_SECTION_IDS } from "@/constants";
import { useTranslations } from "next-intl";
import {
  WALTER_LIETH_GUIDE_CLASSES as C,
  WALTER_LIETH_GUIDE_ITEMS,
} from "./WalterLiethGuide.constant";

export function WalterLiethGuide() {
  const t = useTranslations();
  const title = t("chart.wlGuideButton");

  return (
    <Popover
      label={title}
      trigger={
        <>
          <InfoIcon />
          {title}
        </>
      }
    >
      <ul className={C.LIST}>
        {WALTER_LIETH_GUIDE_ITEMS.map((key) => (
          <li key={key}>{t(`chart.wlGuide.${key}`)}</li>
        ))}
      </ul>
      <p className={C.FOOTER}>
        <InfoSectionLink sectionId={INFO_SECTION_IDS.WALTER_LIETH}>
          {t("chart.wlGuideLearnMore")}
        </InfoSectionLink>
      </p>
    </Popover>
  );
}
