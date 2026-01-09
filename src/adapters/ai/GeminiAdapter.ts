import { AiEnrichProductInput, AiEnrichProductOutput, AiEnrichSearchInput, AiEnrichSearchOutput, AiProviderPort } from "../../ports/AiProviderPort";

// Deterministic mock: replace with Gemini SDK integration when available.
export class GeminiAdapter implements AiProviderPort {
  constructor(private readonly apiKey: string) {}

  providerName(): string {
    return "gemini";
  }

  async enrichProduct(input: AiEnrichProductInput): Promise<AiEnrichProductOutput> {
    const normalizedName = input.name.trim().toUpperCase();
    const suggestedCategory = this.deriveCategory(input);
    const generatedDescription = !input.description || input.description.length < 12
      ? `Texto gerado para ${normalizedName} destacando qualidade e aplicação.`
      : undefined;

    return { normalizedName, suggestedCategory, generatedDescription };
  }

  async enrichSearch(input: AiEnrichSearchInput): Promise<AiEnrichSearchOutput> {
    const base = input.term.toLowerCase();
    const expandedTerms = [base, `${base} original`, `${base} reposição`];
    const synonyms = [base.replace(/freio/, "sistema de freios")];
    const relatedCategories = base.includes("ignição") ? ["Ignição"] : [];
    return { expandedTerms, synonyms, relatedCategories };
  }

  private deriveCategory(input: AiEnrichProductInput): string {
    const text = `${input.name} ${input.category ?? ""}`.toLowerCase();
    if (text.includes("injeção") || text.includes("ignição")) return "Ignição";
    if (text.includes("suspensão")) return "Suspensão";
    return "Componentes";
  }
}
