import { Button } from "@/components/UI";
import { ROUTES } from "@/constants";
import { EButtonVariant, ESettingsControlPlacement } from "@/enums";
import { useTranslations } from "next-intl";
import {
  SETTINGS_CLASSES as C,
  SETTINGS_DESCRIPTION_IDS,
  SETTINGS_SECTION_IDS,
} from "../Settings.constant";
import { SettingsGroup } from "./SettingsGroup";
import { SettingsRow } from "./SettingsRow";

export function FeedbackSettings() {
  const t = useTranslations("settings");

  return (
    <SettingsGroup id={SETTINGS_SECTION_IDS.FEEDBACK} title={t("sections.feedback")}>
      <SettingsRow
        label={t("feedback")}
        description={t("descriptions.feedback")}
        descriptionId={SETTINGS_DESCRIPTION_IDS.FEEDBACK}
        placement={ESettingsControlPlacement.BESIDE}
      >
        <Button
          variant={EButtonVariant.SECONDARY}
          href={ROUTES.ABOUT_FEEDBACK}
          ariaDescribedBy={SETTINGS_DESCRIPTION_IDS.FEEDBACK}
          className={C.LINK_BUTTON}
        >
          {t("openFeedback")}
        </Button>
      </SettingsRow>
    </SettingsGroup>
  );
}
