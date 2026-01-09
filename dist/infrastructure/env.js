"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const parseBool = (value, defaultValue) => {
    if (value === undefined)
        return defaultValue;
    return value.toLowerCase() === "true";
};
const parseNumber = (value, defaultValue) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : defaultValue;
};
exports.env = {
    port: parseNumber(process.env.PORT, 3000),
    aiEnabled: parseBool(process.env.AI_ENABLED, true),
    aiProvider: process.env.AI_PROVIDER ?? "openai",
    aiTimeoutMs: parseNumber(process.env.AI_TIMEOUT_MS, 2500),
    openAiApiKey: process.env.OPENAI_API_KEY ?? "",
    geminiApiKey: process.env.GEMINI_API_KEY ?? "",
    minDescriptionLength: parseNumber(process.env.MIN_DESC_LEN, 40)
};
//# sourceMappingURL=env.js.map