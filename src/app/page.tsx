import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ConsultationButton } from "@/components/consultation-button";
import { ConsultationDialog } from "@/components/consultation-dialog";
import { LeadForm } from "@/components/lead-form";
import { principles, processSteps, reviews, services, trustReasons } from "@/content/site";
import { CONTACTS, PRIVACY_PATH, SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Легалита",
  alternates: { canonical: SITE_URL },
};

const navigation = [
  ["О нас", "#about"],
  ["Услуги", "#services"],
  ["Процесс работы", "#process"],
  ["Отзывы", "#reviews"],
  ["Контакты", "#contacts"],
] as const;

export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <div className="header-top shell">
          <Link className="brand" href="/" aria-label="Легалита — главная">
            <Image
              src="/images/tild6264-3462-4466-b430-323463643332__logo-crop-u138.png"
              overrideSrc="/images/tild6264-3462-4466-b430-323463643332__logo-crop-u138.png"
              width={63}
              height={57}
              alt="Логотип юридической компании Легалита"
              priority
            />
            <span>
              <b>Legalita</b>
              <small>юридическая компания</small>
            </span>
          </Link>
          <div className="header-contacts">
            <div>
              <span className="contact-label">Телефоны</span>
              {CONTACTS.phones.map((phone) => (
                <a key={phone.href} href={phone.href}>
                  {phone.display}
                </a>
              ))}
            </div>
            <div>
              <span className="contact-label">Наш адрес</span>
              <span>{CONTACTS.address.replace("г. Екатеринбург, ", "")}</span>
            </div>
          </div>
          <ConsultationButton className="header-cta">Связаться</ConsultationButton>
        </div>
        <nav className="desktop-nav" aria-label="Основная навигация">
          <div className="shell">
            {navigation.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </div>
        </nav>
        <details className="mobile-nav">
          <summary>Меню</summary>
          <nav aria-label="Мобильная навигация">
            {navigation.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
        </details>
      </header>

      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title">
          <Image
            className="hero-background"
            src="/images/tild6162-3735-4635-b934-356365306434__slider.jpg"
            overrideSrc="/images/tild6162-3735-4635-b934-356365306434__slider.jpg"
            fill
            sizes="100vw"
            alt=""
            priority
            fetchPriority="high"
          />
          <div className="hero-shade" />
          <div className="hero-layout shell">
            <div className="hero-copy">
              <p className="eyebrow">Юридическая компания в Екатеринбурге</p>
              <p className="hero-title" id="hero-title">Правовая<br />помощь</p>
              <p className="hero-lead">Мы гарантируем высокий уровень наших услуг и работаем всегда на качество.</p>
              <ConsultationButton className="primary-button">Получить консультацию</ConsultationButton>
            </div>
            <figure className="hero-person">
              <Image
                src="/images/tild3739-3465-4366-b931-373634353239__tsagik_1.png"
                overrideSrc="/images/tild3739-3465-4366-b931-373634353239__tsagik_1.png"
                width={341}
                height={530}
                sizes="(max-width: 720px) 260px, 341px"
                alt="Бадалян Цагик Аршалуйсовна, руководитель юридической компании Легалита"
                priority
              />
              <figcaption>
                <strong>Бадалян Цагик Аршалуйсовна</strong>
                <span>Руководитель юридической компании «Легалита»</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <span className="legacy-anchor" id="rec639895199" aria-hidden="true" />
        <section className="about section shell" id="about">
          <div className="section-heading">
            <p className="eyebrow">О компании</p>
            <h2>Правовая помощь с индивидуальным подходом</h2>
          </div>
          <div className="about-copy">
            <p>
              Юридическая компания «Легалита» начала свою деятельность в 2014 году и к настоящему времени
              превратилась в команду профессионалов в различных отраслях права, способных справиться с задачами и
              делами любой сложности. Надёжность, конфиденциальность и индивидуальный подход — для каждого клиента.
            </p>
            <p>
              Юристы «Легалиты» обладают высшим юридическим образованием и многолетним практическим опытом работы в
              судах и государственных органах и могут обеспечить защиту интересов клиента на всех стадиях
              сотрудничества.
            </p>
          </div>
        </section>

        <span className="legacy-anchor" id="rec645503304" aria-hidden="true" />
        <section className="services section" id="services">
          <div className="shell">
            <div className="section-heading section-heading-row">
              <div>
                <p className="eyebrow">Практики</p>
                <h1>Наш спектр услуг</h1>
              </div>
              <p>Консультируем граждан и бизнес, готовим документы и представляем интересы в суде и организациях.</p>
            </div>
            <div className="service-list">
              {services.map((service, index) => (
                <article className="service-row" key={service.title}>
                  <div className="service-number">{String(index + 1).padStart(2, "0")}</div>
                  <div className="service-content">
                    <h2>{service.title}</h2>
                    <ul>
                      {service.items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                  <ConsultationButton className="text-button">Связаться →</ConsultationButton>
                </article>
              ))}
            </div>
          </div>
        </section>

        <span className="legacy-anchor" id="rec639903368" aria-hidden="true" />
        <section className="process section shell" id="process">
          <div className="section-heading section-heading-row">
            <div>
              <p className="eyebrow">Порядок работы</p>
              <h2>Как мы работаем</h2>
            </div>
            <p>От вас нужны только документы. Остальные вопросы по процедуре мы берём на себя.</p>
          </div>
          <ol className="process-list">
            {processSteps.map((step, index) => (
              <li key={step}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          <div className="process-action">
            <p><strong>Нет времени ждать?</strong> Приступим к работе в день обращения после согласования условий.</p>
            <ConsultationButton className="primary-button">Оставить заявку</ConsultationButton>
          </div>
        </section>

        <section className="principles section">
          <div className="shell">
            <div className="section-heading"><p className="eyebrow">Подход</p><h2>Выгоды сотрудничества с нами</h2></div>
            <div className="principle-list">
              {principles.map((principle) => (
                <article key={principle.title}>
                  <h3>{principle.title}</h3>
                  <p>{principle.text}</p>
                </article>
              ))}
            </div>
            <div className="trust-list">
              <h2>Почему клиенты нам доверяют</h2>
              {trustReasons.map((reason) => (
                <article key={reason.title}>
                  <h3>{reason.title}</h3>
                  <p>{reason.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <span className="legacy-anchor" id="rec639938586" aria-hidden="true" />
        <section className="reviews section shell" id="reviews">
          <div className="section-heading section-heading-row">
            <div><p className="eyebrow">Отзывы</p><h2>Что говорят клиенты</h2></div>
            <p>Сохраняем исходные отзывы прежнего сайта. Имена клиентов не раскрываются.</p>
          </div>
          <div className="review-list">
            {reviews.map((review, index) => (
              <blockquote key={`${review.date}-${index}`}>
                <span className="review-number">{String(index + 1).padStart(2, "0")}</span>
                <p>{review.text}</p>
                <footer><strong>{review.author}</strong><cite>{review.date}</cite></footer>
              </blockquote>
            ))}
          </div>
        </section>

        <section className="request section" id="request">
          <div className="request-layout shell">
            <div className="request-copy">
              <p className="eyebrow">Первый шаг</p>
              <h2>Опишите вашу ситуацию</h2>
              <p>Оставьте контакты. Мы свяжемся с вами, уточним детали и предложим следующий шаг.</p>
              <div className="request-phones">
                {CONTACTS.phones.map((phone) => <a key={phone.href} href={phone.href}>{phone.display}</a>)}
              </div>
            </div>
            <LeadForm />
          </div>
        </section>

        <span className="legacy-anchor" id="rec639938959" aria-hidden="true" />
        <section className="contacts section shell" id="contacts">
          <div className="contact-layout">
            <div className="contact-copy">
              <p className="eyebrow">Контакты</p>
              <h2>Юридическая компания «Легалита»</h2>
              <address>
                <p>{CONTACTS.address}</p>
                <p>{CONTACTS.hours}</p>
                {CONTACTS.phones.map((phone) => <a key={phone.href} href={phone.href}>{phone.display}</a>)}
                <a href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a>
              </address>
              <div className="social-links">
                <a href={CONTACTS.social.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
                <a href={CONTACTS.social.telegram} target="_blank" rel="noreferrer">Telegram</a>
                <a href={CONTACTS.social.instagram} target="_blank" rel="noreferrer">Instagram*</a>
              </div>
            </div>
            <iframe
              className="map-frame"
              title="Легалита на карте Екатеринбурга"
              src="https://yandex.ru/map-widget/v1/?ll=60.570139%2C56.801582&z=16&pt=60.570139,56.801582,pm2gnm"
              width="760"
              height="500"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-layout">
          <div><strong>Legalita</strong><span>юридическая компания</span></div>
          <p>* Instagram принадлежит Meta, признанной экстремистской организацией и запрещённой в России.</p>
          <Link href={PRIVACY_PATH}>Политика конфиденциальности</Link>
        </div>
      </footer>
      <ConsultationDialog />
    </>
  );
}
