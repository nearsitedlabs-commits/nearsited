import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/Tooltip";
import "./globals.css";
import NoOpServiceWorker from "@/components/NoOpServiceWorker";
import { CookieConsent } from "@/components/CookieConsent";

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  preload: false, // the home page has its own fonts
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0e12",
};

export const metadata: Metadata = {
  title: "NearSited Labs: admin automation for training institutes in Dubai",
  description: "One system for training institutes in Dubai. It answers enquiries, follows up, enrols students, chases fees and runs class reminders. Take all of it, or only the parts you need.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NearSited Labs",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "https://nearsited.io" },
  icons: {
    icon: [
      { url: "/logo-labs.svg", type: "image/svg+xml" },
      { url: "/logo-labs.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/logo-labs.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "NearSited Labs: admin automation for training institutes in Dubai",
    description: "One system for training institutes in Dubai. It answers enquiries, follows up, enrols students, chases fees and runs class reminders. Take all of it, or only the parts you need.",
    url: "https://nearsited.io",
    siteName: "NearSited Labs",
    locale: "en_US",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NearSited Labs: admin automation for training institutes in Dubai",
    description: "One system for training institutes in Dubai. It answers enquiries, follows up, enrols students, chases fees and runs class reminders. Take all of it, or only the parts you need.",
  },
  other: {
    "msvalidate.01": "2E11934A84FAB57D254458C58A88DA8D",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <Script
          id="json-ld"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "@id": "https://nearsited.io/#organization",
                name: "NearSited Labs",
                url: "https://nearsited.io",
                logo: {
                  "@type": "ImageObject",
                  url: "https://nearsited.io/logo-labs.png",
                  width: 192,
                  height: 192,
                },
                sameAs: [],
              },
              {
                "@context": "https://schema.org",
                "@type": "Service",
                name: "NearSited Labs automation setup",
                serviceType: "Business process automation",
                areaServed: ["United Arab Emirates", "United Kingdom"],
                description: "One system for training institutes. It answers enquiries, follows up, enrols students, chases fees and runs class reminders. Take all of it, or only the parts you need.",
                provider: { "@id": "https://nearsited.io/#organization" },
              },
            ]),
          }}
        />
        <Script id="no-op-service-worker" strategy="beforeInteractive" dangerouslySetInnerHTML={{
          __html: `(function() {
            if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

            var ua = navigator.userAgent || "";
            var isWebview =
              /WebView|vscode|Code\\/|Electron/i.test(ua) ||
              typeof window.acquireVsCodeApi === "function";
            var isSecure =
              window.isSecureContext ||
              location.protocol === "https:" ||
              location.hostname === "localhost" ||
              location.hostname === "127.0.0.1";

            if (!isSecure || isWebview) {
              try {
                var originalRegister = navigator.serviceWorker.register;
                if (typeof originalRegister === "function") {
                  navigator.serviceWorker.register = function() {
                    console.debug(
                      "NoOpServiceWorker: blocked service worker registration in webview/insecure context."
                    );
                    return Promise.reject(
                      new Error(
                        "ServiceWorker registration blocked in webview/insecure context"
                      )
                    );
                  };
                }
              } catch (error) {
                console.warn("NoOpServiceWorker: failed to patch serviceWorker.register", error);
              }
            }
          })();`
        }} />
      </head>
      <body className="min-h-full flex flex-col">
        <NoOpServiceWorker />
        <TooltipProvider>
          {children}
          <CookieConsent />
        </TooltipProvider>
      </body>
    </html>
  );
}
