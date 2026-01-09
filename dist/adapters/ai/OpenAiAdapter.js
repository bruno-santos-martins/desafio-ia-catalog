"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAiAdapter = void 0;
const openai_1 = __importDefault(require("openai"));
class OpenAiAdapter {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.client = new openai_1.default({ apiKey });
    }
    providerName() {
        return "openai";
    }
    async enrichProduct(input) {
        const prompt = `Você é um assistente especializado em catálogo de produtos automotivos.

Produto: ${input.name}
Categoria atual: ${input.category || "não informada"}
Descrição atual: ${input.description || "não informada"}

Tarefas:
1. Normalize o nome do produto (capitalize adequadamente, corrija erros de digitação)
2. Sugira uma categoria apropriada para produtos automotivos
3. Se a descrição atual for fraca ou inexistente, gere uma descrição detalhada focada em especificações e compatibilidades

Responda APENAS com um JSON válido neste formato:
{
  "normalizedName": "Nome Normalizado",
  "suggestedCategory": "Categoria Sugerida",
  "generatedDescription": "Descrição gerada (ou null se a atual for boa)"
}`;
        const completion = await this.client.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: "Você é um assistente que responde APENAS com JSON válido, sem texto adicional."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.3,
            max_tokens: 500
        });
        const responseText = completion.choices[0]?.message?.content?.trim() || "{}";
        try {
            const parsed = JSON.parse(responseText);
            return {
                normalizedName: parsed.normalizedName || input.name,
                suggestedCategory: parsed.suggestedCategory || "Acessórios",
                generatedDescription: parsed.generatedDescription || undefined
            };
        }
        catch (error) {
            // Fallback se a resposta não for JSON válido
            return {
                normalizedName: input.name,
                suggestedCategory: "Acessórios",
                generatedDescription: undefined
            };
        }
    }
    async enrichSearch(input) {
        const prompt = `Você é um assistente para busca em catálogo de produtos automotivos.

Termo de busca: "${input.term}"

Tarefas:
1. Expanda o termo com variações relevantes (ex: "freio" -> "freio abs", "disco de freio")
2. Liste sinônimos ou termos relacionados
3. Sugira categorias relacionadas

Responda APENAS com um JSON válido neste formato:
{
  "expandedTerms": ["termo1", "termo2"],
  "synonyms": ["sinônimo1", "sinônimo2"],
  "relatedCategories": ["Categoria1", "Categoria2"]
}`;
        const completion = await this.client.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: "Você é um assistente que responde APENAS com JSON válido, sem texto adicional."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.5,
            max_tokens: 300
        });
        const responseText = completion.choices[0]?.message?.content?.trim() || "{}";
        try {
            const parsed = JSON.parse(responseText);
            return {
                expandedTerms: parsed.expandedTerms || [input.term],
                synonyms: parsed.synonyms || [],
                relatedCategories: parsed.relatedCategories || []
            };
        }
        catch (error) {
            // Fallback se a resposta não for JSON válido
            return {
                expandedTerms: [input.term],
                synonyms: [],
                relatedCategories: []
            };
        }
    }
}
exports.OpenAiAdapter = OpenAiAdapter;
//# sourceMappingURL=OpenAiAdapter.js.map