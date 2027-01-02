import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SessionProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/lib/theme-context";
import { LanguageProvider } from "@/lib/i18n/context";

// Served with the site, so the page also works without internet.
const onest = localFont({ src: "./fonts/onest-latin-wght-normal.woff2", variable: "--font-onest", weight: "100 900", display: "swap" });
const sometype = localFont({
  src: [
    { path: "./fonts/sometype-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/sometype-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-sometype",
  display: "swap",
});

const SITE_URL = "https://mend-x.dimensitylabs.dev";
const SITE_TITLE = "Mend-x | From failure to function";
const SITE_DESCRIPTION =
  "A repair helper for factory machines. Type the alarm code or send a photo, and get simple steps from your machine's own manual, with the page number.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s | Mend-x" },
  description: SITE_DESCRIPTION,
  applicationName: "Mend-x",
  authors: [{ name: "Dimensity Labs", url: SITE_URL }],
  creator: "Dimensity Labs",
  publisher: "Dimensity Labs",
  keywords: [
    "Mend-x",
    "Dimensity Labs",
    "machine repair",
    "machine alarm codes",
    "factory maintenance",
    "machine manual search",
    "Siemens SINAMICS",
    "Allen-Bradley PowerFlex",
    "Haas alarm codes",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Mend-x by Dimensity Labs",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: "Mend-x, from failure to function", type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@DimensityLabs",
    creator: "@DimensityLabs",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/og-image.png`],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/favicon.png",
    shortcut: "/favicon.ico",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f6f6f3" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Mend-x",
      applicationCategory: "BusinessApplication",
      operatingSystem: "All",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      screenshot: `${SITE_URL}/og-image.png`,
      author: { "@type": "Organization", name: "Dimensity Labs", url: SITE_URL },
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Answers from your machine's own manual, with the page number",
        "Reads alarm codes from photos",
        "Works in 10 languages",
        "Reads PDF manuals, including scanned pages",
      ],
    },
    { "@type": "Organization", name: "Dimensity Labs", url: SITE_URL, logo: `${SITE_URL}/dimensity-labs.png` },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`light ${onest.variable} ${sometype.variable}`} suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="antialiased min-h-screen w-full overflow-x-clip">
        <ThemeProvider>
          <SessionProvider>
            <LanguageProvider>{children}</LanguageProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
