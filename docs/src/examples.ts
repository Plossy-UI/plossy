// Lista przykładowych stron (galeria). `slug` to nazwa pliku (polska); adres angielski — w `slugs` w i18n/index.ts.
import type { Lang } from './i18n';

type Text = Record<Lang, string>;

export const examples: { group: 'shop' | 'content' | 'patterns'; slug: string; title: Text; text: Text }[] = [
  { group: 'shop', slug: 'sklep', title: { pl: 'Strona główna sklepu', en: 'Shop home page' }, text: { pl: 'Hero ze slideshow, kafle kategorii, karuzela produktów, baner promocyjny, newsletter.', en: 'Slideshow hero, category tiles, product carousel, promo banner, newsletter.' } },
  { group: 'shop', slug: 'kategoria', title: { pl: 'Kategoria', en: 'Category' }, text: { pl: 'Lista produktów z filtrami, sortowaniem, paginacją i panelem filtrów na mobile.', en: 'Product list with filters, sorting, pagination and a mobile filter panel.' } },
  { group: 'shop', slug: 'produkt', title: { pl: 'Karta produktu', en: 'Product page' }, text: { pl: 'Galeria z lightboxem, warianty, zakładki, opinie i produkty powiązane.', en: 'Lightbox gallery, variants, tabs, reviews and related products.' } },
  { group: 'shop', slug: 'koszyk', title: { pl: 'Koszyk i zamówienie', en: 'Cart and checkout' }, text: { pl: 'Koszyk, podsumowanie i kroki zamówienia ze stepperem.', en: 'Cart, order summary and checkout steps with a stepper.' } },
  { group: 'content', slug: 'cms', title: { pl: 'Strona tekstowa (CMS)', en: 'Text page (CMS)' }, text: { pl: 'Strona „O nas" / regulamin: typografia artykułu, spis treści, cytaty, tabele.', en: 'An "About us" or terms page: article typography, table of contents, quotes, tables.' } },
  { group: 'content', slug: 'kontakt', title: { pl: 'Kontakt i FAQ', en: 'Contact and FAQ' }, text: { pl: 'Formularz z walidacją, dane kontaktowe i najczęstsze pytania.', en: 'A validated form, contact details and frequently asked questions.' } },
  { group: 'content', slug: 'blog', title: { pl: 'Blog — lista wpisów', en: 'Blog — post list' }, text: { pl: 'Wyróżniony wpis, siatka kart, kategorie i paginacja.', en: 'Featured post, card grid, categories and pagination.' } },
  { group: 'content', slug: 'wpis', title: { pl: 'Blog — wpis', en: 'Blog — post' }, text: { pl: 'Artykuł z autorem, komentarzami i powiązanymi wpisami.', en: 'An article with author, comments and related posts.' } },
  { group: 'content', slug: 'blad-404', title: { pl: 'Błąd 404', en: '404 error' }, text: { pl: 'Strona „nie znaleziono" z wyszukiwarką i skrótami.', en: 'A "not found" page with search and shortcuts.' } },
  { group: 'content', slug: 'logowanie', title: { pl: 'Logowanie i rejestracja', en: 'Sign in and sign up' }, text: { pl: 'Formularze konta z zakładkami, siłą hasła i kodem OTP.', en: 'Account forms with tabs, password strength and an OTP code.' } },
  { group: 'patterns', slug: 'karty', title: { pl: 'Karty', en: 'Cards' }, text: { pl: 'Galeria wzorców kart: produkt, wpis, cennik, profil, statystyka, opinia.', en: 'A gallery of card patterns: product, post, pricing, profile, stat, testimonial.' } },
  { group: 'patterns', slug: 'slidery', title: { pl: 'Slidery', en: 'Sliders' }, text: { pl: 'Slideshow hero, karuzele produktów, opinie, logotypy, galeria z miniaturami.', en: 'Hero slideshow, product carousels, testimonials, logos, a thumbnail gallery.' } },
  { group: 'patterns', slug: 'landing', title: { pl: 'Landing page', en: 'Landing page' }, text: { pl: 'Strona produktu SaaS: hero, funkcje, cennik, opinie, FAQ i CTA.', en: 'A SaaS product page: hero, features, pricing, testimonials, FAQ and CTA.' } },
  { group: 'patterns', slug: 'panel', title: { pl: 'Panel administracyjny', en: 'Admin dashboard' }, text: { pl: 'Dashboard z nawigacją boczną, statystykami, tabelą i aktywnością.', en: 'A dashboard with side navigation, stats, a table and activity feed.' } },
];
