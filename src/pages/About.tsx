import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

export default function About() {
  const { t } = useLanguage();
  return (
    <div className="max-w-xl mx-auto py-12 px-4 space-y-10 fade-in">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors"
      >
        <ChevronLeft size={14} />
        {t('common.back')}
      </Link>

      <h1 className="text-lg font-medium text-foreground tracking-wide">{t('about.title')}</h1>

      <div className="space-y-4 text-sm text-foreground/70 leading-relaxed">
        <p>{t('about.l1')}</p>
        <p>{t('about.l2')}</p>
        <p>{t('about.l3')}</p>
        <p>{t('about.l4')}</p>
        <p className="pt-2">{t('about.l5')}</p>
        <p>{t('about.l6')}</p>
        <p>{t('about.l7')}</p>
        <p>{t('about.l8')}</p>
        <p>{t('about.l9')}</p>
        <p>{t('about.l10')}</p>
        <p className="pt-2">{t('about.l11')}</p>
        <p>{t('about.l12')}</p>
        <p>{t('about.l13')}</p>
        <p className="pt-2">{t('about.l14')}</p>
        <p>{t('about.l15')}</p>
        <p>{t('about.l16')}</p>
        <p className="pt-2">{t('about.l17')}</p>
        <p>{t('about.l18')}</p>
        <p>{t('about.l19')}</p>
      </div>

      <footer className="pt-8 border-t border-border/20">
        <span className="text-xs text-muted-foreground/40">{t('nav.footerCopyright')}</span>
      </footer>
    </div>
  );
}
