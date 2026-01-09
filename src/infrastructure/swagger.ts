import swaggerJsdoc from "swagger-jsdoc";
import { env } from "./env";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Catálogo de Produtos API",
      version: "1.0.0",
      description: "API REST para gerenciamento de catálogo de produtos automotivos com enriquecimento por IA",
      contact: {
        name: "API Support",
        email: "support@example.com"
      }
    },
    servers: [
      {
        url: `http://localhost:${env.port}`,
        description: "Servidor de Desenvolvimento"
      }
    ],
    tags: [
      {
        name: "Products",
        description: "Operações relacionadas a produtos"
      }
    ],
    components: {
      schemas: {
        Product: {
          type: "object",
          required: ["name", "price", "stock"],
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "ID único do produto",
              example: "550e8400-e29b-41d4-a716-446655440000"
            },
            name: {
              type: "string",
              description: "Nome do produto",
              example: "Freio ABS Premium"
            },
            description: {
              type: "string",
              nullable: true,
              description: "Descrição detalhada do produto",
              example: "Sistema de freio ABS de alta performance para veículos modernos"
            },
            category: {
              type: "string",
              nullable: true,
              description: "Categoria do produto",
              example: "Sistema de Freios"
            },
            price: {
              type: "number",
              format: "decimal",
              description: "Preço do produto em reais",
              example: 599.90
            },
            stock: {
              type: "integer",
              description: "Quantidade em estoque",
              example: 50
            },
            aiGeneratedDescription: {
              type: "boolean",
              description: "Indica se a descrição foi gerada por IA",
              example: true
            },
            aiSuggestedCategory: {
              type: "string",
              nullable: true,
              description: "Categoria sugerida pela IA",
              example: "Sistema de Freios"
            },
            createdAt: {
              type: "string",
              format: "date-time",
              description: "Data de criação do produto",
              example: "2026-01-08T10:30:00.000Z"
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              description: "Data da última atualização",
              example: "2026-01-08T10:30:00.000Z"
            }
          }
        },
        CreateProductInput: {
          type: "object",
          required: ["name", "price", "stock"],
          properties: {
            name: {
              type: "string",
              minLength: 1,
              description: "Nome do produto",
              example: "Freio ABS Premium"
            },
            description: {
              type: "string",
              nullable: true,
              description: "Descrição do produto (mínimo 40 caracteres se fornecida)",
              example: "Sistema de freio ABS de alta performance desenvolvido para veículos modernos"
            },
            category: {
              type: "string",
              nullable: true,
              description: "Categoria do produto",
              example: "Sistema de Freios"
            },
            price: {
              type: "number",
              minimum: 0,
              description: "Preço do produto",
              example: 599.90
            },
            stock: {
              type: "integer",
              minimum: 0,
              description: "Quantidade em estoque",
              example: 50
            }
          }
        },
        UpdateProductInput: {
          type: "object",
          properties: {
            name: {
              type: "string",
              minLength: 1,
              description: "Novo nome do produto",
              example: "Freio ABS Premium V2"
            },
            description: {
              type: "string",
              nullable: true,
              description: "Nova descrição do produto",
              example: "Sistema de freio ABS de alta performance com tecnologia avançada"
            },
            category: {
              type: "string",
              nullable: true,
              description: "Nova categoria do produto",
              example: "Sistema de Freios"
            },
            price: {
              type: "number",
              minimum: 0,
              description: "Novo preço do produto",
              example: 649.90
            },
            stock: {
              type: "integer",
              minimum: 0,
              description: "Nova quantidade em estoque",
              example: 45
            }
          }
        },
        ProductListResponse: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: {
                $ref: "#/components/schemas/Product"
              }
            },
            total: {
              type: "integer",
              description: "Total de produtos encontrados",
              example: 10
            },
            ai: {
              type: "object",
              properties: {
                used: {
                  type: "boolean",
                  description: "Se a IA foi utilizada na busca",
                  example: true
                },
                provider: {
                  type: "string",
                  nullable: true,
                  description: "Provedor de IA utilizado",
                  example: "openai"
                }
              }
            }
          }
        },
        Error: {
          type: "object",
          properties: {
            error: {
              type: "string",
              description: "Mensagem de erro",
              example: "Produto não encontrado"
            },
            details: {
              type: "object",
              description: "Detalhes adicionais do erro"
            }
          }
        }
      }
    }
  },
  apis: ["./src/adapters/http/routes/*.ts", "./src/adapters/http/controllers/*.ts"]
};

export const swaggerSpec = swaggerJsdoc(options);
