window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

(() => {
  const consentKey = 'noleunja-play:analytics-consent';
  const gdprRegions = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];
  const adsDenied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };

  // Google applies the region-specific default by visitor IP, so GDPR visitors start denied even without seeing the banner.
  gtag('consent', 'default', { ...adsDenied, analytics_storage: 'denied', region: gdprRegions });
  gtag('consent', 'default', { ...adsDenied, analytics_storage: 'granted' });

  function savedConsent() {
    try {
      return localStorage.getItem(consentKey);
    } catch {
      return null;
    }
  }

  const initialConsent = savedConsent();
  if (initialConsent === 'granted' || initialConsent === 'denied') {
    gtag('consent', 'update', { analytics_storage: initialConsent });
  }
  gtag('js', new Date());
  gtag('config', 'G-X57WD53B7F');

  const consentCopy = {
    ko: {
      label: '쿠키 동의',
      message: '노른자 플레이는 방문 통계를 위해 Google Analytics 쿠키를 사용해요. 분석 쿠키 사용에 동의하시나요?',
      accept: '동의',
      decline: '거부',
      settings: '쿠키 설정',
    },
    en: {
      label: 'Cookie consent',
      message: 'Noleunja Play uses Google Analytics cookies to measure visits. Do you allow analytics cookies?',
      accept: 'Accept',
      decline: 'Decline',
      settings: 'Cookie settings',
    },
    es: {
      label: 'Consentimiento de cookies',
      message: 'Noleunja Play usa cookies de Google Analytics para medir las visitas. ¿Permites las cookies de análisis?',
      accept: 'Aceptar',
      decline: 'Rechazar',
      settings: 'Configuración de cookies',
    },
    ja: {
      label: 'Cookieの同意',
      message: 'Noleunja Playはアクセス解析のためにGoogle AnalyticsのCookieを使用します。解析用Cookieの使用に同意しますか?',
      accept: '同意する',
      decline: '拒否する',
      settings: 'Cookie設定',
    },
  };
  const consentText = consentCopy[document.documentElement.lang] ?? consentCopy.en;

  // shortcut: the time zone only approximates who sees the banner; the IP-based default above is what keeps GDPR visitors opted out.
  const likelyGdprVisitor = (Intl.DateTimeFormat().resolvedOptions().timeZone ?? '').startsWith('Europe/');

  function setConsent(value) {
    try {
      localStorage.setItem(consentKey, value);
    } catch {
      // The choice still applies to this page view.
    }
    gtag('consent', 'update', { analytics_storage: value });
  }

  function openCookieSettings() {
    if (document.querySelector('.consent-banner')) return;
    const banner = document.createElement('section');
    banner.className = 'consent-banner';
    banner.setAttribute('aria-label', consentText.label);
    const message = document.createElement('p');
    message.textContent = consentText.message;
    const actions = document.createElement('div');
    for (const [value, label] of [['denied', consentText.decline], ['granted', consentText.accept]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.consent = value;
      button.addEventListener('click', () => {
        setConsent(value);
        banner.remove();
      });
      actions.append(button);
    }
    banner.append(message, actions);
    document.body.append(banner);
  }

  const consentStyle = `
  .consent-banner { position: fixed; z-index: 50; inset-inline: 16px; bottom: 16px; display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1rem; max-width: 720px; margin-inline: auto; padding: 1rem 1.1rem; border: 1px solid #e9e4dd; border-radius: 16px; background: white; color: #231b2a; box-shadow: 0 16px 45px #231b2a2b; font: 0.92rem/1.5 "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif; }
  .consent-banner p { flex: 1 1 18rem; margin: 0; word-break: keep-all; }
  .consent-banner div { display: flex; gap: 0.5rem; }
  .consent-banner button { min-height: 44px; padding: 0.4rem 1rem; border: 1px solid #e9e4dd; border-radius: 10px; background: white; color: #412874; font: inherit; font-weight: 800; cursor: pointer; }
  .consent-banner button[data-consent="granted"] { border-color: #2b1d3e; background: #2b1d3e; color: white; }
  .consent-settings { margin-inline-start: 0.75rem; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; }
  `;

  document.addEventListener('DOMContentLoaded', () => {
    if (!likelyGdprVisitor) return;
    const style = document.createElement('style');
    style.textContent = consentStyle;
    document.head.append(style);
    const footer = document.querySelector('.footer .container');
    if (footer) {
      const settings = document.createElement('button');
      settings.type = 'button';
      settings.className = 'consent-settings';
      settings.textContent = consentText.settings;
      settings.addEventListener('click', openCookieSettings);
      footer.append(settings);
    }
    if (!savedConsent()) openCookieSettings();
  });
})();
