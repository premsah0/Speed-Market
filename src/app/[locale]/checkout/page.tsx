'use client';

import { useTranslations } from 'next-intl';
import { useCartStore } from '@/store/cartStore';
import { useRouter } from '@/i18n/routing';
import { useState } from 'react';
import { MapPin, Phone, User, FileText, ChevronRight, ShoppingBag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createClient } from '@/lib/supabase/client';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  phone: z.string().min(8, 'Numéro de téléphone invalide'),
  address: z.string().min(5, 'L\'adresse doit contenir au moins 5 caractères'),
  note: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const t = useTranslations('Checkout');
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, trigger, formState: { errors }, getValues } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
  });

  const handleNextStep = async () => {
    const isValid = await trigger();
    if (isValid) {
      setStep(2);
    }
  };

  const onSubmit = async (data: CheckoutFormValues) => {
    setIsSubmitting(true);
    try {
      const supabase = createClient();
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error("No authenticated user found for order insertion.");
        setIsSubmitting(false);
        return;
      }
      
      const { data: order, error } = await supabase.from('orders').insert({
        user_id: user.id,
        customer_name: data.fullName,
        customer_phone: data.phone,
        customer_address: data.address,
        customer_note: data.note || '',
        total_amount: getTotalPrice(),
        status: 'pending'
      }).select().single();

      if (error) {
        console.error("Error creating order:", error);
        setIsSubmitting(false);
        return;
      }

      if (order) {
        const orderItems = items.map(item => ({
          order_id: order.id,
          product_id: item.id,
          product_title: item.title,
          product_price: item.price,
          quantity: item.quantity
        }));
        
        await supabase.from('order_items').insert(orderItems);
      }

      const businessNumber = "919155405900";
      
      let message = `*NOUVELLE COMMANDE SPEEDMARKET*\n`;
      message += `-----------------------------\n`;
      message += `*Client:* ${data.fullName}\n`;
      message += `*Téléphone:* ${data.phone}\n`;
      message += `*Adresse:* ${data.address}\n`;
      if (data.note) {
        message += `*Note:* ${data.note}\n`;
      }
      message += `-----------------------------\n`;
      message += `*Produits:*\n`;
      items.forEach(item => {
        message += `- ${item.title} (x${item.quantity}) - € ${(item.price * item.quantity).toFixed(2)}\n`;
      });
      message += `-----------------------------\n`;
      message += `*TOTAL COMMANDE: € ${getTotalPrice().toFixed(2)}*\n\n`;
      message += `Merci de valider ma commande rapidement !`;

      const whatsappUrl = `https://wa.me/${businessNumber}?text=${encodeURIComponent(message)}`;
      
      clearCart();
      window.location.href = whatsappUrl;
      
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 bg-gray-50/20">
        <div className="p-6 bg-gray-100 rounded-full mb-6">
          <ShoppingBag size={48} className="text-gray-500" />
        </div>
        <h2 className="text-2xl font-extrabold mb-2 text-gray-900">Votre panier est vide</h2>
        <button onClick={() => router.push('/products')} className="bg-primary-green text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-green/90 transition-colors">
          Retour à la boutique
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50/20">
      
      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-4 mb-12">
        <div className={`flex items-center gap-2 pb-2 border-b-2 transition-all ${step === 1 ? 'border-primary-green text-primary-green font-extrabold' : 'border-transparent text-gray-500 font-bold'}`}>
          <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs">1</span>
          <span>{t('step1')}</span>
        </div>
        <ChevronRight size={16} className="text-gray-500" />
        <div className={`flex items-center gap-2 pb-2 border-b-2 transition-all ${step === 2 ? 'border-primary-green text-primary-green font-extrabold' : 'border-transparent text-gray-500 font-bold'}`}>
          <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs">2</span>
          <span>{t('step2')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Main Form Area */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm">
          {step === 1 ? (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-gray-900 border-b border-gray-100 pb-3">Informations de livraison</h2>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-extrabold text-gray-900">{t('name')}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                      <User size={18} />
                    </div>
                    <input 
                      {...register('fullName')}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-4 focus:ring-primary-green/10 focus:border-primary-green outline-none transition-all font-bold text-gray-900 placeholder-gray-500" 
                      placeholder="Jean Dupont"
                    />
                  </div>
                  {errors.fullName && <p className="text-primary-red text-xs font-bold">{errors.fullName.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-extrabold text-gray-900">{t('phone')}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                      <Phone size={18} />
                    </div>
                    <input 
                      {...register('phone')}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-4 focus:ring-primary-green/10 focus:border-primary-green outline-none transition-all font-bold text-gray-900 placeholder-gray-500" 
                      placeholder="+269 XX XX XXX"
                    />
                  </div>
                  {errors.phone && <p className="text-primary-red text-xs font-bold">{errors.phone.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-extrabold text-gray-900">{t('address')}</label>
                  <div className="relative">
                    <div className="absolute top-3 left-4 text-gray-400">
                      <MapPin size={18} />
                    </div>
                    <textarea 
                      {...register('address')}
                      rows={3}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-4 focus:ring-primary-green/10 focus:border-primary-green outline-none transition-all font-bold text-gray-900 placeholder-gray-500 resize-none" 
                      placeholder="Quartier, repères, numéro de maison..."
                    />
                  </div>
                  {errors.address && <p className="text-primary-red text-xs font-bold">{errors.address.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-extrabold text-gray-900">{t('note')}</label>
                  <div className="relative">
                    <div className="absolute top-3 left-4 text-gray-400">
                      <FileText size={18} />
                    </div>
                    <textarea 
                      {...register('note')}
                      rows={2}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-4 focus:ring-primary-green/10 focus:border-primary-green outline-none transition-all font-bold text-gray-900 placeholder-gray-500 resize-none" 
                      placeholder="Ex: Sonner à la grille noire..."
                    />
                  </div>
                </div>
              </div>

              <button 
                type="button" 
                onClick={handleNextStep}
                className="w-full bg-primary-green text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-green/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-green/20"
              >
                Continuer vers la confirmation
                <ChevronRight size={20} />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-xl font-extrabold text-gray-900 border-b border-gray-100 pb-3">Confirmer votre commande</h2>
              
              <div className="space-y-4 text-sm font-bold text-gray-900">
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-700">Nom:</span>
                  <span>{getValues('fullName')}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-700">Téléphone:</span>
                  <span>{getValues('phone')}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-700">Adresse:</span>
                  <span>{getValues('address')}</span>
                </div>
                {getValues('note') && (
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-700">Note:</span>
                    <span>{getValues('note')}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setStep(1)}
                  className="w-1/3 border border-gray-300 text-gray-900 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors"
                >
                  Retour
                </button>
                <button 
                  type="button" 
                  disabled={isSubmitting}
                  onClick={handleSubmit(onSubmit)}
                  className="w-2/3 bg-primary-red text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-red/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-red/20 disabled:opacity-50"
                >
                  {isSubmitting ? 'Redirection...' : t('submit')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-6">
          <h3 className="font-extrabold text-lg text-gray-900">Résumé de la commande</h3>
          <ul className="space-y-3">
            {items.map(item => (
              <li key={item.id} className="flex justify-between text-sm font-bold">
                <span className="text-gray-700">{item.quantity}x {item.title}</span>
                <span className="text-gray-900">€ {(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-sm font-bold">
              <span className="text-gray-700">Sous-total</span>
              <span className="text-gray-900">€ {getTotalPrice().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-primary-green">
              <span>Livraison</span>
              <span>Gratuit</span>
            </div>
            <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-lg font-extrabold">
              <span className="text-gray-900">Total</span>
              <span className="text-primary-green">€ {getTotalPrice().toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
