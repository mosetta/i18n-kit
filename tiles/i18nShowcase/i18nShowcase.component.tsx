import { useState } from 'react';
import type { ReactElement } from 'react';
import { defineComponentSide, useAddToHead, useIsPreviewMode, useSettings, useStyler } from '@mosetta/react';
import { PlatformTheme, ThemeToggle, usePlatformTheme } from '@mosetta/ui';
import '@mosetta/ui/base.css';
import '@mosetta/ui/platform-theme.css';
import { I18nCatalog } from '../i18n/i18nCommon';
import type { II18nSettings } from '../i18n/i18nCommon';
import './i18nShowcase.styles.css';

export interface II18nShowcaseSettings {
  readonly cabinetOrigin?: string;
  readonly docsOrigin?: string;
  readonly projectOrigin?: string;
}

const DEFAULT_SETTINGS: Required<II18nShowcaseSettings> = {
  cabinetOrigin: 'https://platform.mosetta.link',
  docsOrigin: 'https://docs.mosetta.dev',
  projectOrigin: 'https://i18n-kit.mosetta.link',
};

type TShowcaseLocale = 'en' | 'ru' | 'es' | 'de';

const LOCALES: readonly { readonly code: TShowcaseLocale; readonly label: string }[] = [
  { code: 'en', label: 'EN · English' },
  { code: 'ru', label: 'RU · Русский' },
  { code: 'es', label: 'ES · Español' },
  { code: 'de', label: 'DE · Deutsch' },
];

const DEMO_DICTIONARY: II18nSettings = {
  defaultLanguage: 'en',
  values: {
    'hero.title': {
      en: 'Ship every page in every reader language.',
      ru: 'Публикуйте каждую страницу на языке читателя.',
      es: 'Publica cada página en el idioma de cada lector.',
      de: 'Veröffentliche jede Seite in der Sprache deiner Leser.',
    },
    'hero.body': {
      en: 'Only the active locale and default fallback travel to the browser — never unused languages.',
      ru: 'В браузер попадает только выбранная локаль и базовый язык — без лишних переводов.',
      es: 'Solo el idioma activo y el idioma base llegan al navegador, sin diccionarios innecesarios.',
      de: 'Nur die aktive Sprache und der Fallback werden an den Browser geliefert — kein Ballast.',
    },
    'hero.cta': {
      en: 'Start translating',
      ru: 'Начать перевод',
      es: 'Comenzar a traducir',
      de: 'Übersetzung starten',
    },
  },
};

const HIGHLIGHTS = [
  {
    title: 'Per-Locale Envelope Delivery',
    body: 'On every request, the server slices the dictionary down to the visitor locale plus the default fallback, keeping payloads lean.',
  },
  {
    title: 'Reference-Bound Block Settings',
    body: 'Any tile setting marked bindable references {"$ref": "i18n/<key>"} directly — no duplicate page trees per language.',
  },
  {
    title: 'Language Switcher Tile',
    body: 'Drop the Languages tile into any header or footer to render native, English, or reader-language labels with flags.',
  },
  {
    title: 'Host-Assisted Auto-Translation',
    body: 'Fill missing keys right inside the Workbench editor through your site translator while tracking outdated strings automatically.',
  },
] as const;

function installHrefOf(cabinetOrigin: string, projectOrigin: string): string {
  const from = typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol)
    ? window.location.origin
    : projectOrigin;
  const base = cabinetOrigin.replace(/\/+$/, '');
  return `${base}/install?${new URLSearchParams({ from, palette: '@mosetta/i18n-kit' }).toString()}`;
}

function I18nInteractivePreview(): ReactElement {
  const [locale, setLocale] = useState<TShowcaseLocale>('en');

  const delivered = I18nCatalog.valuesFor(DEMO_DICTIONARY, locale);
  const fullBytes = JSON.stringify(DEMO_DICTIONARY).length;
  const slicedBytes = JSON.stringify(delivered).length;
  const readKey = (key: string): string =>
    delivered.values[key]?.[locale] ?? delivered.values[key]?.[DEMO_DICTIONARY.defaultLanguage] ?? '';

  return (
    <section className="i18nsc-studio"
             aria-label="Interactive i18n translation preview"
             data-test-id="i18n-showcase-preview">
      <div className="i18nsc-studio__bar">
        <span className="i18nsc-studio__badge">@mosetta/i18n-kit · Per-locale payload slice</span>
        <div className="i18nsc-tabs"
             role="group"
             aria-label="Choose visitor language">
          {LOCALES.map((item) => (
            <button key={item.code}
                    type="button"
                    className={`i18nsc-tab${locale === item.code ? ' i18nsc-tab--active' : ''}`}
                    data-test-id={`i18n-showcase-locale-${item.code}`}
                    onClick={() => setLocale(item.code)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="i18nsc-studio__grid">
        <div className="i18nsc-preview"
             data-locale={locale}
             data-test-id="i18n-showcase-rendered">
          <span className="i18nsc-studio__badge">route.lang = &quot;{locale}&quot; · resolved via $ref</span>
          <h2 className="i18nsc-preview__title">{readKey('hero.title')}</h2>
          <p className="i18nsc-preview__body">{readKey('hero.body')}</p>
          <span className="i18nsc-preview__cta">{readKey('hero.cta')}</span>
        </div>

        <div className="i18nsc-payload"
             data-test-id="i18n-showcase-payload">
          <div className="i18nsc-payload__head">
            <span>Payload shipped for {locale.toUpperCase()}</span>
            <span className="i18nsc-payload__stat">{slicedBytes} B / {fullBytes} B</span>
          </div>
          <pre className="i18nsc-payload__code">{JSON.stringify(delivered, null, 2)}</pre>
        </div>
      </div>
    </section>
  );
}

export default defineComponentSide<II18nShowcaseSettings>({
  Component() {
    const styler = useStyler();
    const settings = useSettings<II18nShowcaseSettings>();
    const addToHead = useAddToHead();
    const isPreview = useIsPreviewMode();
    const { theme, toggleTheme } = usePlatformTheme({
      defaultTheme: 'dark',
      scope: 'site',
      storageKey: 'mosetta.site.i18n-kit.theme',
      isolated: isPreview || undefined,
    });

    if (!isPreview) {
      addToHead('nc-theme-boot', 'script', {}, PlatformTheme.bootstrapScript({
        defaultTheme: 'dark',
        scope: 'site',
        storageKey: 'mosetta.site.i18n-kit.theme',
      }));
    }

    const cabinetOrigin = settings.cabinetOrigin || DEFAULT_SETTINGS.cabinetOrigin;
    const docsOrigin = settings.docsOrigin || DEFAULT_SETTINGS.docsOrigin;
    const projectOrigin = settings.projectOrigin || DEFAULT_SETTINGS.projectOrigin;
    const installHref = installHrefOf(cabinetOrigin, projectOrigin);

    return (
      <div {...styler.part('root')}
           className="dui-root i18nsc-page"
           data-theme={theme}
           data-test-id="i18n-showcase">
        <header className="i18nsc-topbar">
          <div className="i18nsc-topbar__inner">
            <a className="i18nsc-brand"
               href="#top">
              <span className="i18nsc-brand__mark"
                    aria-hidden="true">M</span>
              <span>Mosetta Languages</span>
              <span className="i18nsc-brand__tag">@mosetta/i18n-kit</span>
            </a>
            <nav className="i18nsc-nav"
                 aria-label="Languages showcase navigation">
              <a className="i18nsc-nav__link"
                 href={cabinetOrigin}
                 rel="noreferrer">Cabinet</a>
              <a className="i18nsc-nav__link"
                 href={docsOrigin}
                 rel="noreferrer">Docs</a>
              <ThemeToggle theme={theme}
                           onToggle={toggleTheme}
                           testId="i18n-showcase-theme-toggle" />
            </nav>
          </div>
        </header>

        <main id="top"
              className="i18nsc-main">
          <section className="i18nsc-hero">
            <span className="i18nsc-eyebrow">Official Mosetta Palette · Internationalization</span>
            <h1 className="i18nsc-title">One page tree, every language your readers speak.</h1>
            <p className="i18nsc-lead">
              Keep every page string in a typed i18n provider block, let other blocks bind via $ref,
              deliver only the visitor&apos;s locale over the wire, and translate missing strings in place.
            </p>
            <div className="i18nsc-actions">
              <a className="i18nsc-btn i18nsc-btn--primary"
                 data-test-id="palette-showcase-install"
                 href={installHref}>Connect to my site</a>
              <a className="i18nsc-btn i18nsc-btn--ghost"
                 href={docsOrigin}
                 rel="noreferrer">Read documentation</a>
            </div>
            <ul className="i18nsc-pills"
                aria-label="Included i18n kit features">
              <li className="i18nsc-pill">i18n provider tile</li>
              <li className="i18nsc-pill">Languages switcher</li>
              <li className="i18nsc-pill">Per-locale SSR slicing</li>
              <li className="i18nsc-pill">$ref text binding</li>
            </ul>
          </section>

          <I18nInteractivePreview />

          <section className="i18nsc-grid"
                   aria-label="Key capabilities">
            {HIGHLIGHTS.map((item) => (
              <article key={item.title}
                       className="i18nsc-card">
                <h2 className="i18nsc-card__title">{item.title}</h2>
                <p className="i18nsc-card__body">{item.body}</p>
              </article>
            ))}
          </section>

          <footer className="i18nsc-footer">
            <span>@mosetta/i18n-kit · Published from its own independent project catalog</span>
            <a className="i18nsc-nav__link"
               href={installHref}>Connect via Install Deep-link</a>
          </footer>
        </main>
      </div>
    );
  },
  defaultSettings() {
    return DEFAULT_SETTINGS;
  },
});
