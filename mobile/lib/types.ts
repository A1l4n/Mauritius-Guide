export type Business = {
  id: string;
  owner_id: string | null;
  name: string;
  type: string;
  location: string;
  description: string;
  price_range: string | null;
  contact: string | null;
  website: string | null;
  badge: string | null;
  featured: boolean;
  created_at: string;
  updated_at: string;
};

export type BusinessPhoto = {
  id: string;
  business_id: string;
  storage_path: string;
  sort_order: number;
  created_at: string;
};

export type Deal = {
  id: string;
  business_id: string | null;
  title: string | null;
  offer: string;
  when_text: string | null;
  code: string | null;
  category: string | null;
  affiliate_code: string | null;
  is_active: boolean;
  created_at: string;
};

