'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { API_ROUTES, resolveImageUrl } from '@/lib/api-routes';
import { Play, ArrowLeft, Clapperboard, MonitorPlay } from 'lucide-react';
import Link from 'next/link';

export default function AnimeDetailPage() {
    const params = useParams();
    const id = params.id as string;
    
    const [content, setContent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchContent = async () => {
            try {
                // Decodificar la URL Base64
                const decodedUrl = typeof window !== 'undefined' ? atob(decodeURIComponent(id)) : '';
                if (!decodedUrl) throw new Error('Invalid URL');

                const res = await fetch(`${API_ROUTES.ANIME_SCRAPER.INFO}?url=${encodeURIComponent(decodedUrl)}`);
                const resJson = await res.json();
                
                if (resJson.success && resJson.data) {
                    setContent(resJson.data);
                } else {
                    throw new Error('No se pudo obtener la información.');
                }
            } catch (err: any) { 
                console.error(err); 
                setError(err.message || 'Error desconocido');
            } finally { 
                setLoading(false); 
            }
        };
        fetchContent();
    }, [id]);

    if (loading) return <div style={{ minHeight: '100vh', background: '#030612', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>Cargando información del anime...</div>;
    if (error || !content) return <div style={{ minHeight: '100vh', background: '#030612', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>{error || 'No encontrado'}</div>;

    const posterUrl = resolveImageUrl(content.poster);
    const backdropUrl = resolveImageUrl(content.banner || content.poster);
    const title = content.title || 'Sin título';
    const genres = content.genres || [];
    const episodes = content.episodes || [];
    const firstEpisodeUrl = episodes.length > 0 ? `/watch/${typeof window !== 'undefined' ? btoa(episodes[0].url) : ''}` : '#';

    return (
        <main style={{ minHeight: '100vh', background: '#030612', color: 'white', position: 'relative' }}>
            <style dangerouslySetInnerHTML={{ __html: `
                .film-hero-content { padding: 180px 7% 100px 7% !important; gap: 24px !important; }
                .film-section { padding: 40px 7% 0 !important; }
                .film-detail-grid { display: grid !important; grid-template-columns: 220px 1fr !important; gap: 48px !important; margin-bottom: 64px !important; }
                .episode-card:hover { background: rgba(255,255,255,0.06) !important; border-color: rgba(0,229,255,0.2) !important; transform: translateX(4px) !important; }
                @media (max-width: 768px) {
                    .film-hero-content { padding: 140px 4% 80px 4% !important; }
                    .film-detail-grid { grid-template-columns: 1fr !important; gap: 24px !important; }
                }
            `}} />

            {/* ═══ HERO BANNER ═══ */}
            <section style={{ position: 'relative', minHeight: '85vh', width: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${backdropUrl})`, backgroundSize: 'cover', backgroundPosition: 'center 15%', transform: 'scale(1.05)', opacity: 0.4 }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, #030612 0%, rgba(3,6,18,0.7) 50%, transparent 100%)' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #030612 0%, rgba(3,6,18,0.3) 50%, transparent 100%)' }} />

                {/* Back */}
                <div style={{ position: 'absolute', top: 74, left: '7%', zIndex: 50 }}>
                    <Link href="/" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: '50%', background: 'rgba(3,6,18,0.5)', backdropFilter: 'blur(12px)', border: '1px solid rgba(0,229,255,0.2)', color: 'white', textDecoration: 'none', transition: 'all 0.3s' }}>
                        <ArrowLeft size={24} />
                    </Link>
                </div>

                {/* Hero Content */}
                <div className="film-hero-content" style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', paddingLeft: '7%', paddingRight: '7%', paddingBottom: 100, paddingTop: 180, flex: 1, justifyContent: 'flex-end' }}>
                    <div style={{ maxWidth: '900px' }}>
                        {/* Badges */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
                            <span style={{ background: 'rgba(6,2,15,0.8)', backdropFilter: 'blur(20px)', border: '1px solid var(--color-primary)', color: 'white', padding: '4px 12px', fontSize: 11, fontWeight: 900, borderRadius: '4px 0 4px 0', letterSpacing: 2, textTransform: 'uppercase' }}>
                                {content.type || 'ANIME'}
                            </span>
                        </div>

                        <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 900, marginBottom: 24, textTransform: 'uppercase', letterSpacing: '-0.03em', lineHeight: 0.95, textShadow: '0 10px 20px rgba(0,0,0,0.5)' }}>
                            {title}
                        </h1>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 20, color: '#d1d5db', fontSize: 15, fontWeight: 700, marginBottom: 32, flexWrap: 'wrap' }}>
                            <span>{episodes.length} Episodio{episodes.length !== 1 ? 's' : ''}</span>
                        </div>

                        {/* Synopsis */}
                        <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: 32, paddingRight: 10 }} className="custom-scrollbar">
                            <p style={{ color: '#e5e7eb', fontSize: 'clamp(0.9rem, 1.5vw, 1.15rem)', lineHeight: 1.7, margin: 0, fontWeight: 500, textShadow: '0 2px 4px rgba(0,0,0,0.5)' }} dangerouslySetInnerHTML={{ __html: content.synopsis || 'No hay sinopsis disponible.' }}>
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                            <Link href={firstEpisodeUrl} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 48px', background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', color: 'white', fontWeight: 900, clipPath: 'polygon(15px 0, 100% 0, calc(100% - 15px) 100%, 0 100%)', textDecoration: 'none', fontSize: 15, boxShadow: '0 10px 30px var(--color-primary-glow)', transition: 'all 0.3s' }}>
                                <Play size={22} fill="white" /> REPRODUCIR EP. 1
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ MAIN CONTENT AREA ═══ */}
            <section className="film-section" style={{ padding: '60px 7% 0', position: 'relative', zIndex: 10 }}>

                <div className="film-detail-grid" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 48, marginBottom: 64 }}>
                    {/* Poster */}
                    <div style={{ borderRadius: '16px 0 16px 0', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', borderLeft: '4px solid var(--color-primary)', borderBottom: '1px solid var(--color-primary)', aspectRatio: '2/3' }}>
                        <img src={posterUrl} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>

                    {/* Details Grid */}
                    <div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 20, marginBottom: 36 }}>
                            <DetailItem icon={<Clapperboard size={16} />} label="Tipo" value={content.type || 'Anime'} />
                            <DetailItem icon={<MonitorPlay size={16} />} label="Estado" value={content.status || 'Finalizado'} />
                        </div>

                        {/* Genres */}
                        {genres.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
                                {genres.map((g: string, idx: number) => (
                                    <span key={idx} style={{ padding: '6px 16px', background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.25)', borderRadius: 20, fontSize: 12, fontWeight: 800, color: '#4DEDFF', letterSpacing: 1.5, textTransform: 'uppercase' }}>
                                        {g}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </section>

            {/* ═══ EPISODES LIST ═══ */}
            <section style={{ padding: '40px 7% 80px', position: 'relative', zIndex: 10 }}>
                <h3 style={{ fontSize: 20, fontWeight: 900, letterSpacing: 2, color: 'rgba(0,229,255,0.8)', textTransform: 'uppercase', marginBottom: 24 }}>
                    Episodios
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                    {episodes.map((ep: any) => {
                        const epUrlBase64 = typeof window !== 'undefined' ? btoa(ep.url) : '';
                        return (
                            <Link
                                href={`/watch/${epUrlBase64}`}
                                key={ep.number}
                                className="episode-card"
                                style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 12, borderRadius: '12px 0 12px 0', textDecoration: 'none', transition: 'all 0.3s', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid var(--color-secondary)' }}
                            >
                                <div style={{ position: 'relative', width: 80, height: 60, borderRadius: '8px 0 8px 0', overflow: 'hidden', flexShrink: 0, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Play size={24} fill="var(--color-primary)" style={{ color: 'var(--color-primary)', opacity: 0.5 }} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <h5 style={{ fontSize: 14, fontWeight: 800, color: 'white', marginBottom: 2 }}>
                                        <span style={{ color: 'var(--color-primary)', marginRight: 6 }}>{ep.number}.</span>
                                        {ep.title}
                                    </h5>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.025)', borderLeft: '2px solid var(--color-secondary)', borderRadius: '8px 0 8px 0', transition: 'all 0.3s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <span style={{ color: 'var(--color-secondary)' }}>{icon}</span>
                <span style={{ fontSize: 10, fontWeight: 900, color: 'rgba(255,255,255,0.35)', letterSpacing: 2, textTransform: 'uppercase' }}>{label}</span>
            </div>
            <p style={{ fontSize: 18, fontWeight: 800, color: 'rgba(255,255,255,0.9)', margin: 0 }}>{value}</p>
        </div>
    );
}
