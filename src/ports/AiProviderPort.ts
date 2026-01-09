export type AiEnrichProductInput = {
  name: string;
  category?: string | null;
  description?: string | null;
};

export type AiEnrichProductOutput = {
  normalizedName?: string;
  suggestedCategory?: string;
  generatedDescription?: string;
};

export type AiEnrichSearchInput = {
  term: string;
};

export type AiEnrichSearchOutput = {
  expandedTerms: string[];
  synonyms: string[];
  relatedCategories: string[];
};

export interface AiProviderPort {
  enrichProduct(input: AiEnrichProductInput): Promise<AiEnrichProductOutput>;
  enrichSearch(input: AiEnrichSearchInput): Promise<AiEnrichSearchOutput>;
  providerName(): string;
}
