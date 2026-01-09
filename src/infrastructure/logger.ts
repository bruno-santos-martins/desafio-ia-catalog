const levelPriority: Record<string, number> = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };
const currentLevel = (process.env.LOG_LEVEL || "info").toLowerCase();

const shouldLog = (level: keyof typeof levelPriority) => levelPriority[level] >= (levelPriority[currentLevel] ?? 30);

export const logger = {
  info: (...args: unknown[]) => {
    if (shouldLog("info")) console.log("[info]", ...args);
  },
  warn: (...args: unknown[]) => {
    if (shouldLog("warn")) console.warn("[warn]", ...args);
  },
  error: (...args: unknown[]) => {
    if (shouldLog("error")) console.error("[error]", ...args);
  }
};
