import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface Product {
  id: string;
  name: string;
  base_image: string;
  customizable_parts: string[];
}

interface ProductSelectorProps {
  products: Product[];
  selectedProduct: Product | null;
  onSelect: (product: Product) => void;
}

export const ProductSelector = ({ products, selectedProduct, onSelect }: ProductSelectorProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold">Select Your Base</h3>
      <div className="grid grid-cols-1 gap-4">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={`group p-4 cursor-pointer transition-all hover:shadow-lg ${
                selectedProduct?.id === product.id
                  ? "ring-2 ring-primary shadow-[var(--shadow-primary)]"
                  : "hover:ring-2 hover:ring-primary/50"
              }`}
              onClick={() => onSelect(product)}
            >
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
                  <img
                    src={product.base_image || "/placeholder.svg"}
                    alt={`${product.name} preview`}
                    className="relative z-10 w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-lg">{product.name}</h4>
                    {selectedProduct?.id === product.id && (
                      <Check className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {product.customizable_parts.slice(0, 3).map((part) => (
                      <Badge key={part} variant="secondary" className="text-xs">
                        {part}
                      </Badge>
                    ))}
                    {product.customizable_parts.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{product.customizable_parts.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
