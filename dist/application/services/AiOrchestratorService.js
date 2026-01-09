"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.utils = exports.AiOrchestratorService = void 0;
const env_1 = require("../../infrastructure/env");
const logger_1 = require("../../infrastructure/logger");
const normalizeName = (name) => {
    const cleaned = name.replace(/\s+/g, " ").trim();
    return cleaned
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(" ");
};
const isWeakDescription = (description) => {
    if (!description)
        return true;
    return description.trim().length < env_1.env.minDescriptionLength;
};
class AiOrchestratorService {
    constructor(provider) {
        this.provider = provider;
    }
    async withTimeout(promiseFactory) {
        const warnings = [];
        if (!this.provider || !env_1.env.aiEnabled) {
            return { result: null, warnings };
        }
        const timeoutPromise = new Promise((resolve) => {
            setTimeout(() => resolve(null), env_1.env.aiTimeoutMs);
        });
        try {
            const result = await Promise.race([promiseFactory(), timeoutPromise]);
            if (result === null) {
                warnings.push("AI timeout");
                logger_1.logger.warn({ provider: this.provider.providerName() }, "AI timed out");
            }
            return { result: result, warnings };
        }
        catch (err) {
            warnings.push("AI unavailable");
            logger_1.logger.warn({ err }, "AI provider failed, fallback");
            return { result: null, warnings };
        }
    }
    async enrichProductOnCreate(input) {
        const base = {
            ...input,
            name: normalizeName(input.name)
        };
        const { result, warnings } = await this.withTimeout(() => this.provider.enrichProduct({
            name: input.name,
            category: input.category,
            description: input.description
        }));
        const aiMeta = {
            used: Boolean(result),
            provider: this.provider && env_1.env.aiEnabled ? this.provider.providerName() : null,
            suggestions: result ?? undefined,
            warnings: warnings.length ? warnings : undefined
        };
        if (result?.normalizedName) {
            const aiNormalized = normalizeName(result.normalizedName);
            const userNormalized = normalizeName(input.name);
            // If difference is only casing/whitespace, replace; else keep user value but expose suggestion.
            if (aiNormalized.toLowerCase() === userNormalized.toLowerCase()) {
                base.name = aiNormalized;
            }
        }
        if (!input.category && result?.suggestedCategory) {
            base.category = result.suggestedCategory;
            base.aiSuggestedCategory = result.suggestedCategory;
        }
        else if (input.category && result?.suggestedCategory && normalizeName(input.category) !== normalizeName(result.suggestedCategory)) {
            base.aiSuggestedCategory = result.suggestedCategory;
        }
        if (isWeakDescription(input.description) && result?.generatedDescription) {
            base.description = result.generatedDescription;
            base.aiGeneratedDescription = true;
        }
        return { product: base, ai: aiMeta };
    }
    async enrichProductOnUpdate(ctx) {
        const needsAi = ctx.changedName || ctx.changedCategory || ctx.weakDescription;
        const updates = { ...ctx.updates };
        if (!needsAi) {
            return {
                updates,
                ai: {
                    used: false,
                    provider: null
                }
            };
        }
        const { result, warnings } = await this.withTimeout(() => this.provider.enrichProduct({
            name: ctx.updates.name ?? ctx.existing.name,
            category: ctx.updates.category ?? ctx.existing.category,
            description: ctx.updates.description ?? ctx.existing.description
        }));
        const aiMeta = {
            used: Boolean(result),
            provider: this.provider && env_1.env.aiEnabled ? this.provider.providerName() : null,
            suggestions: result ?? undefined,
            warnings: warnings.length ? warnings : undefined
        };
        if (result?.normalizedName && ctx.changedName) {
            const aiNormalized = normalizeName(result.normalizedName);
            const userNormalized = normalizeName(ctx.updates.name ?? ctx.existing.name);
            if (aiNormalized.toLowerCase() === userNormalized.toLowerCase()) {
                updates.name = aiNormalized;
            }
        }
        if (result?.suggestedCategory) {
            if (!ctx.updates.category && !ctx.existing.category) {
                updates.category = result.suggestedCategory;
                updates.aiSuggestedCategory = result.suggestedCategory;
            }
            else if (ctx.changedCategory) {
                updates.aiSuggestedCategory = result.suggestedCategory;
            }
        }
        const descriptionCandidate = ctx.updates.description ?? ctx.existing.description;
        if (result?.generatedDescription && isWeakDescription(descriptionCandidate)) {
            updates.description = result.generatedDescription;
            updates.aiGeneratedDescription = true;
        }
        return { updates, ai: aiMeta };
    }
    async enrichSearch(term) {
        const baseTerms = [term];
        const { result, warnings } = await this.withTimeout(() => this.provider.enrichSearch({ term }));
        if (!result) {
            return {
                query: { terms: baseTerms, categories: [] },
                ai: {
                    used: false,
                    provider: null,
                    warnings: warnings.length ? warnings : undefined
                }
            };
        }
        const terms = Array.from(new Set([...baseTerms, ...result.expandedTerms, ...result.synonyms].filter(Boolean)));
        const categories = Array.from(new Set(result.relatedCategories.filter(Boolean)));
        return {
            query: { terms, categories },
            ai: {
                used: true,
                provider: this.provider?.providerName() ?? null,
                suggestions: undefined,
                warnings: warnings.length ? warnings : undefined
            }
        };
    }
}
exports.AiOrchestratorService = AiOrchestratorService;
exports.utils = { normalizeName, isWeakDescription };
//# sourceMappingURL=AiOrchestratorService.js.map