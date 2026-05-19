'use client';

import { Link } from '@/i18n/routing';
import { useTranslations, useLocale } from 'next-intl';
import { ShoppingCart, Menu, X, User, MapPin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LanguageSwitcher from './LanguageSwitcher';
import SearchBar from './SearchBar';
import { useCartStore } from '@/store/cartStore';

export default function Navbar() {
  const t = useTranslations('Navigation');
  const locale = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  const getTotalItems = useCartStore(state => state.getTotalItems);
  const cartItemCount = mounted ? getTotalItems() : 0;

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: t('home'), href: '/' },
    { name: t('products'), href: '/products' },
  ];

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-white border-b border-gray-200'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center py-3 gap-4 md:gap-8 h-auto md:h-20">
          
          {/* Top Row for Mobile (Logo & Icons) */}
          <div className="flex justify-between items-center w-full md:w-auto shrink-0">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <span className="font-extrabold text-2xl md:text-3xl tracking-tighter text-primary-red">
                SPEED<span className="text-primary-green">MARKET</span>
              </span>
            </Link>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-4">
              <LanguageSwitcher />
              <Link href="/cart" className="relative p-2 text-gray-900 hover:text-primary-red transition-colors">
                <ShoppingCart size={24} />
                {cartItemCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-primary-red rounded-full">
                    {cartItemCount}
                  </span>
                )}
              </Link>
              
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-gray-900 hover:text-primary-red focus:outline-none"
              >
                {isOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>

          {/* Desktop Address Preview (Blinkit style) */}
          <div className="hidden lg:flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-xl cursor-pointer transition-colors max-w-[200px]">
            <MapPin size={24} className="text-primary-green shrink-0" />
            <div className="flex flex-col text-sm truncate">
              <span className="font-bold truncate text-gray-900 text-xs uppercase">Livraison à</span>
              <span className="truncate text-gray-700 font-medium">Fomboni, Mohéli</span>
            </div>
          </div>

          {/* Search Bar - Center */}
          <div className="w-full flex-grow flex items-center justify-center">
            <SearchBar locale={locale} />
          </div>

          {/* Desktop Nav - Right */}
          <div className="hidden md:flex items-center space-x-6 shrink-0 font-bold">
            <LanguageSwitcher />
            
            <Link href="/login" className="flex items-center gap-2 text-gray-900 hover:text-primary-red transition-colors text-sm">
              <User size={20} />
              <span>{t('login')}</span>
            </Link>

            <Link href="/cart" className="flex items-center gap-2 bg-primary-green text-white px-5 py-2.5 rounded-xl hover:bg-primary-green/90 transition-colors shadow-sm">
              <ShoppingCart size={20} />
              <div className="flex flex-col text-left leading-none">
                <span className="text-[10px] font-medium text-white/85">Mon Panier</span>
                <span className="text-sm font-bold">{cartItemCount} article(s)</span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Category Bottom Nav for Desktop */}
      <div className="hidden md:block bg-gray-50 border-t border-gray-200">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-6 overflow-x-auto scrollbar-hide text-sm font-bold">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-gray-900 hover:text-primary-red transition-colors whitespace-nowrap"
              >
                {link.name}
              </Link>
            ))}
            <span className="w-px h-4 bg-gray-300"></span>
            <Link href="/products?category=grocery" className="text-gray-700 hover:text-primary-red whitespace-nowrap">Épicerie</Link>
            <Link href="/products?category=fruits" className="text-gray-700 hover:text-primary-red whitespace-nowrap">Fruits & Légumes</Link>
            <Link href="/products?category=drinks" className="text-gray-700 hover:text-primary-red whitespace-nowrap">Boissons</Link>
         </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-white border-t border-gray-200"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-3 rounded-md text-base font-bold text-gray-900 hover:text-primary-red hover:bg-gray-100"
                >
                  {link.name}
                </Link>
              ))}
              
              <div className="px-3 py-3 border-t border-gray-200 mt-2 flex flex-col gap-4">
                <Link href="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-2 text-base font-bold text-gray-900 hover:text-primary-red">
                  <User size={20} />
                  {t('login')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
