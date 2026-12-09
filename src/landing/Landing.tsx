/**
 * Public landing page (also the GitHub Pages home).
 * Sections are addressable by id (#features, #how-it-works, #install, #claude-code,
 * #faq, #roadmap, #credits); the Router scrolls to them on hash changes.
 */
import { useEffect } from 'react';
import { useLocale, useT } from '../i18n/index.ts';
import { ClaudeCode } from './ClaudeCode.tsx';
import { Credits, Footer } from './Credits.tsx';
import { Faq } from './Faq.tsx';
import { Features } from './Features.tsx';
import { Hero } from './Hero.tsx';
import { HowItWorks } from './HowItWorks.tsx';
import { Install } from './Install.tsx';
import { repoFile } from './links.ts';
import { ExternalLink, buttonClass } from './ui.tsx';
import { Nav } from './Nav.tsx';
import { Preview } from './Preview.tsx';
import { Roadmap } from './Roadmap.tsx';
import './landing.css';

export default function Landing() {
  const locale = useLocale();
  const t = useT();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = `${t('brand.name')} — ${t('brand.slogan')}`;
  }, [locale, t]);

  useEffect(() => {
    // The Router scrolls on hash changes, but on a cold load of "#install" this lazy
    // chunk may not have been rendered yet; scroll once after the first paint.
    const anchor = window.location.hash.replace(/^#\/?/, '');
    if (!anchor || anchor.startsWith('office')) return;
    const id = window.requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ block: 'start' }));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div className="min-h-dvh bg-ink-950 text-ink-100">
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <section id="chatgpt" className="mx-auto max-w-5xl scroll-mt-20 px-5 pb-16">
          <div className="rounded-2xl border border-brand/25 bg-ink-900 p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight">{t('landing.chatgpt.cta')}</h2>
            <p className="mt-3 max-w-xl text-ink-300">{t('landing.chatgpt.body')}</p>
            <ExternalLink href={repoFile('docs/chatgpt.md')} className={buttonClass('secondary', 'mt-5')}>
              {t('landing.chatgpt.guide')}
            </ExternalLink>
          </div>
        </section>
        <Preview />
        <Features />
        <HowItWorks />
        <Install />
        <ClaudeCode />
        <Faq />
        <Roadmap />
        <Credits />
      </main>
      <Footer />
    </div>
  );
}
