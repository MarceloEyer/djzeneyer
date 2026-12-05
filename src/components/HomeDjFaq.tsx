import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface HomeDjFaqProps {
  bookingPath: string;
}

const FAQ_IDS = ['1', '2', '3', '4', '5'] as const;

/** Visible Q&A about Brazilian Zouk DJs. Kept as plain markup so it is prerendered. */
export const HomeDjFaq: React.FC<HomeDjFaqProps> = ({ bookingPath }) => {
  const { t } = useTranslation('home');

  return (
    <section className="py-16 bg-surface" aria-labelledby="dj-faq-title">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <h2 id="dj-faq-title" className="text-2xl md:text-3xl font-bold mb-8 text-center font-display">
            {t('dj_faq.title')}
          </h2>
          <div className="space-y-6">
            {FAQ_IDS.map(id => (
              <div key={id}>
                <h3 className="text-lg font-bold mb-2 text-text font-display">{t(`dj_faq.q${id}`)}</h3>
                <p className="text-text/80 leading-relaxed">{t(`dj_faq.a${id}`)}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center">
            <Link to={bookingPath} className="text-primary hover:text-primary/80 font-semibold transition-colors">
              {t('dj_faq.cta')} →
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};
