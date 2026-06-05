'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ExploreCard from '../../../components/explore/ExploreCard';
import ExploreSidebar from '../../../components/explore/ExploreSidebar';
import { ListFilter } from 'lucide-react';
import { API_ROUTES } from '@/lib/api-routes';

const MOCK_PLATFORMS = [
    { id: 'tioanime.com', name: 'TioAnime', slug: 'tioanime.com', logoUrl: null },
    { id: 'animeav1.com', name: 'AnimeAV1', slug: 'animeav1.com', logoUrl: null }
];

function ExploreContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [content, setContent] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const search = searchParams.get('search') || '';
    const platformId = searchParams.get('platformId') || null;

    const updateFilters = (newFilters: any) => {
        const params = new URLSearchParams(searchParams.toString());

        if (newFilters.search) params.set('search', newFilters.search);
        else params.delete('search');

        if (newFilters.platformId) params.set('platformId', newFilters.platformId);
        else params.delete('platformId');

        router.replace(`/explorar?${params.toString()}`, { scroll: false });
    };

    useEffect(() => {
        const fetchContent = async () => {
            setLoading(true);
            try {
                // If there's no search query, we fetch a default one to show something in Explore
                const query = search.trim() || 'Naruto'; 
                
                let fetchUrl = `${API_ROUTES.ANIME_SCRAPER.SEARCH}?q=${encodeURIComponent(query)}`;
                if (platformId) {
                    fetchUrl += `&domain=${encodeURIComponent(platformId)}`;
                }

                const res = await fetch(fetchUrl);
                const result = await res.json();

                if (result.success && result.results) {
                    setContent(result.results);
                } else {
                    setContent([]);
                }
            } catch (err) {
                console.error('Error fetching content:', err);
                setContent([]);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(fetchContent, 400);
        return () => clearTimeout(timeoutId);
    }, [search, platformId]);

    return (
        <div className="min-h-screen bg-[#030612] text-white">
            <Navbar contentTypes={[]} platforms={MOCK_PLATFORMS} genres={[]} />

            <div className="explore-layout">
                <ExploreSidebar
                    platforms={MOCK_PLATFORMS}
                    activeFilters={{ search, platformId }}
                    onFilterChange={updateFilters}
                />

                <main className="explore-main">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-4">
                        <div className="flex flex-col gap-1">
                            <h1 className="text-3xl font-black tracking-tight uppercase italic">
                                Explorar <span className="text-[var(--color-primary)]">Anime</span>
                            </h1>
                        </div>
                    </div>

                    <div className={`explore-grid ${loading ? 'opacity-40' : ''}`}>
                        {content.map((item, idx) => (
                            <ExploreCard key={idx} content={item} />
                        ))}
                    </div>

                    {!loading && content.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-40 gap-4">
                            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-white/20">
                                <ListFilter size={40} />
                            </div>
                            <h2 className="text-xl font-bold">Sin resultados</h2>
                            <p className="text-white/40">Prueba con otros términos de búsqueda</p>
                        </div>
                    )}
                </main>
            </div>

            <Footer />
        </div>
    );
}

export default function ExplorePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#030612] flex items-center justify-center">Cargando...</div>}>
            <ExploreContent />
        </Suspense>
    );
}
