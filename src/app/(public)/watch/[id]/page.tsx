'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import VideoPlayer from '@/components/video/VideoPlayer';
import { API_ROUTES } from '@/lib/api-routes';
import Link from 'next/link';

export default function WatchPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string; // This is the Base64 episode URL

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [streamSrc, setStreamSrc] = useState<string | null>(null);
    const [isEmbed, setIsEmbed] = useState(false);
    const [title, setTitle] = useState('Episodio de Anime');

    useEffect(() => {
        const fetchStream = async () => {
            try {
                const token = localStorage.getItem('accessToken');

                const decodedUrl = typeof window !== 'undefined' ? atob(decodeURIComponent(id)) : '';
                if (!decodedUrl) throw new Error('URL de episodio inválida.');

                const headers: Record<string, string> = {
                    'Content-Type': 'application/json'
                };
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                const res = await fetch(`${API_ROUTES.ANIME_SCRAPER.RESOLVE}?url=${encodeURIComponent(decodedUrl)}`, {
                    headers
                });

                const resJson = await res.json();
                if (!resJson.success) throw new Error(resJson.error || 'No se pudo resolver el episodio.');

                // Determine best source
                const sources = resJson.sources || [];
                const directSource = sources.find((s: any) => s.type === 'hls' || s.type === 'mp4');
                const embedSource = sources.find((s: any) => s.type === 'embed');

                if (directSource) {
                    setStreamSrc(directSource.url);
                    setIsEmbed(false);
                } else if (embedSource) {
                    setStreamSrc(embedSource.url);
                    setIsEmbed(true);
                } else if (resJson.fallbackEmbedUrl) {
                    setStreamSrc(resJson.fallbackEmbedUrl);
                    setIsEmbed(true);
                } else {
                    throw new Error('No hay fuentes de video disponibles para este episodio.');
                }

                // If anime info can be fetched from URL to display title (optional, usually resolver might return animeTitle in future)
                // We just rely on basic title for now.
                setTitle(decodedUrl.split('/').pop()?.replace(/-/g, ' ') || 'Episodio');

            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStream();
    }, [id]);

    if (loading) {
        return (
            <div className="h-screen w-full bg-black flex flex-col items-center justify-center text-white">
                <Loader2 className="animate-spin mb-4" size={48} color="var(--color-primary)" />
                <p className="text-xl font-medium">Resolviendo fuentes de video...</p>
            </div>
        );
    }

    if (error || !streamSrc) {
        return (
            <div className="h-screen w-full bg-black flex flex-col items-center justify-center text-white p-6 text-center">
                <AlertCircle size={64} className="text-[var(--color-primary)] mb-6" />
                <h1 className="text-3xl font-bold mb-4">¡Ups! Algo salió mal</h1>
                <p className="text-gray-400 mb-8 max-w-md">{error || 'No se encontró el video.'}</p>
                <button onClick={() => router.back()} className="px-8 py-3 bg-[var(--color-primary)] text-black font-bold rounded-md hover:scale-105 transition uppercase tracking-wider">Volver atrás</button>
            </div>
        );
    }

    return (
        <div className="h-screen w-full bg-black relative overflow-hidden group">
            {/* Top Bar for Back button when in embed mode or general */}
            <div className="absolute top-0 left-0 w-full p-6 z-[100] bg-gradient-to-b from-black/80 to-transparent flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                 <button onClick={() => router.back()} className="flex items-center gap-2 text-white hover:text-[var(--color-primary)] transition font-bold bg-black/50 px-4 py-2 rounded-full backdrop-blur-md border border-white/10">
                     <ArrowLeft size={20} /> Volver
                 </button>
                 <span className="text-white/70 font-black uppercase tracking-widest text-sm drop-shadow-md capitalize">
                     {title}
                 </span>
            </div>

            {isEmbed ? (
                <div className="w-full h-full pt-16 pb-4 px-4">
                    <iframe 
                        src={streamSrc} 
                        className="w-full h-full rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(0,229,255,0.1)]"
                        allowFullScreen
                        frameBorder="0"
                        sandbox="allow-scripts allow-same-origin allow-forms"
                    ></iframe>
                </div>
            ) : (
                <VideoPlayer
                    src={streamSrc}
                    title={title}
                    initialTime={0}
                    onBack={() => router.back()}
                />
            )}
        </div>
    );
}
