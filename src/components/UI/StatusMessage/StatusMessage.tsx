import { CloseIcon } from "@/components/svg";
import { useTranslations } from "next-intl";
import {
  ACTION_CLASS,
  DISMISSIBLE_MESSAGE_CLASSES as D,
  STATUS_MESSAGE_CLASSES,
  STATUS_MESSAGE_ROLES,
} from "./StatusMessage.constant";
import type { TStatusMessageProps } from "./StatusMessage.type";

export function StatusMessage({
  variant,
  message,
  suppressHydrationWarning,
  onDismiss,
  action,
}: TStatusMessageProps) {
  const t = useTranslations();

  if (onDismiss) {
    return (
      <div role={STATUS_MESSAGE_ROLES[variant]} className={D.ROOT}>
        <p className={D.TEXT}>{message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t("common.close")}
          className={D.CLOSE}
        >
          <CloseIcon />
        </button>
      </div>
    );
  }

  if (action !== undefined) {
    return (
      <div className={STATUS_MESSAGE_CLASSES[variant]}>
        <p role={STATUS_MESSAGE_ROLES[variant]} suppressHydrationWarning={suppressHydrationWarning}>
          {message}
        </p>
        <p className={ACTION_CLASS}>{action}</p>
      </div>
    );
  }

  return (
    <p
      role={STATUS_MESSAGE_ROLES[variant]}
      className={STATUS_MESSAGE_CLASSES[variant]}
      suppressHydrationWarning={suppressHydrationWarning}
    >
      {message}
    </p>
  );
}
