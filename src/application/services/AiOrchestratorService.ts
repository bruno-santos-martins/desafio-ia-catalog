import { env } from "../../infrastructure/env";
import { logger } from "../../infrastructure/logger";
import { AiProviderPort, AiEnrichProductInput, AiEnrichProductOutput, AiEnrichSearchOutput } from "../../ports/AiProviderPort";

export type AiMeta = {
  used: boolean;
  provider: string | null;
  suggestions?: {
    normalizedName?: string;
    suggestedCategory?: string;
    generatedDescription?: string;
  };
  warnings?: string[];
};

type ProductInput = {
  name: string;
  category?: string | null;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
};

type ProductUpdateContext = {
  existing: ProductInput;
  updates: Partial<ProductInput>;
  changedName: boolean;
  changedCategory: boolean;
  weakDescription: boolean;
};

const normalizeName = (name: string): string => {
  const cleaned = name.replace(/\s+/g, " ").trim();
  return cleaned
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const isWeakDescription = (description?: string | null): boolean => {
  if (!description) return true;
  return description.trim().length < env.minDescriptionLength;
};

export class AiOrchestratorService {
  constructor(private readonly provider: AiProviderPort | null) {}

  private async withTimeout<T>(promiseFactory: () => Promise<T>): Promise<{ result: T | null; warnings: string[] }> {
    const warnings: string[] = [];
    if (!this.provider || !env.aiEnabled) {
      return { result: null, warnings };
    }

    const timeoutPromise = new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), env.aiTimeoutMs);
    });

    try {
      const result = await Promise.race([promiseFactory(), timeoutPromise]);
      if (result === null) {
        warnings.push("AI timeout");
        logger.warn({ provider: this.provider.providerName() }, "AI timed out");
      }
      return { result: result as T | null, warnings };
    } catch (err) {
      warnings.push("AI unavailable");
      logger.warn({ err }, "AI provider failed, fallback");
      return { result: null, warnings };
    }
  }

  async enrichProductOnCreate(input: ProductInput): Promise<{ product: ProductInput & { aiGeneratedDescription?: boolean; aiSuggestedCategory?: string | null }; ai: AiMeta }> {
    const base: ProductInput & { aiGeneratedDescription?: boolean; aiSuggestedCategory?: string | null } = {
      ...input,
      name: normalizeName(input.name)
    };

    const { result, warnings } = await this.withTimeout<AiEnrichProductOutput>(() =>
      this.provider!.enrichProduct({
        name: input.name,
        category: input.category,
        description: input.description
      } as AiEnrichProductInput)
    );

    const aiMeta: AiMeta = {
      used: Boolean(result),
      provider: this.provider && env.aiEnabled ? this.provider.providerName() : null,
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
    } else if (input.category && result?.suggestedCategory && normalizeName(input.category) !== normalizeName(result.suggestedCategory)) {
      base.aiSuggestedCategory = result.suggestedCategory;
    }

    if (isWeakDescription(input.description) && result?.generatedDescription) {
      base.description = result.generatedDescription;
      base.aiGeneratedDescription = true;
    }

    return { product: base, ai: aiMeta };
  }

  async enrichProductOnUpdate(ctx: ProductUpdateContext): Promise<{ updates: Partial<ProductInput & { aiGeneratedDescription?: boolean; aiSuggestedCategory?: string | null }>; ai: AiMeta }> {
    const needsAi = ctx.changedName || ctx.changedCategory || ctx.weakDescription;
    const updates: Partial<ProductInput & { aiGeneratedDescription?: boolean; aiSuggestedCategory?: string | null }> = { ...ctx.updates };

    if (!needsAi) {
      return {
        updates,
        ai: {
          used: false,
          provider: null
        }
      };
    }

    const { result, warnings } = await this.withTimeout<AiEnrichProductOutput>(() =>
      this.provider!.enrichProduct({
        name: ctx.updates.name ?? ctx.existing.name,
        category: ctx.updates.category ?? ctx.existing.category,
        description: ctx.updates.description ?? ctx.existing.description
      })
    );

    const aiMeta: AiMeta = {
      used: Boolean(result),
      provider: this.provider && env.aiEnabled ? this.provider.providerName() : null,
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
      } else if (ctx.changedCategory) {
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

  async enrichSearch(term: string): Promise<{ query: { terms: string[]; categories: string[] }; ai: AiMeta }> {
    const baseTerms = [term];
    const { result, warnings } = await this.withTimeout<AiEnrichSearchOutput>(() => this.provider!.enrichSearch({ term }));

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

export const utils = { normalizeName, isWeakDescription };
