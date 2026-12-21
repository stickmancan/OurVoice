import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OurVoice Community — A considered conversation',
  description: 'People, considered ideas and accountable power. Join the moderated OurVoice community pilot.',
  icons: { icon: '/mark.svg', shortcut: '/mark.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-GB"><body>{children}</body></html>;
}
