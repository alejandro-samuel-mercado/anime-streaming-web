import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { AuthProvider } from '@/context/AuthContext';
import { ModalProvider } from '@/components/ui/ModalProvider';

export const metadata: Metadata = {
    title: {
        default: 'AniStream — Tu Universo Anime',
        template: '%s | AniStream',
    },
    description: 'La plataforma de streaming definitiva para fans del anime. Series, películas, OVAs y más — todo en español latino y subtitulado.',
    keywords: ['anime', 'streaming', 'manga', 'series anime', 'subtitulado', 'latino', 'Naruto', 'Attack on Titan', 'Demon Slayer'],
    openGraph: {
        type: 'website',
        locale: 'es_LA',
        siteName: 'AniStream',
    },
    icons: {
        icon: '/favicon.ico',
        shortcut: '/favicon.ico',
    },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="es" data-theme="dark" suppressHydrationWarning>
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </head>
            <body>
                <AuthProvider>
                    <ThemeProvider>
                        <ModalProvider>
                            {children}
                        </ModalProvider>
                    </ThemeProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
