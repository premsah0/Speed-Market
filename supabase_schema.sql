-- SPEEDMARKET Database Schema

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Table: profiles (Extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  role text default 'user' check (role in ('user', 'admin')),
  full_name text,
  phone text,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: categories
create table categories (
  id uuid default uuid_generate_v4() primary key,
  name_en text not null,
  name_fr text not null,
  slug text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: products
create table products (
  id uuid default uuid_generate_v4() primary key,
  category_id uuid references categories(id) on delete set null,
  title_en text not null,
  title_fr text not null,
  description_en text,
  description_fr text,
  price numeric(10, 2) not null,
  stock_quantity integer default 0 not null,
  image_url text,
  is_featured boolean default false,
  is_available boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: orders
create table orders (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  customer_note text,
  total_amount numeric(10, 2) not null,
  delivery_fee numeric(10, 2) default 0 not null,
  status text default 'pending' check (status in ('pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled')),
  gps_coordinates text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: order_items
create table order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) on delete cascade not null,
  product_id uuid references products(id) on delete set null,
  product_title text not null,
  product_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: settings
create table settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: banners
create table banners (
  id uuid default uuid_generate_v4() primary key,
  title_en text,
  title_fr text,
  image_url text not null,
  link_url text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);


-- ROW LEVEL SECURITY POLICIES

-- Profiles
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone." on profiles for select using (true);
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);

-- Categories
alter table categories enable row level security;
create policy "Categories are viewable by everyone." on categories for select using (true);
-- Admin only for all other operations (Placeholder for admin checks - normally we'd check if auth.uid() has role 'admin' in profiles)
create policy "Admins can insert categories" on categories for insert with check (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Admins can update categories" on categories for update using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Admins can delete categories" on categories for delete using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Products
alter table products enable row level security;
create policy "Products are viewable by everyone." on products for select using (true);
create policy "Admins can insert products" on products for insert with check (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Admins can update products" on products for update using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Admins can delete products" on products for delete using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Orders
alter table orders enable row level security;
create policy "Users can view own orders" on orders for select using (auth.uid() = user_id);
create policy "Admins can view all orders" on orders for select using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Users can create orders" on orders for insert with check (auth.uid() = user_id);
create policy "Admins can update orders" on orders for update using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Order Items
alter table order_items enable row level security;
create policy "Users can view own order items" on order_items for select using (
  exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);
create policy "Admins can view all order items" on order_items for select using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Users can create order items" on order_items for insert with check (
  exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);

-- Settings
alter table settings enable row level security;
create policy "Settings viewable by everyone" on settings for select using (true);
create policy "Admins can update settings" on settings for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Banners
alter table banners enable row level security;
create policy "Banners viewable by everyone" on banners for select using (true);
create policy "Admins can modify banners" on banners for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Function to handle new user registration and profile creation
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'user');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Seed Data (Admin user creation should be done via Supabase Auth Dashboard/API, then set role to 'admin' in profiles table)

-- Demo Categories
INSERT INTO categories (name_en, name_fr, slug) VALUES
('Grocery', 'Épicerie', 'grocery'),
('Fruits', 'Fruits', 'fruits'),
('Drinks', 'Boissons', 'drinks'),
('Bakery', 'Boulangerie', 'bakery'),
('Dairy', 'Produits Laitiers', 'dairy'),
('Cooking', 'Cuisine', 'cooking')
ON CONFLICT (slug) DO NOTHING;

-- Demo Products (Assuming category IDs will be handled, we can just use subqueries)
INSERT INTO products (category_id, title_en, title_fr, description_en, description_fr, price, stock_quantity, image_url, is_featured, is_available) VALUES
(
  (SELECT id FROM categories WHERE slug = 'grocery'),
  'Premium Rice 5KG', 'Riz Premium 5KG',
  'High quality rice for daily family meals.', 'Riz de haute qualité pour les repas de famille.',
  12.00, 100, 'https://placehold.co/400x400/png?text=Rice+5KG', true, true
),
(
  (SELECT id FROM categories WHERE slug = 'cooking'),
  'Sunflower Oil 1L', 'Huile de Tournesol 1L',
  'Pure sunflower cooking oil.', 'Huile de tournesol pure pour la cuisson.',
  4.00, 50, 'https://placehold.co/400x400/png?text=Oil+1L', true, true
),
(
  (SELECT id FROM categories WHERE slug = 'fruits'),
  'Fresh Bananas', 'Bananes Fraîches',
  'Fresh local bananas from Mohéli.', 'Bananes locales fraîches de Mohéli.',
  2.00, 200, 'https://placehold.co/400x400/png?text=Bananas', true, true
),
(
  (SELECT id FROM categories WHERE slug = 'drinks'),
  'Coca-Cola 1.5L', 'Coca-Cola 1.5L',
  'Cold refreshing soft drink.', 'Boisson rafraîchissante et froide.',
  3.00, 80, 'https://placehold.co/400x400/png?text=Coca-Cola', false, true
),
(
  (SELECT id FROM categories WHERE slug = 'bakery'),
  'Fresh Bread', 'Pain Frais',
  'Freshly baked bread every morning.', 'Pain cuit frais tous les matins.',
  1.00, 40, 'https://placehold.co/400x400/png?text=Bread', false, true
),
(
  (SELECT id FROM categories WHERE slug = 'dairy'),
  'Eggs Pack (12)', 'Pack d''œufs (12)',
  'Farm fresh eggs pack.', 'Pack d''œufs frais de la ferme.',
  5.00, 60, 'https://placehold.co/400x400/png?text=Eggs', false, true
);
