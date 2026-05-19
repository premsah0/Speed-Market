'use client';

import { useTranslations } from 'next-intl';
import { useCartStore } from '@/store/cartStore';
import { Link } from '@/i18n/routing';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import Image from 'next/image';

export default function CartPage() {
  const t = useTranslations('Cart');
  const { items, updateQuantity, removeItem, getTotalPrice } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 bg-gray-50/20">
        <div className="p-6 bg-gray-100 rounded-full mb-6">
          <ShoppingBag size={48} className="text-gray-500" />
        </div>
        <h2 className="text-2xl font-extrabold mb-2 text-gray-900">{t('empty')}</h2>
        <p className="text-gray-700 font-medium mb-8">Il semble que vous n'ayez rien ajouté à votre panier.</p>
        <Link 
          href="/products"
          className="bg-primary-green text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-green/90 transition-colors shadow-lg shadow-primary-green/10"
        >
          Retour aux achats
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50/20">
      <h1 className="text-3xl font-extrabold mb-8 text-gray-900">{t('title')}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Cart items list */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li key={item.id} className="p-6 flex flex-col sm:flex-row items-center gap-6 hover:bg-gray-50/50 transition-colors">
                <div className="relative w-20 h-20 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-gray-200">
                  <Image 
                    src={item.imageUrl || 'https://placehold.co/400x400/png'} 
                    alt={item.title} 
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                
                <div className="flex-grow text-center sm:text-left">
                  <h3 className="font-extrabold text-base text-gray-900 leading-snug">{item.title}</h3>
                  <p className="text-primary-green font-extrabold mt-1 text-sm">€ {item.price.toFixed(2)}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-gray-50 text-gray-900 rounded-xl p-1 border border-gray-200">
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-colors font-bold text-gray-700"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center font-extrabold text-sm">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-colors font-bold text-gray-700"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="text-gray-500 hover:text-primary-red p-2 hover:bg-red-50 rounded-lg transition-colors"
                    aria-label={t('remove')}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Cart summary */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-6">
          <h3 className="font-extrabold text-lg text-gray-900 border-b border-gray-200 pb-3">Détails du paiement</h3>
          
          <div className="space-y-3 font-bold text-sm">
            <div className="flex justify-between text-gray-700">
              <span>Sous-total</span>
              <span className="text-gray-900">€ {getTotalPrice().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-primary-green">
              <span>Frais de livraison</span>
              <span>Gratuit</span>
            </div>
            <div className="pt-4 border-t border-gray-200 flex justify-between items-center text-lg font-extrabold">
              <span className="text-gray-900">Total</span>
              <span className="text-primary-green">€ {getTotalPrice().toFixed(2)}</span>
            </div>
          </div>

          <Link 
            href="/checkout"
            className="w-full bg-primary-red text-white py-4 rounded-xl font-bold text-base text-center hover:bg-primary-red/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-red/20"
          >
            {t('checkout')}
            <ArrowRight size={18} />
          </Link>
        </div>

      </div>
    </div>
  );
}
