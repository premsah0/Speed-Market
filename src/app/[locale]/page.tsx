import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { ArrowRight, Truck, Clock, MessageSquare, ShieldCheck, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import ProductCard from '@/components/ProductCard';
import { createClient } from '@/lib/supabase/server';

const CATEGORIES = [
  { slug: 'grocery', name_en: 'Grocery', name_fr: 'Épicerie', image: 'https://placehold.co/200x200/png?text=Grocery', color: 'bg-emerald-50/70 border-emerald-100' },
  { slug: 'fruits', name_en: 'Fruits & Veggies', name_fr: 'Fruits & Légumes', image: 'https://placehold.co/200x200/png?text=Fruits', color: 'bg-amber-50/70 border-amber-100' },
  { slug: 'drinks', name_en: 'Beverages', name_fr: 'Boissons', image: 'https://placehold.co/200x200/png?text=Drinks', color: 'bg-blue-50/70 border-blue-100' },
  { slug: 'bakery', name_en: 'Bakery', name_fr: 'Boulangerie', image: 'https://placehold.co/200x200/png?text=Bakery', color: 'bg-orange-50/70 border-orange-100' },
  { slug: 'dairy', name_en: 'Dairy & Eggs', name_fr: 'Produits Laitiers', image: 'https://placehold.co/200x200/png?text=Dairy', color: 'bg-purple-50/70 border-purple-100' },
  { slug: 'cooking', name_en: 'Cooking Essentials', name_fr: 'Ingrédients de Cuisine', image: 'https://placehold.co/200x200/png?text=Cooking', color: 'bg-rose-50/70 border-rose-100' }
];

const FALLBACK_PRODUCTS = [
  { id: '1', title: 'Premium Rice 5KG', price: 12.00, imageUrl: 'https://placehold.co/400x400/png?text=Rice+5KG', category: 'Grocery' },
  { id: '2', title: 'Sunflower Oil 1L', price: 4.00, imageUrl: 'https://placehold.co/400x400/png?text=Oil+1L', category: 'Cooking' },
  { id: '3', title: 'Fresh Bananas', price: 2.00, imageUrl: 'https://placehold.co/400x400/png?text=Bananas', category: 'Fruits' },
  { id: '4', title: 'Coca-Cola 1.5L', price: 3.00, imageUrl: 'https://placehold.co/400x400/png?text=Coca-Cola', category: 'Drinks' },
];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations('HomePage');
  const isFrench = locale === 'fr';

  const supabase = await createClient();
  const { data: featuredData } = await supabase
    .from('products')
    .select('id, title_en, title_fr, price, image_url, categories(name_en, name_fr)')
    .eq('is_featured', true)
    .eq('is_available', true)
    .limit(4);

  const featuredProducts = featuredData && featuredData.length > 0 
    ? featuredData.map((p) => ({
        id: p.id,
        title: isFrench ? p.title_fr : p.title_en,
        price: p.price,
        imageUrl: p.image_url,
        // @ts-ignore
        category: isFrench ? p.categories?.name_fr : p.categories?.name_en
      }))
    : FALLBACK_PRODUCTS;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      
      {/* Hero Section */}
      <section className="relative bg-white border-b border-gray-200 py-12 md:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 md:space-y-8 z-10">
            <span className="inline-flex bg-primary-green/10 text-primary-green font-extrabold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full border border-primary-green/20">
              ⚡ Livraison en 15-30 minutes à Fomboni
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-none">
              {isFrench ? 'Vos Courses Livrées' : 'Your Groceries Delivered'}{' '}
              <span className="text-primary-red">En Quelques Minutes</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-700 font-medium max-w-lg leading-relaxed">
              {t('hero_subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                href="/products" 
                className="flex items-center justify-center gap-2 bg-primary-red text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-primary-red/90 transition-all hover:scale-[1.02] active:scale-95 shadow-md shadow-primary-red/20"
              >
                {t('shop_now')}
                <ArrowRight size={20} />
              </Link>
            </div>
          </div>
          
          <div className="relative aspect-video lg:aspect-square w-full rounded-3xl overflow-hidden shadow-xl border border-gray-200 bg-gray-50">
            <Image
              src="https://placehold.co/800x800/png?text=SPEEDMARKET"
              alt="Grocery Delivery"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-gray-50 border border-gray-200">
              <div className="p-3 bg-primary-green/10 rounded-xl text-primary-green shrink-0">
                <Truck size={24} />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-gray-900">{t('fast_delivery')}</h3>
                <p className="text-xs text-gray-700 font-medium">Livraison ultra rapide</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-gray-50 border border-gray-200">
              <div className="p-3 bg-primary-red/10 rounded-xl text-primary-red shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-gray-900">Service 7j/7</h3>
                <p className="text-xs text-gray-700 font-medium">Pendant nos heures d'ouverture</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-gray-50 border border-gray-200">
              <div className="p-3 bg-primary-green/10 rounded-xl text-primary-green shrink-0">
                <MessageSquare size={24} />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-gray-900">{t('whatsapp_order')}</h3>
                <p className="text-xs text-gray-700 font-medium">Idéal pour la diaspora</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5 rounded-2xl bg-gray-50 border border-gray-200">
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500 shrink-0">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-gray-900">100% Sécurisé</h3>
                <p className="text-xs text-gray-700 font-medium">Paiement à la livraison</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">
                {t('shop_by_category')}
              </h2>
              <p className="text-gray-700 font-medium mt-1">Parcourez nos rayons en ligne</p>
            </div>
            <Link href="/products" className="text-primary-red font-extrabold text-sm flex items-center gap-1 hover:underline">
              Tout Voir <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {CATEGORIES.map((cat) => (
              <Link 
                key={cat.slug} 
                href={`/products?category=${cat.slug}`}
                className={`group flex flex-col items-center p-6 rounded-2xl border ${cat.color} hover:shadow-md transition-shadow`}
              >
                <div className="relative w-20 h-20 mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Image
                    src={cat.image}
                    alt={isFrench ? cat.name_fr : cat.name_en}
                    fill
                    sizes="80px"
                    className="object-contain"
                  />
                </div>
                <span className="font-extrabold text-sm text-gray-900 text-center line-clamp-1">
                  {isFrench ? cat.name_fr : cat.name_en}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">
              {t('featured_products')}
            </h2>
            <p className="text-gray-700 font-medium mt-1">Les produits les plus demandés en ce moment</p>
          </div>
          <Link href="/products" className="text-primary-red font-extrabold text-sm flex items-center gap-1 hover:underline">
            Voir Tout <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      
    </div>
  );
}
