import { ChevronDownIcon } from "@/components/svg";
import { Collapsible, ToggleSwitch } from "@/components/UI";
import { getTechnicalDetailRows } from "@/utils/feedback.util";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { FEEDBACK_CLASSES as C } from "./feedback.constant";
import type { TTechnicalDetailsBlockProps } from "./feedback.type";

export function TechnicalDetails({
  details,
  isDetailsAttached,
  toggleDetails,
  isDetailsShown,
  toggleDetailsShown,
  hasQuery,
  isFullPath,
  toggleFullPath,
}: TTechnicalDetailsBlockProps) {
  const t = useTranslations("info.feedback");
  const listId = useId();
  const rows = getTechnicalDetailRows(details);
  const canShow = isDetailsAttached && rows.length > 0;
  const isOpen = canShow && isDetailsShown;

  return (
    <div className={C.DETAILS}>
      <div className={C.DETAILS_ROW}>
        <div className={C.DETAILS_SWITCH}>
          <ToggleSwitch
            label={t("attachDetails")}
            checked={isDetailsAttached}
            onChange={toggleDetails}
            isSwitchFirst
          />
        </div>
        {canShow && (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={listId}
            onClick={toggleDetailsShown}
            className={C.DETAILS_TOGGLE}
          >
            {isOpen ? t("hideDetails") : t("showDetails")}
            <ChevronDownIcon open={isOpen} />
          </button>
        )}
      </div>
      <Collapsible isOpen={isOpen} id={listId}>
        <div className={C.DETAILS_BODY}>
          <p className={C.DETAILS_INTRO}>{t("detailsIntro")}</p>
          <dl className={C.DETAIL_LIST} data-technical-details>
            {rows.map(({ key, value }) => (
              <div key={key} className={C.DETAIL_ROW}>
                <dt className={C.DETAIL_TERM}>{t(`details.${key}`)}</dt>
                <dd className={C.DETAIL_VALUE} data-detail={key}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {hasQuery && (
            <ToggleSwitch
              label={t("fullPath")}
              description={t("fullPathDescription")}
              checked={isFullPath}
              onChange={toggleFullPath}
            />
          )}
        </div>
      </Collapsible>
    </div>
  );
}
