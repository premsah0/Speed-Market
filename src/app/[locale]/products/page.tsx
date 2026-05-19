import { getTranslations } from 'next-intl/server';
import ProductCard from '@/components/ProductCard';
import { createClient } from '@/lib/supabase/server';
import { Link } from '@/i18n/routing';

const CATEGORIES = [
  { slug: 'all', name_en: 'All Categories', name_fr: 'Toutes les Catégories' },
  { slug: 'grocery', name_en: 'Grocery', name_fr: 'Épicerie' },
  { slug: 'fruits', name_en: 'Fruits & Veggies', name_fr: 'Fruits & Légumes' },
  { slug: 'drinks', name_en: 'Beverages', name_fr: 'Boissons' },
  { slug: 'bakery', name_en: 'Bakery', name_fr: 'Boulangerie' },
  { slug: 'dairy', name_en: 'Dairy & Eggs', name_fr: 'Produits Laitiers' },
  { slug: 'cooking', name_en: 'Cooking Essentials', name_fr: 'Cuisine' }
];

const FALLBACK_PRODUCTS = [
  { id: '1', title: 'Premium Rice 5KG', price: 12.00, imageUrl: 'https://placehold.co/400x400/png?text=Rice+5KG', category: 'Grocery', slug: 'grocery' },
  { id: '2', title: 'Sunflower Oil 1L', price: 4.00, imageUrl: 'https://placehold.co/400x400/png?text=Oil+1L', category: 'Cooking', slug: 'cooking' },
  { id: '3', title: 'Fresh Bananas', price: 2.00, imageUrl: 'https://placehold.co/400x400/png?text=Bananas', category: 'Fruits', slug: 'fruits' },
  { id: '4', title: 'Coca-Cola 1.5L', price: 3.00, imageUrl: 'https://placehold.co/400x400/png?text=Coca-Cola', category: 'Drinks', slug: 'drinks' },
  { id: '5', title: 'Fresh Bread', price: 1.00, imageUrl: 'https://placehold.co/400x400/png?text=Bread', category: 'Bakery', slug: 'bakery' },
  { id: '6', title: 'Eggs Pack (12)', price: 5.00, imageUrl: 'https://placehold.co/400x400/png?text=Eggs', category: 'Dairy', slug: 'dairy' },
];

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ProductsPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { category = 'all', q = '' } = await searchParams;
  const t = await getTranslations('Products');
  const isFrench = locale === 'fr';

  const supabase = await createClient();
  
  // Base query
  let query = supabase
    .from('products')
    .select('id, title_en, title_fr, price, image_url, categories(name_en, name_fr, slug)')
    .eq('is_available', true);

  if (category !== 'all') {
    const { data: categoryData } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', category)
      .single();
    
    if (categoryData) {
      query = query.eq('category_id', categoryData.id);
    }
  }

  if (q) {
    query = query.or(`title_en.ilike.%${q}%,title_fr.ilike.%${q}%`);
  }

  const { data: productsData } = await query;

  const products = productsData && productsData.length > 0 
    ? productsData.map((p) => ({
        id: p.id,
        title: isFrench ? p.title_fr : p.title_en,
        price: p.price,
        imageUrl: p.image_url,
        // @ts-ignore
        category: isFrench ? p.categories?.name_fr : p.categories?.name_en,
        // @ts-ignore
        slug: p.categories?.slug
      }))
    : FALLBACK_PRODUCTS.filter(p => {
        const matchesCategory = category === 'all' || p.slug === category;
        const matchesSearch = !q || p.title.toLowerCase().includes(q.toLowerCase());
        return matchesCategory && matchesSearch;
      });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50/20">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Category Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h2 className="font-extrabold text-lg text-gray-900 mb-4">
              {isFrench ? 'Rayons' : 'Categories'}
            </h2>
            <ul className="space-y-1.5">
              {CATEGORIES.map((cat) => {
                const isActive = category === cat.slug;
                const name = isFrench ? cat.name_fr : cat.name_en;
                
                return (
                  <li key={cat.slug}>
                    <Link
                      href={cat.slug === 'all' ? '/products' : `/products?category=${cat.slug}`}
                      className={`block px-3 py-2.5 rounded-xl text-sm font-extrabold transition-all ${
                        isActive
                          ? 'bg-primary-green/10 text-primary-green shadow-sm'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      {name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Product Grid Container */}
        <div className="flex-grow space-y-8">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
            <h1 className="font-extrabold text-xl text-gray-900">
              {products.length} {isFrench ? 'Produits Trouvés' : 'Products Found'}
            </h1>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
              <p className="text-gray-500 font-extrabold">{t('no_results')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
