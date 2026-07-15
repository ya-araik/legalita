import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@/components/analytics";
import { CookieNotice } from "@/components/cookie-notice";
import { SITE_URL } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Легалита",
  applicationName: "Легалита",
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "Легалита",
    title: "Легалита",
    url: SITE_URL,
    images: [
      {
        url: "/images/tild6162-3735-4635-b934-356365306434__slider.jpg",
        width: 1680,
        height: 942,
        alt: "Легалита — юридическая компания",
      },
    ],
  },
  icons: {
    icon: "/images/tild6265-3836-4565-b636-613266396564__logo-crop-u138.png",
    apple: "/images/tild3538-6531-4864-a335-643836643165__logo-crop-u138.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <a className="skip-link" href="#main-content">
          Перейти к содержанию
        </a>
        {children}
        <CookieNotice />
        <Analytics
          yandexMetrikaId={process.env.YANDEX_METRIKA_ID}
          googleTagId={process.env.GOOGLE_TAG_ID}
        />
      </body>
    </html>
  );
}
