-- Create products table with sneaker models
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  base_image TEXT NOT NULL,
  customizable_parts TEXT[] NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create materials table
CREATE TABLE public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  preview_image TEXT
);

-- Create colors table
CREATE TABLE public.colors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  hex_code TEXT NOT NULL,
  category TEXT NOT NULL
);

-- Create saved designs table
CREATE TABLE public.designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  customizations JSONB NOT NULL,
  preview_image TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;

-- Products are public (read-only)
CREATE POLICY "Anyone can view products"
  ON public.products FOR SELECT
  USING (true);

-- Materials are public (read-only)
CREATE POLICY "Anyone can view materials"
  ON public.materials FOR SELECT
  USING (true);

-- Colors are public (read-only)
CREATE POLICY "Anyone can view colors"
  ON public.colors FOR SELECT
  USING (true);

-- Users can only view their own designs
CREATE POLICY "Users can view their own designs"
  ON public.designs FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own designs
CREATE POLICY "Users can create their own designs"
  ON public.designs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own designs
CREATE POLICY "Users can update their own designs"
  ON public.designs FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own designs
CREATE POLICY "Users can delete their own designs"
  ON public.designs FOR DELETE
  USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for designs table
CREATE TRIGGER update_designs_updated_at
  BEFORE UPDATE ON public.designs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample products
INSERT INTO public.products (name, base_image, customizable_parts) VALUES
  ('Air Max 90', '/images/airmax-base.png', ARRAY['upper', 'sole', 'laces', 'swoosh']),
  ('Jordan 1', '/images/jordan-base.png', ARRAY['upper', 'sole', 'laces', 'swoosh', 'collar']),
  ('Dunk Low', '/images/dunk-base.png', ARRAY['upper', 'sole', 'laces', 'swoosh']);

-- Insert sample materials
INSERT INTO public.materials (name, type, preview_image) VALUES
  ('Leather', 'premium', '/images/leather.jpg'),
  ('Canvas', 'casual', '/images/canvas.jpg'),
  ('Suede', 'premium', '/images/suede.jpg'),
  ('Mesh', 'sporty', '/images/mesh.jpg');

-- Insert sample colors
INSERT INTO public.colors (name, hex_code, category) VALUES
  ('Classic Red', '#DC2626', 'bold'),
  ('Deep Navy', '#1E3A8A', 'classic'),
  ('Electric Blue', '#3B82F6', 'bold'),
  ('Pure White', '#FFFFFF', 'classic'),
  ('Carbon Black', '#0F172A', 'classic'),
  ('Sunset Orange', '#F97316', 'bold'),
  ('Forest Green', '#16A34A', 'bold'),
  ('Royal Purple', '#9333EA', 'bold');