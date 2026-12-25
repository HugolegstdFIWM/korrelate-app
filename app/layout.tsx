import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import '@/styles/globals.css';
import { DataProvider } from '@/components/DataProvider';
import { Footer } from '@/components/Footer';
import { NavBar } from '@/components/NavBar';
import { PrefsProvider } from '@/components/Prefs';
import { LANG_COOKIE } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Korrelate',
  description: 'See which markets move together, and learn what correlation means.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = (await cookies()).get(LANG_COOKIE)?.value === 'fr' ? 'fr' : 'en';
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var s=null;try{s=localStorage.getItem('korrelate-theme')}catch(e){}var d=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.setAttribute('data-theme',s||(d?'dark':'light'));})();`,
          }}
        />
      </head>
      <body>
        <PrefsProvider initialLang={lang}>
          <DataProvider>
            <div className="app">
              <NavBar />
              <main className="main-content">{children}</main>
              <Footer />
            </div>
          </DataProvider>
        </PrefsProvider>
      </body>
    </html>
  );
}
