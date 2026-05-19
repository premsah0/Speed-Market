'use client';

import { useTranslations } from 'next-intl';
import { Search, X, Loader2, Clock } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from '@/i18n/routing';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import { useDebounce } from '@/hooks/useDebounce';

interface SearchResult {
  id: string;
  title_en: string;
  title_fr: string;
  image_url: string;
  price: number;
}

export default function SearchBar({ locale }: { locale: string }) {
  const t = useTranslations('Navigation');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recent_searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...recentSearches.filter(s => s !== trimmed)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recent_searches', JSON.stringify(updated));
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    async function searchProducts() {
      if (!debouncedQuery.trim()) {
        setResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from('products')
        .select('id, title_en, title_fr, image_url, price')
        .or(`title_en.ilike.%${debouncedQuery}%,title_fr.ilike.%${debouncedQuery}%`)
        .eq('is_available', true)
        .limit(5);
        
      if (!error && data) {
        setResults(data);
      }
      setIsSearching(false);
      setActiveIndex(-1);
    }

    searchProducts();
  }, [debouncedQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && activeIndex < results.length) {
      const selected = results[activeIndex];
      setIsOpen(false);
      saveRecentSearch(isFrench ? selected.title_fr : selected.title_en);
      router.push(`/products/${selected.id}`);
    } else if (query.trim()) {
      setIsOpen(false);
      saveRecentSearch(query);
      router.push(`/products?q=${encodeURIComponent(query)}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1 < results.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 >= 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const isFrench = locale === 'fr';

  const clearRecentSearch = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== term);
    setRecentSearches(updated);
    localStorage.setItem('recent_searches', JSON.stringify(updated));
  };

  return (
    <div className="relative w-full max-w-2xl" ref={searchRef}>
      <form onSubmit={handleSearch} className="relative flex items-center w-full">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
          <Search size={20} />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={t('search_placeholder')}
          className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-primary-green/20 bg-gray-50 focus:bg-white focus:outline-none focus:border-primary-green focus:ring-4 focus:ring-primary-green/10 transition-all text-sm md:text-base font-medium text-gray-900 placeholder-gray-500"
        />
        {query && (
          <button 
            type="button" 
            onClick={() => { setQuery(''); setResults([]); setActiveIndex(-1); }}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-900"
          >
            <X size={18} />
          </button>
        )}
      </form>

      {/* Search Dropdown */}
      {isOpen && (
        <div className="absolute z-50 top-full mt-2 w-full bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Show Recent Searches if query is empty */}
          {!query.trim() && recentSearches.length > 0 && (
            <div className="p-2">
              <p className="px-3 py-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Recherches récentes</p>
              <ul>
                {recentSearches.map((term, idx) => (
                  <li key={idx} className="flex items-center justify-between hover:bg-gray-50 rounded-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        saveRecentSearch(term);
                        router.push(`/products?q=${encodeURIComponent(term)}`);
                        setIsOpen(false);
                      }}
                      className="flex-grow text-left px-3 py-2 flex items-center gap-2 text-sm font-bold text-gray-900"
                    >
                      <Clock size={14} className="text-gray-400" />
                      <span>{term}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => clearRecentSearch(term, e)}
                      className="p-2 text-gray-400 hover:text-primary-red"
                    >
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {query.trim() !== '' && (
            <>
              {isSearching ? (
                <div className="p-4 flex justify-center items-center text-gray-500">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : results.length > 0 ? (
                <ul className="divide-y divide-gray-100">
                  {results.map((product, idx) => {
                    const title = isFrench ? product.title_fr : product.title_en;
                    const isActive = idx === activeIndex;
                    return (
                      <li key={product.id}>
                        <button 
                          onClick={() => {
                            setIsOpen(false);
                            saveRecentSearch(title);
                            router.push(`/products/${product.id}`);
                          }}
                          className={`w-full text-left p-3 flex items-center gap-4 transition-colors ${
                            isActive ? 'bg-gray-100' : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="relative w-12 h-12 bg-gray-50 rounded-md overflow-hidden shrink-0 border border-gray-100">
                            <Image 
                              src={product.image_url || 'https://placehold.co/100x100/png'} 
                              alt={title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-grow">
                            <p className="font-extrabold text-sm text-gray-900 line-clamp-1">{title}</p>
                            <p className="text-primary-green font-extrabold text-sm">€ {product.price.toFixed(2)}</p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                  <li>
                    <button 
                      onClick={handleSearch}
                      className="w-full p-3.5 text-center text-sm font-extrabold text-primary-green hover:bg-gray-50 transition-colors"
                    >
                      Voir tous les résultats pour "{query}"
                    </button>
                  </li>
                </ul>
              ) : (
                <div className="p-4 text-center text-sm font-bold text-gray-500">
                  Aucun résultat pour "{query}"
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
