import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useCustomizerStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductSelector } from "@/components/customizer/ProductSelector";
import { CustomizationPanel } from "@/components/customizer/CustomizationPanel";
import { PreviewCanvas } from "@/components/customizer/PreviewCanvas";
import { DesignGallery } from "@/components/customizer/DesignGallery";
import { AIAssistant } from "@/components/customizer/AIAssistant";
import { Footprints, LogOut, Save, Loader2 } from "lucide-react";
import { mockApi, MockDesign } from "@/lib/mockApi";

interface CurrentUser {
  id: string;
  email: string;
}

export default function Dashboard() {
  const [designName, setDesignName] = useState("");
  const [designTags, setDesignTags] = useState("");
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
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

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      const user = await mockApi.getCurrentUser();
      if (!isMounted) return;

      if (!user) {
        navigate("/login", { replace: true });
        return;
      }

      setCurrentUser({ id: user.id, email: user.email });
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: () => mockApi.getProducts(),
  });

  const { data: colors } = useQuery({
    queryKey: ["colors"],
    queryFn: () => mockApi.getColors(),
  });

  const { data: materials } = useQuery({
    queryKey: ["materials"],
    queryFn: () => mockApi.getMaterials(),
  });

  const { data: userDesigns } = useQuery({
    queryKey: ["designs", currentUser?.id],
    queryFn: () => mockApi.getDesigns(currentUser!.id),
    enabled: Boolean(currentUser),
  });

  useEffect(() => {
    if (userDesigns) {
      setDesigns(userDesigns);
    }
  }, [userDesigns, setDesigns]);

  const saveDesignMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Not authenticated");
      if (!selectedProduct) throw new Error("No product selected");
      if (!designName.trim()) throw new Error("Please give your design a name");

      return mockApi.saveDesign({
        userId: currentUser.id,
        productId: selectedProduct.id,
        name: designName.trim(),
        customizations,
        customText,
        tags: designTags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });
    },
    onSuccess: (savedDesign) => {
      addDesign(savedDesign);
      queryClient.invalidateQueries({ queryKey: ["designs", currentUser?.id] });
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
        description: error.message || "Unable to save design",
        variant: "destructive",
      });
    },
  });

  const deleteDesignMutation = useMutation({
    mutationFn: async (id: string) => {
      await mockApi.deleteDesign(id);
    },
    onSuccess: (_data, id) => {
      removeDesign(id);
      queryClient.invalidateQueries({ queryKey: ["designs", currentUser?.id] });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Could not delete design",
        variant: "destructive",
      });
    },
  });

  const handleLogout = async () => {
    await mockApi.logout();
    navigate("/login");
  };

  const handleLoadDesign = (design: MockDesign) => {
    const product = products?.find((p) => p.id === design.product_id);
    if (product) {
      setSelectedProduct(product);
      resetCustomizations();
      Object.entries(design.customizations).forEach(([part, value]) => {
        updateCustomization(part, value);
      });
      setCustomText(design.custom_text || "");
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

    if (suggestion.text) {
      setCustomText(suggestion.text);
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

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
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

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="customizer" className="space-y-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="customizer">Customizer</TabsTrigger>
            <TabsTrigger value="gallery">My Gallery</TabsTrigger>
          </TabsList>

          <TabsContent value="customizer" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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

              <div className="lg:col-span-2 space-y-6">
                <div className="aspect-[16/10] w-full">
                  <PreviewCanvas
                    product={selectedProduct}
                    customizations={customizations}
                    customText={customText}
                  />
                </div>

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
