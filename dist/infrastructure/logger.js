"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const levelPriority = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };
const currentLevel = (process.env.LOG_LEVEL || "info").toLowerCase();
const shouldLog = (level) => levelPriority[level] >= (levelPriority[currentLevel] ?? 30);
exports.logger = {
    info: (...args) => {
        if (shouldLog("info"))
            console.log("[info]", ...args);
    },
    warn: (...args) => {
        if (shouldLog("warn"))
            console.warn("[warn]", ...args);
    },
    error: (...args) => {
        if (shouldLog("error"))
            console.error("[error]", ...args);
    }
};
//# sourceMappingURL=logger.js.map