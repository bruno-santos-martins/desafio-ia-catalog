import dotenv from "dotenv";

dotenv.config();

const parseBool = (value: string | undefined, defaultValue: boolean): boolean => {
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === "true";
};

const parseNumber = (value: string | undefined, defaultValue: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : defaultValue;
};

export const env = {
  port: parseNumber(process.env.PORT, 3000),
  aiEnabled: parseBool(process.env.AI_ENABLED, true),
  aiProvider: process.env.AI_PROVIDER ?? "openai",
  aiTimeoutMs: parseNumber(process.env.AI_TIMEOUT_MS, 2500),
  openAiApiKey: process.env.OPENAI_API_KEY ?? "",
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  minDescriptionLength: parseNumber(process.env.MIN_DESC_LEN, 40)
};
