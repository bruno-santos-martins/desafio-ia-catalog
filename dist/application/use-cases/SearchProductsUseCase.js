"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchProductsUseCase = void 0;
class SearchProductsUseCase {
    constructor(repo, ai) {
        this.repo = repo;
        this.ai = ai;
    }
    async execute(input) {
        if (!input.search) {
            const products = await this.repo.search({ terms: [], categories: [] });
            return { products, ai: { used: false, provider: null } };
        }
        const { query, ai } = await this.ai.enrichSearch(input.search);
        const products = await this.repo.search(query);
        return { products, ai };
    }
}
exports.SearchProductsUseCase = SearchProductsUseCase;
//# sourceMappingURL=SearchProductsUseCase.js.map