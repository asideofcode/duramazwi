import AnalyticsWrapper from "@/component/analytics.component";
import { Inter, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { createMetadata } from "@/utils/metadata";
import { THEME_STORAGE_KEY } from "@/utils/themeStorage";
import { SoundSettingsProvider } from "@/contexts/SoundSettingsContext";
import TimezoneProvider from "@/components/TimezoneProvider";

const inter = Inter({ subsets: ["latin"] });
const nunitoSans = Source_Serif_4({
  subsets: ["latin"],
  weight: "400",
});

export const metadata = createMetadata({});

// Root layout - minimal, just provides base HTML structure
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-default min-h-screen text-base`}>
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var theme = localStorage.getItem('${THEME_STORAGE_KEY}');
                if (theme === 'light' || theme === 'dark') {
                  document.documentElement.dataset.theme = theme;
                } else {
                  document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                }
              } catch (error) {}
            })();
          `}
        </Script>
        <SoundSettingsProvider>
          <TimezoneProvider />
          {children}
        </SoundSettingsProvider>

        <AnalyticsWrapper />

        {/* Google Analytics - production only, dev uses mock */}
        {process.env.NODE_ENV === 'production' ? (
          <>
            <Script
              src="https://www.googletagmanager.com/gtag/js?id=G-Y8JQGYJC4X"
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-Y8JQGYJC4X');
              `}
            </Script>
          </>
        ) : (
          <Script id="google-analytics-mock" strategy="afterInteractive">
            {`
              // Mock gtag for development - logs to console instead of tracking
              window.gtag = function() {
                const args = Array.from(arguments);
                console.log('[Analytics Mock]', ...args);
              };
            `}
          </Script>
        )}
      </body>
    </html>
  );
}
