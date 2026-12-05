import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Geist_Mono } from 'next/font/google'
import { AppProviders } from '@/lib/providers'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  display: 'swap',
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Wayra — Pronóstico andino a 3 km',
    template: '%s · Wayra',
  },
  description:
    'Wayra convierte el GFS de 27 km en mapas de 3 km para la Cordillera Blanca. Orientativo para andinistas y guías.',
  openGraph: {
    title: 'Wayra — Pronóstico andino a 3 km',
    description:
      'Mapas de temperatura, humedad y viento a 3 km sobre la Cordillera Blanca.',
    locale: 'es_PE',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      data-theme="dark"
      className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
