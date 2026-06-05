'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import HeroCarousel from '@/components/catalog/HeroBanner';
import PlatformMarquee from '@/components/catalog/PlatformMarquee';
import FilmRow from '@/components/catalog/FilmRow';
import CollageSection from '@/components/catalog/CollageSection';
import FAQSection from '@/components/catalog/FAQSection';
import Footer from '@/components/layout/Footer';
import ParticlesBackground from '@/components/layout/ParticlesBackground';
import { API_ROUTES, resolveImageUrl } from '@/lib/api-routes';
import { useAuth } from '@/context/AuthContext';

const MOCK_PLATFORMS = [
    { id: 'tioanime.com', name: 'TioAnime', slug: 'tioanime.com', logoUrl: null, contents: [] },
    { id: 'animeav1.com', name: 'AnimeAV1', slug: 'animeav1.com', logoUrl: null, contents: [] }
];

const MOCK_FAQ = [
    { question: '¿Cómo puedo suscribirme a AniStream?', answer: 'Elige el plan que más te convenga y contáctanos. Te creamos tu cuenta al instante.' },
    { question: '¿Están los últimos estrenos?', answer: 'Sí, agregamos episodios tan pronto son lanzados en Japón.' },
];

function mapContentToFilm(c: any) {
    if (!c) return null;
    const urlBase64 = typeof window !== 'undefined' ? btoa(c.url) : '';
    return {
        id: urlBase64,
        title: c.title || 'Sin título',
        description: '',
        posterUrl: resolveImageUrl(c.poster),
        backdropUrl: resolveImageUrl(c.poster),
        rating: c.rating || 9.0,
        year: c.year || 2024,
        duration: null,
        type: 'ANIME',
        genres: [c.provider || 'Anime'],
        customLink: `/anime/${urlBase64}`,
    };
}

export default function HomePage() {
    const { user } = useAuth();
    const isLoggedIn = !!user;
    const hasPlan = !!user?.endUserAccount?.planId;

    const [data, setData] = useState<any>({
        featured: [],
        trending: [],
        recent: [],
        estrenos: [],
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnimeSection = async (query: string) => {
            try {
                const res = await fetch(`${API_ROUTES.ANIME_SCRAPER.SEARCH}?q=${query}`);
                const json = await res.json();
                if (json.success) return json.results || [];
            } catch (e) {
                return [];
            }
            return [];
        };

        Promise.all([
            fetchAnimeSection('dragon ball'), // Featured
            fetchAnimeSection('naruto'), // Trending
            fetchAnimeSection('one piece'), // Recent
            fetchAnimeSection('jujutsu kaisen') // Estrenos
        ]).then(([featured, trending, recent, estrenos]) => {
            setData({ featured, trending, recent, estrenos });
            setLoading(false);
        });
    }, []);

    const featured = (data.featured || []).map(mapContentToFilm).filter((f: any) => !!f);
    const trending = (data.trending || []).map(mapContentToFilm).filter((f: any) => !!f);
    const recent = (data.recent || []).map(mapContentToFilm).filter((f: any) => !!f);
    const estrenos = (data.estrenos || []).map(mapContentToFilm).filter((f: any) => !!f);

    const heroSlides = featured.map((f: any) => ({
        id: f.id,
        title: f.title,
        description: f.description || '',
        backdropUrl: f.backdropUrl || 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=2574&auto=format&fit=crop',
        rating: f.rating,
        year: f.year,
        type: f.type,
        genres: f.genres,
        customLink: f.customLink,
    }));

    const combinedItems = [...trending, ...recent, ...estrenos];
    const uniqueItemsMap = new Map();
    combinedItems.forEach(item => {
        if (!uniqueItemsMap.has(item.id)) {
            uniqueItemsMap.set(item.id, item);
        }
    });

    const allItems = Array.from(uniqueItemsMap.values()).slice(0, 12).map((f: any) => ({
        id: f.id,
        posterUrl: f.posterUrl || f.backdropUrl,
        title: f.title,
        customLink: f.customLink,
    }));

    if (loading) {
        return (
            <div className="cinematic-loader-container">
                <ParticlesBackground />
                <div className="cinematic-loader-content">
                    <div className="cinematic-loader-logo">
                        <span style={{ color: 'var(--color-primary)' }}>アニ</span>STREAM
                    </div>
                    <div className="cinematic-loader-spinner" />
                    <p className="cinematic-loader-text">漫画世界へようこそ — Cargando tu universo anime...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Navbar contentTypes={[]} platforms={MOCK_PLATFORMS} genres={[]} />

            <main className="homepage-main">
                <ParticlesBackground />

                <HeroCarousel slides={heroSlides} />

                <PlatformMarquee platforms={MOCK_PLATFORMS} />

                <FilmRow
                    title="トレンディング — En Tendencia"
                    subtitle="Los animes más buscados del momento"
                    items={trending}
                    variant="large"
                    accentColor="#E8274B"
                />

                {recent.length > 0 && (
                    <FilmRow
                        title="最新 — Clásicos Shonen"
                        subtitle="Aventuras inolvidables"
                        items={recent}
                        variant="large"
                        accentColor="#9B59FF"
                    />
                )}

                {estrenos.length > 0 && (
                    <FilmRow
                        title="新発売 — Éxitos Actuales"
                        subtitle="Lo mejor de la nueva era"
                        items={estrenos}
                        variant="large"
                        accentColor="#F5A623"
                    />
                )}

                <CollageSection items={allItems} isLoggedIn={isLoggedIn} hasPlan={hasPlan} />

                <FAQSection items={MOCK_FAQ} />
            </main>

            <Footer backdropUrl={trending[0]?.backdropUrl} />
        </>
    );
}
