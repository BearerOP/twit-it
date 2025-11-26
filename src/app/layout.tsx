import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TweetForge | AI-Powered Twitter Growth',
  description: 'Automate your tech Twitter presence with AI-generated content and smart scheduling',
  keywords: ['twitter', 'automation', 'ai', 'tech', 'social media', 'growth'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-void text-ivory min-h-screen">
        <div className="relative min-h-screen">
          {/* Background Effects */}
          <div className="fixed inset-0 bg-grid pointer-events-none opacity-50" />
          <div className="fixed inset-0 noise pointer-events-none" />
          
          {/* Ambient Glow */}
          <div className="fixed top-0 left-1/4 w-96 h-96 bg-electric/10 rounded-full blur-3xl pointer-events-none" />
          <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-violet/10 rounded-full blur-3xl pointer-events-none" />
          
          {/* Main Content */}
          <main className="relative z-10">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
