import { SegmentedControl } from "@/components/SegmentedControl";
import { SendIcon, SpinnerIcon } from "@/components/svg";
import { Button, ExternalLink, InfoSectionLink, StatusMessage, TextField } from "@/components/UI";
import { FEEDBACK_ISSUES_URL, FEEDBACK_LIMITS, INFO_SECTION_IDS } from "@/constants";
import { EButtonVariant, ESegmentedVariant, EStatusMessageVariant } from "@/enums";
import { useTranslations } from "next-intl";
import { useId, type FormEvent } from "react";
import {
  FEEDBACK_CLASSES as C,
  FEEDBACK_NOTE_SEPARATOR,
  FEEDBACK_TYPE_ICONS,
} from "./feedback.constant";
import type { TFeedbackFormProps } from "./feedback.type";
import { TechnicalDetails } from "./TechnicalDetails";

export function FeedbackForm({ page }: TFeedbackFormProps) {
  const t = useTranslations();
  const tf = useTranslations("info.feedback");
  const questionId = useId();
  const limits = { min: FEEDBACK_LIMITS.MESSAGE_MIN, max: FEEDBACK_LIMITS.MESSAGE_MAX };
  const typeOptions = page.typeOptions.map((option) => {
    const Icon = FEEDBACK_TYPE_ICONS[option.value];
    return { ...option, icon: <Icon /> };
  });

  if (page.isSent) {
    return (
      <div role="status" className={C.SENT}>
        <p className={C.SENT_TEXT}>{tf("sent")}</p>
        <Button
          variant={EButtonVariant.SECONDARY}
          onClick={page.sendAnother}
          className={C.SENT_BUTTON}
        >
          {tf("sendAnother")}
        </Button>
      </div>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    page.send();
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-busy={page.isSending} className={C.FORM}>
      <div className={C.TYPE}>
        <p id={questionId} className={C.QUESTION}>
          {tf("typeLabel")}
        </p>
        <SegmentedControl
          label={tf("typeLabel")}
          labelledBy={questionId}
          options={typeOptions}
          value={page.type}
          onChange={page.setType}
          variant={ESegmentedVariant.CONNECTED}
        />
      </div>
      <div className={C.MESSAGE}>
        <TextField
          label={tf("message")}
          value={page.message}
          onChange={page.setMessage}
          placeholder={page.placeholder}
          error={
            page.fieldErrors.message && tf(`messageErrors.${page.fieldErrors.message}`, limits)
          }
          maxLength={FEEDBACK_LIMITS.MESSAGE_MAX}
          isMultiline
          isRequired
        />
        {page.isBug && <TechnicalDetails {...page} />}
      </div>
      <TextField
        label={tf("email")}
        hint={tf("emailHint")}
        value={page.email}
        onChange={page.setEmail}
        error={page.fieldErrors.email && tf(`emailErrors.${page.fieldErrors.email}`)}
        maxLength={FEEDBACK_LIMITS.EMAIL_MAX}
        type="email"
        autoComplete="email"
      />
      <div aria-hidden className={C.HONEYPOT}>
        <label>
          {tf("honeypot")}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={page.honeypot}
            onChange={(event) => page.setHoneypot(event.target.value)}
          />
        </label>
      </div>
      <div className={C.SUBMIT}>
        {page.failure !== null && (
          <StatusMessage
            variant={EStatusMessageVariant.ERROR}
            message={t(page.failure.key, page.failure.values)}
          />
        )}
        <Button
          type="submit"
          variant={EButtonVariant.PRIMARY}
          disabled={page.isSending}
          className={C.SEND}
        >
          {page.isSending ? <SpinnerIcon /> : <SendIcon />}
          {page.isSending
            ? tf("sending")
            : page.failure === null
              ? tf("send")
              : t("error.tryAgain")}
        </Button>
        <p className={C.NOTE} data-feedback-note>
          {tf.rich("privacy", {
            link: (chunks) => (
              <InfoSectionLink sectionId={INFO_SECTION_IDS.PRIVACY} className={C.LINK}>
                {chunks}
              </InfoSectionLink>
            ),
          })}
          {page.isBug && (
            <>
              <span aria-hidden="true">{FEEDBACK_NOTE_SEPARATOR}</span>
              {tf.rich("issue", {
                link: (chunks) => <ExternalLink href={FEEDBACK_ISSUES_URL}>{chunks}</ExternalLink>,
              })}
            </>
          )}
        </p>
      </div>
    </form>
  );
}
