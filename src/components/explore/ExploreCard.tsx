'use client';

import Link from 'next/link';
import { Play, Star } from 'lucide-react';
import { resolveImageUrl } from '@/lib/api-routes';

interface ExploreCardProps {
    content: any;
}

export default function ExploreCard({ content }: ExploreCardProps) {
    const title = content.title || 'Sin título';
    const year = content.year;
    const rating = content.rating;
    const type = content.type || 'ANIME';
    const provider = content.provider;
    
    // Convert URL to Base64 to safely pass it via the path
    const urlBase64 = content.url && typeof window !== 'undefined' ? btoa(content.url) : '';

    const imageUrl = resolveImageUrl(content.poster);

    return (
        <div className="explore-card-group">
            <Link href={urlBase64 ? `/anime/${urlBase64}` : '#'} className="explore-card">
                <div className="explore-card-image-wrap">
                    <img src={imageUrl} alt={title} className="explore-card-img" loading="lazy" />

                    {/* Hover Actions */}
                    <div className="explore-card-actions">
                        <button className="action-btn-play">
                            <Play size={20} fill="black" />
                        </button>
                    </div>
                </div>

                <div className="explore-card-info">
                    <h3 className="explore-card-title truncate">{title}</h3>
                    <div className="explore-card-meta">
                        <div className="flex items-center gap-1 text-[var(--color-primary)]">
                            <Star size={12} fill="currentColor" />
                            <span className="font-black">{rating ? rating : '8.0'}</span>
                        </div>
                        <span className="dot"></span>
                        <span>{year || '2024'}</span>
                        <span className="dot"></span>
                        <span className="uppercase text-[10px] font-bold opacity-40">{type}</span>
                    </div>

                    {provider && (
                        <div className="explore-card-genres">
                            <span>{provider}</span>
                        </div>
                    )}
                </div>
            </Link>
        </div>
    );
}
