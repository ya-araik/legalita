"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRIVACY_PATH } from "@/lib/constants";

const KEY = "legalita-consent";

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setVisible(localStorage.getItem(KEY) !== "accepted"));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function accept() {
    localStorage.setItem(KEY, "accepted");
    window.dispatchEvent(new Event("legalita:consent"));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside className="cookie-notice" aria-label="Уведомление о cookie">
      <p>
        Сайт использует необходимые технологии и внешний сервис Яндекс Карт. Подробнее — в{" "}
        <Link href={PRIVACY_PATH}>политике конфиденциальности</Link>.
      </p>
      <button type="button" onClick={accept}>
        Понятно
      </button>
    </aside>
  );
}
