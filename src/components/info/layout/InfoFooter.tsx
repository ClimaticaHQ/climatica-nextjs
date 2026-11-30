import { CookieSettingsButton } from "@/components/consent";
import { Button } from "@/components/UI/Button";
import { COPYRIGHT, FIRST_RELEASE_YEAR, PROPER_NAMES, ROUTES } from "@/constants";
import { EButtonVariant } from "@/enums";
import { formatCopyrightYears } from "@/utils/info.util";
import { getTranslations } from "next-intl/server";
import { INFO_CLASSES as C } from "../info.constant";
import { InfoFooterRow } from "./InfoFooterRow";

export async function InfoFooter() {
  const t = await getTranslations("info.footer");
  const tConsent = await getTranslations("consent");
  const years = formatCopyrightYears({
    firstYear: FIRST_RELEASE_YEAR,
    currentYear: new Date().getFullYear(),
  });

  return (
    <div className={`${C.COLUMN} ${C.FOOTER_SLOT}`}>
      <InfoFooterRow
        links={
          <>
            <Button variant={EButtonVariant.LINK} href={ROUTES.ABOUT_FEEDBACK}>
              {t("feedback")}
            </Button>
            <CookieSettingsButton>{tConsent("cookieSettings")}</CookieSettingsButton>
          </>
        }
        copyright={
          <>
            <span className={C.FOOTER_PART}>
              {COPYRIGHT.SYMBOL} {years}{" "}
              {t("researchGroup", { group: PROPER_NAMES.RESEARCH_GROUP })}
            </span>
            <span aria-hidden="true" className={C.FOOTER_SEPARATOR}>
              {COPYRIGHT.PARTS_SEPARATOR}
            </span>
            <span className={C.FOOTER_PART}>{PROPER_NAMES.UNIVERSITY}</span>
          </>
        }
      />
    </div>
  );
}
