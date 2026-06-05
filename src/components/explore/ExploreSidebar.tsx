'use client';

import { Search, Globe } from 'lucide-react';

interface ExploreSidebarProps {
    onFilterChange: (filters: any) => void;
    activeFilters: any;
    platforms: any[];
}

export default function ExploreSidebar({ onFilterChange, activeFilters, platforms }: ExploreSidebarProps) {
    const updateFilter = (key: string, value: any) => {
        onFilterChange({ ...activeFilters, [key]: value, page: 1 });
    };

    return (
        <aside className="explore-sidebar custom-scrollbar">
            {/* Search */}
            <div className="filter-section">
                <label className="filter-title">Buscar Anime</label>
                <div className="filter-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Ej. Naruto, Bleach..."
                        value={activeFilters.search || ''}
                        onChange={(e) => updateFilter('search', e.target.value)}
                    />
                </div>
            </div>

            {/* Providers */}
            <div className="filter-section">
                <label className="filter-title">Proveedores</label>
                <div className="filter-list">
                    <button
                        className={`filter-item ${!activeFilters.platformId ? 'active' : ''}`}
                        onClick={() => updateFilter('platformId', null)}
                    >
                        <span>Todos los proveedores</span>
                    </button>
                    {platforms.map(p => (
                        <button
                            key={p.id}
                            className={`filter-item ${activeFilters.platformId === p.id ? 'active' : ''}`}
                            onClick={() => updateFilter('platformId', p.id)}
                        >
                            <div className="flex items-center gap-3">
                                <Globe size={18} />
                                <span>{p.name}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </aside>
    );
}
