export type ProductProps = {
  id?: string;
  name: string;
  category?: string | null;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
  aiGeneratedDescription?: boolean;
  aiSuggestedCategory?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};

export class Product {
  public readonly id?: string;
  public name: string;
  public category?: string | null;
  public description?: string | null;
  public price?: number | null;
  public stock?: number | null;
  public aiGeneratedDescription: boolean;
  public aiSuggestedCategory?: string | null;
  public readonly createdAt?: Date;
  public readonly updatedAt?: Date;

  private constructor(props: ProductProps) {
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

  static create(props: ProductProps): Product {
    if (!props.name || !props.name.trim()) {
      throw new Error("Product name is required");
    }
    return new Product(props);
  }
}
