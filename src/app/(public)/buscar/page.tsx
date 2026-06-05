'use client';

import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { API_ROUTES, resolveImageUrl } from '@/lib/api-routes';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([]);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_ROUTES.ANIME_SCRAPER.SEARCH}?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success && data.results) {
          setResults(data.results);
        } else {
          setResults([]);
        }
      } catch (err) {
        console.error('Error fetching search results:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchResults, 500);
    return () => clearTimeout(timeoutId);
  }, [query]);

  return (
    <div className="min-h-screen bg-[#0A0A0F] pt-24 text-white flex flex-col relative !px-4 sm:!px-[6vw] !pb-[20vh]">
      {/* Cinematic subtle glow at the top */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-[var(--color-primary)]/10 via-[#0A0A0F]/80 to-[#0A0A0F] pointer-events-none" />

      <div className="w-full border-b border-gray-800/60 pb-6 mb-8 top-0 z-40 sticky pt-4 backdrop-blur-md bg-[#0A0A0F]/70">
        <div className="relative max-w-4xl mx-auto flex items-center">
          <Search className="absolute left-4 text-gray-400" size={28} />
          <input 
            type="text" 
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar anime, OVAs, películas..." 
            className="w-full bg-[#333] text-white text-xl md:text-2xl outline-none placeholder-gray-400 pl-14 pr-12 py-4 rounded"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-4 text-gray-400 hover:text-[var(--color-primary)] transition-colors">
              <X size={28} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full">
        <AnimatePresence>
          {!query && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-gray-400 text-center py-20">
              <Search size={64} className="mx-auto mb-4 opacity-50 text-[var(--color-primary)]" />
              <p className="text-xl">Encuentra tus animes favoritos para ver al instante.</p>
            </motion.div>
          )}

          {query && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-gray-400 font-medium text-lg">
                  Explorando títulos relacionados a "{query}"
                </h2>
                {loading && (
                   <div className="w-5 h-5 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
                )}
              </div>
              
              {!loading && results.length === 0 && (
                 <div className="text-center py-10 text-gray-500">
                    No se encontraron resultados para esta búsqueda.
                 </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-10">
                {results.map((anime, idx) => (
                  <Link 
                    href={anime.url ? `/anime/${typeof window !== 'undefined' ? btoa(anime.url) : ''}` : '#'} 
                    key={idx} 
                    className="poster-card block group origin-center transition-transform hover:scale-105 hover:z-10 duration-300"
                  >
                    <div className="relative aspect-[2/3] w-full bg-[#222] rounded overflow-hidden shadow-xl border border-white/5 group-hover:border-[var(--color-primary)] transition-colors">
                      <img 
                        src={resolveImageUrl(anime.poster)} 
                        alt={anime.title} 
                        className="w-full h-full object-cover group-hover:brightness-110 transition"
                      />
                      {anime.rating && (
                        <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-[var(--color-primary)]">
                          ★ {anime.rating}
                        </div>
                      )}
                      <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-md px-2 py-1 rounded text-xs font-bold uppercase">
                          {anime.provider}
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-200 line-clamp-2">
                      {anime.title}
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
