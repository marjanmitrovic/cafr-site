(() => {
  const SECTION_ID = 'supporters';

  const translations = {
    cs: {
      kicker: 'PARTNEŘI A PODPORA',
      title: 'Prostor pro partnery UČFR',
      description: 'Místo pro reklamní partnery, sponzory a dárce, kteří podporují činnost UČFR.',
      tabsLabel: 'Partneři a podpora UČFR',
      advertising: 'Reklama',
      sponsors: 'Sponzoři',
      donors: 'Dárci',
      adPartner: 'Reklamní partner',
      adMeta: 'logo • odkaz • krátké sdělení',
      mainSponsor: 'Hlavní sponzor',
      projectPartner: 'Partner projektu',
      sponsorMeta: 'místo pro logo a odkaz',
      donorTitle: 'Děkujeme našim dárcům.',
      donorText: 'Jméno, název organizace nebo anonymní podpora budou uvedeny pouze se souhlasem dárce.'
    },
    en: {
      kicker: 'PARTNERS & SUPPORT',
      title: 'Space for UČFR partners',
      description: 'A discreet place for advertising partners, sponsors and donors who support the work of UČFR.',
      tabsLabel: 'UČFR partners and support',
      advertising: 'Advertising',
      sponsors: 'Sponsors',
      donors: 'Donors',
      adPartner: 'Advertising partner',
      adMeta: 'logo • link • short message',
      mainSponsor: 'Main sponsor',
      projectPartner: 'Project partner',
      sponsorMeta: 'space for logo and link',
      donorTitle: 'Thank you to our donors.',
      donorText: 'A name, organisation or anonymous contribution will be listed only with the donor’s consent.'
    }
  };

  function getText() {
    return translations[document.documentElement.lang === 'en' ? 'en' : 'cs'];
  }

  function injectSection() {
    const footer = document.querySelector('footer#contact');
    if (!footer || document.getElementById(SECTION_ID)) return;

    const t = getText();
    const section = document.createElement('section');
    section.id = SECTION_ID;
    section.className = 'supporters-section';
    section.setAttribute('aria-labelledby', 'supporters-title');

    section.innerHTML = `
      <div class="supporters-shell">
        <div class="supporters-intro">
          <span class="supporters-kicker">${t.kicker}</span>
          <h2 id="supporters-title">${t.title}</h2>
          <p>${t.description}</p>
        </div>

        <div class="supporters-tabs">
          <input type="radio" name="supporters-tab" id="supporters-ad" checked>
          <input type="radio" name="supporters-tab" id="supporters-sponsors">
          <input type="radio" name="supporters-tab" id="supporters-donors">

          <div class="supporters-tablist" aria-label="${t.tabsLabel}">
            <label for="supporters-ad">${t.advertising}</label>
            <label for="supporters-sponsors">${t.sponsors}</label>
            <label for="supporters-donors">${t.donors}</label>
          </div>

          <div class="supporters-panels">
            <div class="supporters-panel supporters-panel-ad">
              <div class="supporters-slot-grid">
                <a class="supporters-placeholder supporters-partner-link" href="https://www.ref-guide.cz/" target="_blank" rel="noopener noreferrer" aria-label="Ref Guide – otevřít web v nové záložce">
                  <span class="supporters-partner-brand">
                    <img class="supporters-partner-logo" src="data:image/png;base64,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" alt="RG logo">
                    <span class="supporters-partner-text">
                      <strong>Ref Guide</strong>
                      <small>www.ref-guide.cz ↗</small>
                    </span>
                  </span>
                </a>
                <div class="supporters-placeholder">
                  <span>${t.adPartner}</span>
                  <small>${t.adMeta}</small>
                </div>
              </div>
            </div>

            <div class="supporters-panel supporters-panel-sponsors">
              <div class="supporters-slot-grid">
                <div class="supporters-placeholder">
                  <span>${t.mainSponsor}</span>
                  <small>${t.sponsorMeta}</small>
                </div>
                <div class="supporters-placeholder">
                  <span>${t.projectPartner}</span>
                  <small>${t.sponsorMeta}</small>
                </div>
              </div>
            </div>

            <div class="supporters-panel supporters-panel-donors">
              <div class="supporters-note">
                <strong>${t.donorTitle}</strong><br>
                ${t.donorText}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    footer.before(section);
  }

  function start() {
    injectSection();

    const app = document.getElementById('app');
    if (!app) return;

    const observer = new MutationObserver(() => injectSection());
    observer.observe(app, { childList: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
