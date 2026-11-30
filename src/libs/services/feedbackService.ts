import { FEEDBACK_API_PATH } from "@/constants";
import { apiClient } from "@/libs/api";
import type { TFeedbackRequest } from "@/types";

export const FeedbackService = {
  async send(request: TFeedbackRequest) {
    await apiClient.post(FEEDBACK_API_PATH, request);
  },
};
