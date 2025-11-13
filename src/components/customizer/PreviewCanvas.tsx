import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, RotateCcw, Download } from "lucide-react";
import { useState } from "react";

interface PreviewCanvasProps {
  product: any;
  customizations: Record<string, { color?: string; material?: string }>;
  customText: string;
}

export const PreviewCanvas = ({ product, customizations, customText }: PreviewCanvasProps) => {
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.2, 2));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.2, 0.5));
  const handleReset = () => setZoom(1);

  if (!product) {
    return (
      <Card className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-background">
        <div className="text-center space-y-4">
          <div className="text-6xl mb-4">👟</div>
          <h3 className="text-2xl font-bold">Start Your Design</h3>
          <p className="text-muted-foreground">Select a product to see your customizations</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full h-full relative overflow-hidden bg-gradient-to-br from-muted/50 to-background">
      {/* Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomOut}
          className="shadow-lg"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleReset}
          className="shadow-lg"
          title="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomIn}
          className="shadow-lg"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
      </div>

      {/* Preview Canvas */}
      <div className="w-full h-full flex items-center justify-center p-8">
        <motion.div
          animate={{ scale: zoom }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="relative"
        >
          {/* Sneaker Visualization */}
          <div className="relative w-[500px] h-[350px]">
            {/* Base Layer */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 rounded-3xl overflow-hidden shadow-2xl"
              style={{
                background: "linear-gradient(135deg, #f5f5f5 0%, #e5e5e5 100%)",
              }}
            >
              {/* Sneaker Shape - Upper */}
              <motion.div
                className="absolute bottom-12 left-8 right-8 h-48 rounded-t-[100px] transition-all duration-300"
                style={{
                  backgroundColor:
                    customizations.upper?.color || customizations.sole?.color || "#FFFFFF",
                }}
                whileHover={{ y: -5 }}
              >
                {/* Detail lines */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-1/4 left-4 right-4 h-px bg-foreground" />
                  <div className="absolute top-2/4 left-4 right-4 h-px bg-foreground" />
                  <div className="absolute top-3/4 left-4 right-4 h-px bg-foreground" />
                </div>
              </motion.div>

              {/* Sneaker Shape - Sole */}
              <motion.div
                className="absolute bottom-0 left-8 right-8 h-16 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: customizations.sole?.color || "#2D3748",
                }}
              />

              {/* Swoosh/Logo */}
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="absolute bottom-24 left-16 w-32 h-16 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: customizations.swoosh?.color || "#000000",
                  opacity: 0.8,
                  clipPath: "polygon(0 50%, 100% 0, 100% 100%)",
                }}
              />

              {/* Laces */}
              <div className="absolute top-20 left-1/2 -translate-x-1/2 flex gap-3">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 * i }}
                    className="w-3 h-24 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: customizations.laces?.color || "#000000",
                      transform: `rotate(${(i - 2) * 5}deg)`,
                    }}
                  />
                ))}
              </div>
            </motion.div>

            {/* Custom Text Overlay */}
            {customText && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-black/80 backdrop-blur-sm rounded-full"
              >
                <p className="text-white font-bold text-lg tracking-wider">{customText}</p>
              </motion.div>
            )}
          </div>

          {/* Material Badge */}
          {Object.values(customizations).some((c) => c.material) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-background border-2 border-primary rounded-full shadow-lg"
            >
              <p className="text-sm font-medium">
                Material:{" "}
                {Object.values(customizations)
                  .map((c) => c.material)
                  .filter(Boolean)[0] || "Standard"}
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Zoom Level Indicator */}
      <div className="absolute bottom-4 left-4 px-3 py-1 bg-background/90 backdrop-blur-sm rounded-full text-sm font-medium">
        {Math.round(zoom * 100)}%
      </div>
    </Card>
  );
};
