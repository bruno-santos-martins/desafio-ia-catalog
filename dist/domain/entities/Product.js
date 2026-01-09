"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
class Product {
    constructor(props) {
        this.id = props.id;
        this.name = props.name.trim();
        this.category = props.category?.trim() || null;
        this.description = props.description?.trim() || null;
        this.price = props.price ?? null;
        this.stock = props.stock ?? null;
        this.aiGeneratedDescription = props.aiGeneratedDescription ?? false;
        this.aiSuggestedCategory = props.aiSuggestedCategory ?? null;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }
    static create(props) {
        if (!props.name || !props.name.trim()) {
            throw new Error("Product name is required");
        }
        return new Product(props);
    }
}
exports.Product = Product;
//# sourceMappingURL=Product.js.map