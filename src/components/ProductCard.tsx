'use client';

import { useCartStore } from '@/store/cartStore';
import { useTranslations } from 'next-intl';
import { Plus, Minus } from 'lucide-react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { useState, useEffect } from 'react';

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    price: number;
    imageUrl: string;
    category: string;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const t = useTranslations('Common');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const items = useCartStore((state) => state.items);

  const cartItem = items.find(i => i.id === product.id);
  const quantity = mounted && cartItem ? cartItem.quantity : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl,
    });
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      removeItem(product.id);
    }
  };

  return (
    <Link href={`/products/${product.id}`} className="group block bg-white rounded-2xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow relative overflow-hidden h-full flex flex-col">
      <div className="aspect-square bg-gray-50 rounded-xl mb-4 relative overflow-hidden flex items-center justify-center border border-gray-100">
        <Image 
          src={product.imageUrl || 'https://placehold.co/400x400/png'} 
          alt={product.title} 
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-110 transition-transform duration-500 ease-in-out"
        />
        {/* Fake Stock Badge */}
        <span className="absolute top-2 left-2 bg-white/95 text-[10px] font-bold px-2 py-1 rounded-md text-primary-green shadow-sm border border-gray-100">
          En Stock
        </span>
      </div>
      
      <p className="text-[10px] text-gray-500 mb-1 uppercase tracking-wider font-extrabold">{product.category}</p>
      <h3 className="font-extrabold text-sm sm:text-base text-gray-900 group-hover:text-primary-red transition-colors line-clamp-2 leading-tight mb-2 flex-grow">{product.title}</h3>
      
      <div className="flex items-end justify-between mt-auto pt-2">
        <div>
          <span className="font-extrabold text-lg sm:text-xl text-gray-950">€ {product.price.toFixed(2)}</span>
        </div>
        
        <div onClick={(e) => e.preventDefault()}>
          {quantity === 0 ? (
            <button 
              onClick={handleAdd}
              className="bg-primary-red/10 text-primary-red px-4 py-2 rounded-lg font-extrabold hover:bg-primary-red hover:text-white transition-colors text-sm border border-primary-red/20"
            >
              {t('add_to_cart')}
            </button>
          ) : (
            <div className="flex items-center bg-primary-green text-white rounded-lg overflow-hidden shadow-sm">
              <button 
                onClick={handleDecrement}
                className="w-8 h-8 flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                <Minus size={16} strokeWidth={3} />
              </button>
              <span className="w-6 text-center font-extrabold text-sm">{quantity}</span>
              <button 
                onClick={handleIncrement}
                className="w-8 h-8 flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                <Plus size={16} strokeWidth={3} />
              </button>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
