import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Trash2, Search, Calendar, Tag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Design {
  id: string;
  name: string;
  product_id: string;
  customizations: Record<string, any>;
  tags: string[];
  created_at: string;
  custom_text?: string;
}

interface DesignGalleryProps {
  designs: Design[];
  onLoad: (design: Design) => void;
  onDelete: (id: string) => void;
}

export const DesignGallery = ({ designs, onLoad, onDelete }: DesignGalleryProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const filteredDesigns = designs.filter((design) => {
    const matchesSearch =
      design.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      design.tags?.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Delete design "${name}"?`)) {
      onDelete(id);
      toast({
        title: "Design deleted",
        description: `"${name}" has been removed`,
      });
    }
  };

  if (designs.length === 0) {
    return (
      <Card className="p-8 text-center space-y-4">
        <div className="text-6xl">📂</div>
        <h3 className="text-2xl font-bold">No Designs Yet</h3>
        <p className="text-muted-foreground">
          Your saved designs will appear here. Start customizing to create your first design!
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search by name or tag..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-12"
        />
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredDesigns.map((design, index) => (
            <motion.div
              key={design.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
              layout
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
                {/* Preview */}
                <div
                  className="h-48 bg-gradient-to-br from-primary/20 to-accent/20 relative cursor-pointer"
                  onClick={() => onLoad(design)}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-6xl opacity-50">👟</div>
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <Button
                      variant="secondary"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Load Design
                    </Button>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <h4 className="font-semibold text-lg truncate flex-1">{design.name}</h4>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(design.id, design.name);
                      }}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Tags */}
                  {design.tags && design.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {design.tags.slice(0, 3).map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          <Tag className="w-3 h-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                      {design.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{design.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Date */}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(design.created_at), "MMM d, yyyy")}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredDesigns.length === 0 && searchQuery && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No designs found matching "{searchQuery}"</p>
        </div>
      )}
    </div>
  );
};
