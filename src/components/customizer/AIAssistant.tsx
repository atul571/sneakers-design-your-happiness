import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AIAssistantProps {
  onApplySuggestion: (suggestion: any) => void;
  productName?: string;
}

export const AIAssistant = ({ onApplySuggestion, productName }: AIAssistantProps) => {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<any>(null);
  const { toast } = useToast();

  const generateSuggestion = (idea: string) => {
    const lowerPrompt = idea.toLowerCase();

    const templates = [
      {
        id: "summer",
        keywords: ["summer", "sun", "bright", "beach"],
        suggestion: {
          description: `A breezy summer look for ${productName ?? "your sneaker"} with sunny pops and soft neutrals.`,
          customizations: {
            upper: { color: "#f97316", material: "canvas" },
            sole: { color: "#facc15" },
            laces: { color: "#f9fafb" },
            swoosh: { color: "#22d3ee" },
          },
          text: "SUNNY VIBES",
        },
      },
      {
        id: "sporty",
        keywords: ["sport", "sporty", "athletic", "gym"],
        suggestion: {
          description: `A performance-ready palette with crisp blues and high-contrast details for ${productName ?? "your sneaker"}.`,
          customizations: {
            upper: { color: "#3b82f6", material: "mesh" },
            sole: { color: "#111827" },
            laces: { color: "#f9fafb" },
            swoosh: { color: "#34d399" },
          },
          text: "GO FAST",
        },
      },
      {
        id: "classic",
        keywords: ["classic", "minimal", "monochrome", "black", "white"],
        suggestion: {
          description: `Timeless monochrome styling with leather touches keeps ${productName ?? "the sneaker"} ultra clean.`,
          customizations: {
            upper: { color: "#f9fafb", material: "leather" },
            sole: { color: "#111827" },
            laces: { color: "#111827" },
            swoosh: { color: "#4b5563" },
          },
          text: "CLASSIC",
        },
      },
      {
        id: "street",
        keywords: ["street", "bold", "colorful", "urban"],
        suggestion: {
          description: `Bold streetwear energy with vibrant accents and suede highlights for ${productName ?? "this pair"}.`,
          customizations: {
            upper: { color: "#a855f7", material: "suede" },
            sole: { color: "#111827" },
            laces: { color: "#f472b6" },
            swoosh: { color: "#f97316" },
          },
          text: "CITY BEATS",
        },
      },
    ];

    const matched = templates.find((template) =>
      template.keywords.some((keyword) => lowerPrompt.includes(keyword))
    );

    return (
      matched?.suggestion ?? {
        description: `A balanced design for ${productName ?? "your sneaker"} with fresh neutrals and a pop of color.`,
        customizations: {
          upper: { color: "#10b981", material: "canvas" },
          sole: { color: "#4b5563" },
          laces: { color: "#f9fafb" },
          swoosh: { color: "#f97316" },
        },
        text: "FRESH STEP",
      }
    );
  };

  const handleGetSuggestion = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Enter a prompt",
        description: "Describe what style you're looking for",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const generated = generateSuggestion(prompt.trim());
      setSuggestion(generated);
      toast({
        title: "AI Suggestion Generated!",
        description: "Review the suggestion below",
      });
    } catch (error: any) {
      console.error("AI suggestion error:", error);
      toast({
        title: "Failed to generate suggestion",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!suggestion) return;
    onApplySuggestion(suggestion);
    toast({
      title: "Suggestion Applied!",
      description: "Your design has been updated",
    });
    setSuggestion(null);
    setPrompt("");
  };

  const quickPrompts = [
    "Summer vibes with bright colors",
    "Sporty look with blue accents",
    "Classic monochrome design",
    "Bold and colorful streetwear",
  ];

  return (
    <Card className="p-6 space-y-6 bg-gradient-to-br from-accent/5 to-primary/5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-lg">AI Design Assistant</h3>
          <p className="text-sm text-muted-foreground">Get intelligent design suggestions</p>
        </div>
      </div>

      {/* Input */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="e.g., 'Make it sporty with blue accents'"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleGetSuggestion()}
            className="flex-1"
            disabled={isLoading}
          />
          <Button onClick={handleGetSuggestion} disabled={isLoading || !prompt.trim()}>
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((quick) => (
            <Badge
              key={quick}
              variant="outline"
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
              onClick={() => setPrompt(quick)}
            >
              {quick}
            </Badge>
          ))}
        </div>
      </div>

      {/* Suggestion Result */}
      {suggestion && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-background rounded-lg space-y-4 border-2 border-primary/20"
        >
          <div>
            <h4 className="font-semibold mb-2">AI Suggestion</h4>
            <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>

            <div className="space-y-2">
              {Object.entries(suggestion.customizations || {}).map(([part, value]: [string, any]) => (
                <div key={part} className="flex items-center gap-2 text-sm">
                  <Badge variant="secondary">{part}</Badge>
                  <span className="text-muted-foreground">→</span>
                  {value.color && (
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded border-2 border-border"
                        style={{ backgroundColor: value.color }}
                      />
                      <span className="text-foreground">{value.color}</span>
                    </div>
                  )}
                  {value.material && (
                    <Badge variant="outline">{value.material}</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button onClick={handleApply} className="w-full">
            <Sparkles className="w-4 h-4 mr-2" />
            Apply Suggestion
          </Button>
        </motion.div>
      )}
    </Card>
  );
};
