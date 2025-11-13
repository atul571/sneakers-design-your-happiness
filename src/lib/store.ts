import { create } from 'zustand';

export interface Customization {
  part: string;
  color?: string;
  material?: string;
}

export interface Design {
  id?: string;
  name: string;
  productId: string;
  customizations: Record<string, { color?: string; material?: string }>;
  text?: string;
  previewImage?: string;
  tags?: string[];
}

interface CustomizerState {
  selectedProduct: any | null;
  customizations: Record<string, { color?: string; material?: string }>;
  customText: string;
  designs: any[];
  setSelectedProduct: (product: any) => void;
  updateCustomization: (part: string, updates: { color?: string; material?: string }) => void;
  setCustomText: (text: string) => void;
  resetCustomizations: () => void;
  setDesigns: (designs: any[]) => void;
  addDesign: (design: any) => void;
  removeDesign: (id: string) => void;
}

export const useCustomizerStore = create<CustomizerState>((set) => ({
  selectedProduct: null,
  customizations: {},
  customText: '',
  designs: [],
  setSelectedProduct: (product) => set({ selectedProduct: product, customizations: {} }),
  updateCustomization: (part, updates) =>
    set((state) => ({
      customizations: {
        ...state.customizations,
        [part]: { ...state.customizations[part], ...updates },
      },
    })),
  setCustomText: (text) => set({ customText: text }),
  resetCustomizations: () => set({ customizations: {}, customText: '' }),
  setDesigns: (designs) => set({ designs }),
  addDesign: (design) => set((state) => ({ designs: [design, ...state.designs] })),
  removeDesign: (id) => set((state) => ({ designs: state.designs.filter((d) => d.id !== id) })),
}));
