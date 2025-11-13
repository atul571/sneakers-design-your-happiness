import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Palette, Layers, Type } from "lucide-react";

interface Color {
  id: string;
  name: string;
  hex_code: string;
  category: string;
}

interface Material {
  id: string;
  name: string;
  type: string;
}

interface CustomizationPanelProps {
  product: any;
  colors: Color[];
  materials: Material[];
  customizations: Record<string, { color?: string; material?: string }>;
  customText: string;
  onUpdateCustomization: (part: string, updates: { color?: string; material?: string }) => void;
  onUpdateText: (text: string) => void;
}

export const CustomizationPanel = ({
  product,
  colors,
  materials,
  customizations,
  customText,
  onUpdateCustomization,
  onUpdateText,
}: CustomizationPanelProps) => {
  const [selectedPart, setSelectedPart] = useState(product?.customizable_parts[0] || "");

  if (!product) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Select a product to start customizing
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="colors" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="colors">
            <Palette className="w-4 h-4 mr-2" />
            Colors
          </TabsTrigger>
          <TabsTrigger value="materials">
            <Layers className="w-4 h-4 mr-2" />
            Materials
          </TabsTrigger>
          <TabsTrigger value="text">
            <Type className="w-4 h-4 mr-2" />
            Text
          </TabsTrigger>
        </TabsList>

        <TabsContent value="colors" className="space-y-4">
          <div className="space-y-2">
            <Label>Select Part</Label>
            <Select value={selectedPart} onValueChange={setSelectedPart}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {product.customizable_parts.map((part: string) => (
                  <SelectItem key={part} value={part}>
                    {part.charAt(0).toUpperCase() + part.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Choose Color</Label>
            <div className="grid grid-cols-4 gap-2">
              {colors.map((color) => (
                <motion.button
                  key={color.id}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onUpdateCustomization(selectedPart, { color: color.hex_code })}
                  className={`relative w-full aspect-square rounded-lg border-2 transition-all ${
                    customizations[selectedPart]?.color === color.hex_code
                      ? "border-primary shadow-lg ring-2 ring-primary/50"
                      : "border-border hover:border-primary/50"
                  }`}
                  style={{ backgroundColor: color.hex_code }}
                  title={color.name}
                >
                  {customizations[selectedPart]?.color === color.hex_code && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-primary" />
                      </div>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          {customizations[selectedPart]?.color && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-muted rounded-lg"
            >
              <p className="text-sm">
                <span className="font-medium">{selectedPart}</span> color:{" "}
                <Badge variant="outline">
                  {colors.find((c) => c.hex_code === customizations[selectedPart]?.color)?.name}
                </Badge>
              </p>
            </motion.div>
          )}
        </TabsContent>

        <TabsContent value="materials" className="space-y-4">
          <div className="space-y-2">
            <Label>Select Part</Label>
            <Select value={selectedPart} onValueChange={setSelectedPart}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {product.customizable_parts.map((part: string) => (
                  <SelectItem key={part} value={part}>
                    {part.charAt(0).toUpperCase() + part.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {materials.map((material) => (
              <Card
                key={material.id}
                className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                  customizations[selectedPart]?.material === material.name
                    ? "ring-2 ring-primary shadow-[var(--shadow-primary)]"
                    : "hover:ring-2 hover:ring-primary/50"
                }`}
                onClick={() => onUpdateCustomization(selectedPart, { material: material.name })}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{material.name}</h4>
                    <p className="text-sm text-muted-foreground capitalize">{material.type}</p>
                  </div>
                  {customizations[selectedPart]?.material === material.name && (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-white" />
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="text" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="custom-text">Add Custom Text</Label>
            <Input
              id="custom-text"
              placeholder="Enter your text here..."
              value={customText}
              onChange={(e) => onUpdateText(e.target.value)}
              maxLength={20}
              className="h-12 text-lg"
            />
            <p className="text-xs text-muted-foreground">
              {customText.length}/20 characters
            </p>
          </div>

          {customText && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg text-center"
            >
              <p className="text-2xl font-bold gradient-text">{customText}</p>
              <p className="text-sm text-muted-foreground mt-2">Preview of your text</p>
            </motion.div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
