"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildAiProvider = void 0;
const env_1 = require("../../infrastructure/env");
const logger_1 = require("../../infrastructure/logger");
const GeminiAdapter_1 = require("./GeminiAdapter");
const OpenAiAdapter_1 = require("./OpenAiAdapter");
const buildAiProvider = () => {
    if (!env_1.env.aiEnabled) {
        logger_1.logger.info("AI disabled via feature flag");
        return null;
    }
    if (env_1.env.aiProvider === "gemini") {
        return new GeminiAdapter_1.GeminiAdapter(env_1.env.geminiApiKey);
    }
    return new OpenAiAdapter_1.OpenAiAdapter(env_1.env.openAiApiKey);
};
exports.buildAiProvider = buildAiProvider;
//# sourceMappingURL=AiProviderFactory.js.map