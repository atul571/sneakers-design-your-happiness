import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCustomizerStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductSelector } from "@/components/customizer/ProductSelector";
import { CustomizationPanel } from "@/components/customizer/CustomizationPanel";
import { PreviewCanvas } from "@/components/customizer/PreviewCanvas";
import { DesignGallery } from "@/components/customizer/DesignGallery";
import { AIAssistant } from "@/components/customizer/AIAssistant";
import { Footprints, LogOut, Save, Sparkles } from "lucide-react";

export default function Dashboard() {
  const [designName, setDesignName] = useState("");
  const [designTags, setDesignTags] = useState("");
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    selectedProduct,
    customizations,
    customText,
    designs,
    setSelectedProduct,
    updateCustomization,
    setCustomText,
    resetCustomizations,
    setDesigns,
    addDesign,
    removeDesign,
  } = useCustomizerStore();

  // Fetch products
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*");
      if (error) throw error;
      return data;
    },
  });

  // Fetch colors
  const { data: colors } = useQuery({
    queryKey: ["colors"],
    queryFn: async () => {
      const { data, error } = await supabase.from("colors").select("*");
      if (error) throw error;
      return data;
    },
  });

  // Fetch materials
  const { data: materials } = useQuery({
    queryKey: ["materials"],
    queryFn: async () => {
      const { data, error } = await supabase.from("materials").select("*");
      if (error) throw error;
      return data;
    },
  });

  // Fetch user's designs
  const { data: userDesigns } = useQuery({
    queryKey: ["designs"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (userDesigns) {
      setDesigns(userDesigns);
    }
  }, [userDesigns, setDesigns]);

  // Save design mutation
  const saveDesignMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      if (!selectedProduct) throw new Error("No product selected");

      const { data, error } = await supabase
        .from("designs")
        .insert({
          user_id: user.id,
          product_id: selectedProduct.id,
          name: designName,
          customizations,
          tags: designTags.split(",").map((t) => t.trim()).filter(Boolean),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      addDesign(data);
      queryClient.invalidateQueries({ queryKey: ["designs"] });
      setIsSaveDialogOpen(false);
      setDesignName("");
      setDesignTags("");
      toast({
        title: "Design saved!",
        description: "Your masterpiece has been added to the gallery",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Save failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete design mutation
  const deleteDesignMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("designs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, id) => {
      removeDesign(id);
      queryClient.invalidateQueries({ queryKey: ["designs"] });
    },
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const handleLoadDesign = (design: any) => {
    const product = products?.find((p) => p.id === design.product_id);
    if (product) {
      setSelectedProduct(product);
      Object.entries(design.customizations).forEach(([part, value]: [string, any]) => {
        updateCustomization(part, value);
      });
      toast({
        title: "Design loaded",
        description: `"${design.name}" is now active`,
      });
    }
  };

  const handleAISuggestion = (suggestion: any) => {
    if (suggestion.customizations) {
      Object.entries(suggestion.customizations).forEach(([part, value]: [string, any]) => {
        updateCustomization(part, value);
      });
    }
  };

  const handleSaveDesign = () => {
    if (!selectedProduct) {
      toast({
        title: "No design to save",
        description: "Please create a design first",
        variant: "destructive",
      });
      return;
    }
    setIsSaveDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Footprints className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">Sneaker Studio</span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleSaveDesign}
              disabled={!selectedProduct}
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              Save Design
            </Button>
            <Button variant="ghost" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="customizer" className="space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="customizer">Customizer</TabsTrigger>
            <TabsTrigger value="gallery">My Gallery</TabsTrigger>
          </TabsList>

          <TabsContent value="customizer" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Sidebar - Product & Customization */}
              <div className="lg:col-span-1 space-y-6">
                <ProductSelector
                  products={products || []}
                  selectedProduct={selectedProduct}
                  onSelect={setSelectedProduct}
                />

                {selectedProduct && (
                  <CustomizationPanel
                    product={selectedProduct}
                    colors={colors || []}
                    materials={materials || []}
                    customizations={customizations}
                    customText={customText}
                    onUpdateCustomization={updateCustomization}
                    onUpdateText={setCustomText}
                  />
                )}
              </div>

              {/* Center - Preview Canvas */}
              <div className="lg:col-span-2 space-y-6">
                <div className="aspect-[16/10] w-full">
                  <PreviewCanvas
                    product={selectedProduct}
                    customizations={customizations}
                    customText={customText}
                  />
                </div>

                {/* AI Assistant */}
                {selectedProduct && (
                  <AIAssistant
                    onApplySuggestion={handleAISuggestion}
                    productName={selectedProduct.name}
                  />
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="gallery">
            <DesignGallery
              designs={designs}
              onLoad={handleLoadDesign}
              onDelete={(id) => deleteDesignMutation.mutate(id)}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Save Dialog */}
      <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Your Design</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="design-name">Design Name</Label>
              <Input
                id="design-name"
                placeholder="My Awesome Sneakers"
                value={designName}
                onChange={(e) => setDesignName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="design-tags">Tags (comma-separated)</Label>
              <Input
                id="design-tags"
                placeholder="summer, red, sporty"
                value={designTags}
                onChange={(e) => setDesignTags(e.target.value)}
              />
            </div>
            <Button
              onClick={() => saveDesignMutation.mutate()}
              disabled={!designName.trim() || saveDesignMutation.isPending}
              className="w-full"
            >
              {saveDesignMutation.isPending ? "Saving..." : "Save Design"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
