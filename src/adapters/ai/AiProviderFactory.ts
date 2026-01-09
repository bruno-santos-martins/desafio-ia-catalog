import { env } from "../../infrastructure/env";
import { logger } from "../../infrastructure/logger";
import { AiProviderPort } from "../../ports/AiProviderPort";
import { GeminiAdapter } from "./GeminiAdapter";
import { OpenAiAdapter } from "./OpenAiAdapter";

export const buildAiProvider = (): AiProviderPort | null => {
  if (!env.aiEnabled) {
    logger.info("AI disabled via feature flag");
    return null;
  }

  if (env.aiProvider === "gemini") {
    return new GeminiAdapter(env.geminiApiKey);
  }

  return new OpenAiAdapter(env.openAiApiKey);
};
