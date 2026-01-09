"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiAdapter = void 0;
// Deterministic mock: replace with Gemini SDK integration when available.
class GeminiAdapter {
    constructor(apiKey) {
        this.apiKey = apiKey;
    }
    providerName() {
        return "gemini";
    }
    async enrichProduct(input) {
        const normalizedName = input.name.trim().toUpperCase();
        const suggestedCategory = this.deriveCategory(input);
        const generatedDescription = !input.description || input.description.length < 12
            ? `Texto gerado para ${normalizedName} destacando qualidade e aplicação.`
            : undefined;
        return { normalizedName, suggestedCategory, generatedDescription };
    }
    async enrichSearch(input) {
        const base = input.term.toLowerCase();
        const expandedTerms = [base, `${base} original`, `${base} reposição`];
        const synonyms = [base.replace(/freio/, "sistema de freios")];
        const relatedCategories = base.includes("ignição") ? ["Ignição"] : [];
        return { expandedTerms, synonyms, relatedCategories };
    }
    deriveCategory(input) {
        const text = `${input.name} ${input.category ?? ""}`.toLowerCase();
        if (text.includes("injeção") || text.includes("ignição"))
            return "Ignição";
        if (text.includes("suspensão"))
            return "Suspensão";
        return "Componentes";
    }
}
exports.GeminiAdapter = GeminiAdapter;
//# sourceMappingURL=GeminiAdapter.js.map