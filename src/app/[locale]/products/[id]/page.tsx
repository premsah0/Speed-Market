import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import AddToCartButton from './AddToCartButton';
import { Clock, ShieldCheck, Star } from 'lucide-react';
import ProductCard from '@/components/ProductCard';

const DEMO_PRODUCTS = [
  { id: '1', title_en: 'Premium Rice 5KG', title_fr: 'Riz Premium 5KG', price: 12.00, image_url: 'https://placehold.co/400x400/png?text=Rice+5KG', description_en: 'High quality rice for daily family meals.', description_fr: 'Riz de haute qualité pour les repas de famille.', category_name_en: 'Grocery', category_name_fr: 'Épicerie' },
  { id: '2', title_en: 'Sunflower Oil 1L', title_fr: 'Huile de Tournesol 1L', price: 4.00, image_url: 'https://placehold.co/400x400/png?text=Oil+1L', description_en: 'Pure sunflower cooking oil.', description_fr: 'Huile de tournesol pure pour la cuisson.', category_name_en: 'Cooking', category_name_fr: 'Cuisine' },
];

export default async function ProductDetailPage({ 
  params 
}: { 
  params: Promise<{ locale: string, id: string }> 
}) {
  const { locale, id } = await params;
  const isFrench = locale === 'fr';

  const supabase = await createClient();
  const { data: productData } = await supabase
    .from('products')
    .select('*, categories(name_en, name_fr)')
    .eq('id', id)
    .single();

  const product = productData || DEMO_PRODUCTS.find(p => p.id === id);

  if (!product) {
    notFound();
  }

  const title = isFrench ? product.title_fr : product.title_en;
  const description = isFrench ? product.description_fr : product.description_en;
  // @ts-ignore
  const category = product.categories ? (isFrench ? product.categories.name_fr : product.categories.name_en) : (isFrench ? product.category_name_fr : product.category_name_en);

  // Simple recommendations list (just other fallback products for preview)
  const recommendations = DEMO_PRODUCTS.filter(p => p.id !== id).map(p => ({
    id: p.id,
    title: isFrench ? p.title_fr : p.title_en,
    price: p.price,
    imageUrl: p.image_url,
    category: isFrench ? p.category_name_fr : p.category_name_en
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50/20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-6 md:p-12 rounded-3xl border border-gray-200 shadow-sm">
        
        {/* Left Side: Images */}
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 flex items-center justify-center relative overflow-hidden aspect-square">
            <Image 
              src={product.image_url || 'https://placehold.co/400x400/png'} 
              alt={title} 
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain hover:scale-105 transition-transform duration-500"
              priority
            />
          </div>
        </div>

        {/* Right Side: Details */}
        <div className="space-y-6 flex flex-col justify-center">
          <div className="space-y-3">
            <span className="inline-flex bg-primary-green/10 text-primary-green text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border border-primary-green/20">
              {category}
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 leading-tight">{title}</h1>
            
            {/* Rating for professional look */}
            <div className="flex items-center gap-1">
              <div className="flex text-amber-400">
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
              </div>
              <span className="text-sm text-gray-700 font-extrabold">(4.9/5)</span>
            </div>
            
            <p className="text-3xl font-extrabold text-gray-950 pt-4">€ {product.price.toFixed(2)}</p>
          </div>

          <div className="text-gray-900 font-medium text-base border-y border-gray-200 py-6 my-2 leading-relaxed">
            <p>{description}</p>
          </div>

          <AddToCartButton product={{
            id: product.id,
            title: title,
            price: product.price,
            imageUrl: product.image_url
          }} />

          {/* Delivery badges */}
          <div className="grid grid-cols-2 gap-4 pt-6">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <Clock className="text-primary-green shrink-0" size={20} />
              <div>
                <p className="text-xs font-extrabold text-gray-900">Livraison en 30 mins</p>
                <p className="text-[10px] text-gray-700 font-medium">Directement chez vous</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <ShieldCheck className="text-primary-red shrink-0" size={20} />
              <div>
                <p className="text-xs font-extrabold text-gray-900">Paiement Garanti</p>
                <p className="text-[10px] text-gray-700 font-medium">À la livraison</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="mt-16 space-y-8">
          <h2 className="text-2xl font-extrabold text-gray-900">Vous aimerez aussi</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
