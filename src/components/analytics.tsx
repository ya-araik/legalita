"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

type AnalyticsProps = {
  yandexMetrikaId?: string;
  googleTagId?: string;
};

export function Analytics({ yandexMetrikaId, googleTagId }: AnalyticsProps) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const update = () => setAllowed(localStorage.getItem("legalita-consent") === "accepted");
    update();
    window.addEventListener("legalita:consent", update);
    return () => window.removeEventListener("legalita:consent", update);
  }, []);

  if (!allowed) return null;

  return (
    <>
      {googleTagId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${googleTagId}`} strategy="afterInteractive" />
          <Script id="google-tag" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${googleTagId}');`}
          </Script>
        </>
      ) : null}
      {yandexMetrikaId ? (
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(${JSON.stringify(yandexMetrikaId)},'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false});`}
        </Script>
      ) : null}
    </>
  );
}
