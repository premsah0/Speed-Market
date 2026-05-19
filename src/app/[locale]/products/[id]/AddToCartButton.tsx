'use client';

import { useCartStore } from '@/store/cartStore';
import { useTranslations } from 'next-intl';
import { ShoppingBag, Plus, Minus } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Props {
  product: {
    id: string;
    title: string;
    price: number;
    imageUrl: string;
  };
}

export default function AddToCartButton({ product }: Props) {
  const t = useTranslations('Products');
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

  const handleAdd = () => {
    addItem({ ...product, quantity: 1 });
  };

  const handleIncrement = () => {
    updateQuantity(product.id, quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      removeItem(product.id);
    }
  };

  return (
    <div className="space-y-6 pt-4">
      {quantity === 0 ? (
        <button
          onClick={handleAdd}
          className="w-full md:w-auto flex items-center justify-center gap-3 px-10 py-4 rounded-xl text-lg font-bold transition-all shadow-lg bg-primary-red text-white hover:bg-primary-red/90 hover:scale-[1.02] active:scale-95 shadow-primary-red/20"
        >
          <ShoppingBag size={24} />
          {t('add_to_cart')}
        </button>
      ) : (
        <div className="flex items-center gap-6">
          <div className="flex items-center bg-primary-green text-white rounded-xl overflow-hidden shadow-md shadow-primary-green/20">
            <button 
              onClick={handleDecrement}
              className="w-12 h-12 flex items-center justify-center hover:bg-white/20 transition-colors font-bold text-xl"
            >
              <Minus size={20} strokeWidth={3} />
            </button>
            <span className="w-14 text-center font-extrabold text-lg">{quantity}</span>
            <button 
              onClick={handleIncrement}
              className="w-12 h-12 flex items-center justify-center hover:bg-white/20 transition-colors font-bold text-xl"
            >
              <Plus size={20} strokeWidth={3} />
            </button>
          </div>
          <span className="text-sm font-bold text-primary-green uppercase tracking-wider">Dans votre panier</span>
        </div>
      )}
    </div>
  );
}
