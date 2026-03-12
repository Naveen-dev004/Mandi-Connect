-- KisanSetu Database Schema for Nipani AgroDirect
-- Offline-first marketplace with RLS

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE (extends auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone TEXT,
  full_name TEXT,
  village TEXT,
  district TEXT DEFAULT 'Belgaum',
  state TEXT DEFAULT 'Karnataka',
  -- Role: 'kisan' (farmer), 'vyapari' (retailer), 'truck' (driver)
  role TEXT NOT NULL CHECK (role IN ('kisan', 'vyapari', 'truck')) DEFAULT 'kisan',
  upi_id TEXT,
  profile_image_url TEXT,
  language TEXT DEFAULT 'hi' CHECK (language IN ('hi', 'mr', 'kn', 'en')),
  low_data_mode BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles 
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles 
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles 
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles 
  FOR DELETE USING (auth.uid() = id);
-- Allow vyaparis to view kisan profiles (for marketplace)
CREATE POLICY "profiles_vyapari_view_kisans" ON public.profiles
  FOR SELECT USING (
    role = 'kisan' OR auth.uid() = id
  );

-- ============================================
-- HARVESTS TABLE (Kisan listings)
-- ============================================
CREATE TABLE IF NOT EXISTS public.harvests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  crop_type TEXT NOT NULL,
  quantity_kg NUMERIC NOT NULL CHECK (quantity_kg > 0),
  price_per_kg NUMERIC NOT NULL CHECK (price_per_kg > 0),
  quality_grade TEXT CHECK (quality_grade IN ('A', 'B', 'C')),
  harvest_date DATE,
  available_from DATE DEFAULT CURRENT_DATE,
  available_until DATE,
  pickup_village TEXT,
  pickup_district TEXT DEFAULT 'Belgaum',
  description TEXT,
  image_url TEXT,
  -- Status: 'draft', 'listed', 'reserved', 'sold', 'expired'
  status TEXT DEFAULT 'listed' CHECK (status IN ('draft', 'listed', 'reserved', 'sold', 'expired')),
  -- Offline sync fields
  local_id TEXT, -- Client-side generated ID for offline items
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.harvests ENABLE ROW LEVEL SECURITY;

-- Harvests policies
CREATE POLICY "harvests_owner_all" ON public.harvests
  FOR ALL USING (auth.uid() = user_id);
-- Allow all authenticated users to view listed harvests
CREATE POLICY "harvests_view_listed" ON public.harvests
  FOR SELECT USING (status = 'listed');

-- ============================================
-- ORDERS TABLE (Vyapari purchases)
-- ============================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  harvest_id UUID NOT NULL REFERENCES public.harvests(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quantity_kg NUMERIC NOT NULL CHECK (quantity_kg > 0),
  price_per_kg NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  -- Payment: 'pending', 'upi_initiated', 'paid', 'cod_pending', 'completed'
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'upi_initiated', 'paid', 'cod_pending', 'completed')),
  payment_method TEXT CHECK (payment_method IN ('upi', 'cod')),
  upi_transaction_id TEXT,
  -- Delivery: 'pending', 'scheduled', 'in_transit', 'delivered'
  delivery_status TEXT DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'scheduled', 'in_transit', 'delivered')),
  delivery_date DATE,
  truck_booking_id UUID,
  notes TEXT,
  -- Offline sync
  local_id TEXT,
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Orders policies
CREATE POLICY "orders_buyer_seller" ON public.orders
  FOR ALL USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- ============================================
-- TRUCK BOOKINGS TABLE (Mandi Connect)
-- ============================================
CREATE TABLE IF NOT EXISTS public.truck_bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  driver_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  -- Route info
  origin_village TEXT NOT NULL,
  origin_district TEXT DEFAULT 'Belgaum',
  destination_mandi TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  departure_time TIME,
  -- Capacity
  total_capacity_kg NUMERIC NOT NULL CHECK (total_capacity_kg > 0),
  booked_capacity_kg NUMERIC DEFAULT 0,
  available_capacity_kg NUMERIC GENERATED ALWAYS AS (total_capacity_kg - booked_capacity_kg) STORED,
  price_per_kg NUMERIC NOT NULL,
  -- Status: 'open', 'filling', 'full', 'in_transit', 'completed', 'cancelled'
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'filling', 'full', 'in_transit', 'completed', 'cancelled')),
  vehicle_number TEXT,
  driver_phone TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.truck_bookings ENABLE ROW LEVEL SECURITY;

-- Truck bookings policies - everyone can view, drivers can manage their own
CREATE POLICY "truck_bookings_view_all" ON public.truck_bookings
  FOR SELECT USING (true);
CREATE POLICY "truck_bookings_driver_manage" ON public.truck_bookings
  FOR ALL USING (auth.uid() = driver_id);
-- Allow any authenticated user to create (for community bookings)
CREATE POLICY "truck_bookings_create" ON public.truck_bookings
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- BULK BUY GROUPS (Community buying)
-- ============================================
CREATE TABLE IF NOT EXISTS public.bulk_buy_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  harvest_id UUID NOT NULL REFERENCES public.harvests(id) ON DELETE CASCADE,
  truck_booking_id UUID REFERENCES public.truck_bookings(id) ON DELETE SET NULL,
  organizer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_quantity_kg NUMERIC NOT NULL,
  current_quantity_kg NUMERIC DEFAULT 0,
  price_per_kg NUMERIC NOT NULL,
  -- Status: 'forming', 'ready', 'ordered', 'delivered'
  status TEXT DEFAULT 'forming' CHECK (status IN ('forming', 'ready', 'ordered', 'delivered')),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.bulk_buy_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bulk_buy_groups_view_all" ON public.bulk_buy_groups
  FOR SELECT USING (true);
CREATE POLICY "bulk_buy_groups_organizer" ON public.bulk_buy_groups
  FOR ALL USING (auth.uid() = organizer_id);
CREATE POLICY "bulk_buy_groups_create" ON public.bulk_buy_groups
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================
-- BULK BUY PARTICIPANTS
-- ============================================
CREATE TABLE IF NOT EXISTS public.bulk_buy_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES public.bulk_buy_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quantity_kg NUMERIC NOT NULL CHECK (quantity_kg > 0),
  payment_status TEXT DEFAULT 'pending',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

ALTER TABLE public.bulk_buy_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "bulk_buy_participants_view" ON public.bulk_buy_participants
  FOR SELECT USING (true);
CREATE POLICY "bulk_buy_participants_own" ON public.bulk_buy_participants
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- TRANSACTIONS (UPI Payment tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  amount NUMERIC NOT NULL,
  -- Type: 'credit' (received), 'debit' (paid)
  type TEXT NOT NULL CHECK (type IN ('credit', 'debit')),
  payment_method TEXT DEFAULT 'upi',
  upi_transaction_id TEXT,
  -- Status: 'pending', 'completed', 'failed'
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "transactions_own" ON public.transactions
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- AUTO-CREATE PROFILE TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role, village, language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL),
    COALESCE(NEW.raw_user_meta_data ->> 'phone', NULL),
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'kisan'),
    COALESCE(NEW.raw_user_meta_data ->> 'village', NULL),
    COALESCE(NEW.raw_user_meta_data ->> 'language', 'hi')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- UPDATE TIMESTAMP TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER harvests_updated_at
  BEFORE UPDATE ON public.harvests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER truck_bookings_updated_at
  BEFORE UPDATE ON public.truck_bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_harvests_status ON public.harvests(status);
CREATE INDEX IF NOT EXISTS idx_harvests_crop_type ON public.harvests(crop_type);
CREATE INDEX IF NOT EXISTS idx_harvests_user_id ON public.harvests(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON public.orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_truck_bookings_date ON public.truck_bookings(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_truck_bookings_status ON public.truck_bookings(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ============================================
-- ENABLE REALTIME
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.harvests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.truck_bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bulk_buy_groups;
