import type { Metadata } from 'next';
import { Amiri } from 'next/font/google';
import './globals.css';
const amiri = Amiri({ subsets: ['arabic'], weight: ['400','700'], display: 'swap', variable: '--font-arabic' });
export const metadata: Metadata = { title: 'Ruang Belajar Arab | Petualangan Hud-hud', description: 'Jelajahi dunia kosakata Arab bersama Hud-hud. Media belajar ASC Pendidikan Bahasa Arab UIN Sunan Kalijaga.', icons: { icon: '/hud.svg' } };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="id" className={amiri.variable}><body>{children}</body></html>;
}
