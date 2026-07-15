"use client";

import { useEffect, useRef, useState } from "react";
import { CONSENT_POLICY_VERSION, PRIVACY_PATH } from "@/lib/constants";

type LeadFormProps = {
  compact?: boolean;
  onSuccess?: () => void;
};

type FormState = "idle" | "submitting" | "success" | "error";

export function LeadForm({ compact = false, onSuccess }: LeadFormProps) {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const params = new URLSearchParams(window.location.search);

    const payload = {
      name: String(formData.get("name") || ""),
      phone: String(formData.get("phone") || ""),
      comment: String(formData.get("comment") || ""),
      consent: formData.get("consent") === "on",
      consentPolicyVersion: CONSENT_POLICY_VERSION,
      sourcePath: window.location.pathname,
      referrer: document.referrer || undefined,
      website: String(formData.get("website") || ""),
      startedAt: startedAt.current,
      utm: {
        source: params.get("utm_source") || undefined,
        medium: params.get("utm_medium") || undefined,
        campaign: params.get("utm_campaign") || undefined,
        term: params.get("utm_term") || undefined,
        content: params.get("utm_content") || undefined,
      },
    };

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !result.ok) throw new Error(result.message || "Не удалось отправить заявку");
      form.reset();
      setState("success");
      setMessage("Заявка отправлена. Мы свяжемся с вами в рабочее время.");
      window.setTimeout(() => onSuccess?.(), 1200);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Не удалось отправить заявку");
    }
  }

  return (
    <form className={compact ? "lead-form lead-form-compact" : "lead-form"} onSubmit={submit}>
      <div className="form-field">
        <label htmlFor={`name-${compact ? "dialog" : "page"}`}>Ваше имя</label>
        <input id={`name-${compact ? "dialog" : "page"}`} name="name" autoComplete="name" minLength={2} maxLength={100} required />
      </div>
      <div className="form-field">
        <label htmlFor={`phone-${compact ? "dialog" : "page"}`}>Телефон</label>
        <input
          id={`phone-${compact ? "dialog" : "page"}`}
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          minLength={7}
          maxLength={32}
          placeholder="+7 999 000-00-00"
          required
        />
      </div>
      <div className="form-field form-field-wide">
        <label htmlFor={`comment-${compact ? "dialog" : "page"}`}>Кратко опишите ситуацию</label>
        <textarea id={`comment-${compact ? "dialog" : "page"}`} name="comment" rows={compact ? 3 : 5} maxLength={2000} />
        <small>Не отправляйте через форму документы, паспортные данные и другие лишние чувствительные сведения.</small>
      </div>
      <div className="honeypot" aria-hidden="true">
        <label>
          Ваш сайт
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="consent form-field-wide">
        <input name="consent" type="checkbox" required />
        <span>
          Я согласен(на) на обработку персональных данных в соответствии с{" "}
          <a href={PRIVACY_PATH} target="_blank" rel="noreferrer">
            политикой конфиденциальности
          </a>
          .
        </span>
      </label>
      <div className="form-submit form-field-wide">
        <button type="submit" disabled={state === "submitting"}>
          {state === "submitting" ? "Отправляем…" : "Отправить заявку"}
        </button>
        <p className={`form-status form-status-${state}`} aria-live="polite">
          {message}
        </p>
      </div>
    </form>
  );
}
