'use client';

import { useTranslations } from 'next-intl';
import { MapPin, Phone, MessageSquare } from 'lucide-react';
import { Link } from '@/i18n/routing';

export default function Footer() {
  const t = useTranslations('HomePage');
  
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand & Address */}
          <div className="space-y-4">
            <h2 className="font-extrabold text-2xl tracking-tighter text-primary-red">
              SPEED<span className="text-primary-green">MARKET</span>
            </h2>
            <div className="flex items-start gap-2 text-gray-700 font-medium">
              <MapPin className="w-5 h-5 mt-0.5 text-primary-red shrink-0" />
              <p className="leading-relaxed">{t('address')}</p>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-lg text-gray-900">{t('contact')}</h3>
            <div className="space-y-2 text-gray-700 font-medium">
              <a href="tel:+2693465293" className="flex items-center gap-2 hover:text-primary-green transition-colors">
                <Phone className="w-4 h-4 text-gray-500" />
                +269 346 5293
              </a>
              <a href="tel:+2694897955" className="flex items-center gap-2 hover:text-primary-green transition-colors">
                <Phone className="w-4 h-4 text-gray-500" />
                +269 489 7955
              </a>
              <a 
                href="https://wa.me/2693465293" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary-green hover:opacity-80 transition-opacity font-bold mt-2"
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp Order
              </a>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-lg text-gray-900">Liens Rapides</h3>
            <div className="flex flex-col space-y-2 text-gray-700 font-medium">
              <Link href="/products" className="hover:text-primary-red transition-colors">Produits</Link>
              <Link href="/cart" className="hover:text-primary-red transition-colors">Panier</Link>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm font-bold text-gray-500">
          <p>&copy; {new Date().getFullYear()} SPEEDMARKET. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
