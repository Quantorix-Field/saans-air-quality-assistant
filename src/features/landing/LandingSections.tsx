import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/index.js';
import { IconLock } from './icons.js';
import { FAQS, FEATURES, STEPS } from './landingData.js';

export function HeroSection() {
  const { t } = useI18n();
  return (
    <section className="section hero-section" aria-labelledby="hero-heading">
      <div className="container container--hero">
        <h1 id="hero-heading" className="hero-reveal hero-title">
          {t('landing.hero.line1')}
          <br />
          {t('landing.hero.line2')}
        </h1>
        <p className="hero-reveal-delay-1 hero-lead">{t('landing.hero.lead')}</p>
        <div className="hero-reveal-delay-2 hero-actions">
          <Link to="/app" className="btn btn-primary">
            {t('landing.cta')}
          </Link>
          <a href="#how-it-works" className="btn btn-secondary">
            {t('landing.hero.how')}
          </a>
        </div>
      </div>
    </section>
  );
}

export function HowSection() {
  const { t } = useI18n();
  return (
    <section id="how-it-works" className="section section-alt" aria-labelledby="how-heading">
      <div className="container">
        <h2 id="how-heading" className="section-heading">
          {t('landing.how.heading')}
        </h2>
        <ol className="steps-grid list-reset">
          {STEPS.map((step, i) => (
            <li key={step.n} className={`stagger-${i + 1}`}>
              <div className="step-number" aria-hidden="true">
                {step.n}
              </div>
              <h3 className="step-title">{t(step.title)}</h3>
              <p className="text-muted">{t(step.desc)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  const { t } = useI18n();
  return (
    <section className="section" aria-labelledby="features-heading">
      <div className="container">
        <h2 id="features-heading" className="section-heading">
          {t('landing.features.heading')}
        </h2>
        <ul className="feature-grid list-reset">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <li key={title} className={`card stagger-${i + 1}`}>
              <div className="feature-icon">
                <Icon />
              </div>
              <h3 className="feature-title">{t(title)}</h3>
              <p className="feature-desc">{t(desc)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PrivacySection() {
  const { t } = useI18n();
  return (
    <section className="section section-alt" aria-labelledby="privacy-heading">
      <div className="container container--narrow">
        <div className="privacy-head">
          <div className="privacy-icon">
            <IconLock />
          </div>
          <h2 id="privacy-heading" className="privacy-title">
            {t('landing.privacy.heading')}
          </h2>
          <p className="lead-muted">{t('landing.privacy.body')}</p>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const { t } = useI18n();
  return (
    <section className="section" aria-labelledby="faq-heading">
      <div className="container container--medium">
        <h2 id="faq-heading" className="section-heading section-heading--tight">
          {t('landing.faq.heading')}
        </h2>
        <div>
          {FAQS.map((faq) => (
            <details key={faq.q}>
              <summary>{t(faq.q)}</summary>
              <div className="details-content">
                <p className="text-muted">{t(faq.a)}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  const { t } = useI18n();
  return (
    <section className="section section-alt section-center" aria-labelledby="cta-heading">
      <div className="container container--cta">
        <h2 id="cta-heading" className="cta-title">
          {t('landing.cta.heading')}
        </h2>
        <p className="cta-body">{t('landing.cta.body')}</p>
        <Link to="/app" className="btn btn-primary btn-large">
          {t('landing.cta')}
        </Link>
      </div>
    </section>
  );
}
