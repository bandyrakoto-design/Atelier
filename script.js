/* ==========================================================================
   ATELIER VALIHA — Script principal (JavaScript natif, sans bibliothèque)
   --------------------------------------------------------------------------
   Rôle du fichier :
   1. Charger data.json et remplir le site avec son contenu.
   2. Garder le contenu de secours écrit dans index.html si le fichier est
      introuvable ou mal formé, et afficher un message clair.
   3. Ouvrir le menu sur téléphone/tablette.
   4. Préparer un e-mail lisible (mailto:) à partir du formulaire de devis.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Valeurs de secours : elles servent si data.json est indisponible.
     ------------------------------------------------------------------------ */
  var FALLBACK = Object.freeze({
    siteName: 'Atelier Valiha',
    brandSub: 'Menuiserie sur mesure',
    email: 'contact@atelier-valiha.mg',
    phone: '0383433529',
    phoneHref: 'tel:+261383433529',
    hours: 'Lundi – samedi · 8h – 17h30',
    title: 'Atelier Valiha — Menuiserie bois massif à Ivandry, Antananarivo',
    description: 'Atelier Valiha conçoit, fabrique et pose cuisines, dressings et mobilier de bureau sur mesure en bois massif à Ivandry, Antananarivo. Devis gratuit, réponse sous 24h.'
  });

  var PROJECT_TYPES_FALLBACK = [
    'Cuisine sur mesure',
    'Dressing & rangements',
    'Mobilier pro & bureaux',
    'Autre projet'
  ];

  var ICON_ARROW = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON_DOWN = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
  var ICON_CHECK = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12 4 4L19 6"/></svg>';
  var ICON_LOCK = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z"/></svg>';

  var BRAND_MARK = '<svg class="brand__mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
    '<rect x="1" y="1" width="46" height="46" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
    '<path d="M13 14 L24 35 L35 14" fill="none" stroke="currentColor" stroke-width="2.4"/>' +
    '<rect x="32" y="9" width="6" height="6" fill="#b4372a"/></svg>';

  var state = { data: null };
  var scrollTicking = false;
  var mailtoTimer = null;
  var lastMailto = '';

  /* ------------------------------------------------------------------------
     Petits outils défensifs
     ------------------------------------------------------------------------ */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  var HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (char) {
      return HTML_ESCAPES[char];
    });
  }

  function clean(value) {
    return String(value === null || value === undefined ? '' : value).trim();
  }

  function txt(value, fallback) {
    var result = clean(value);
    return result || (fallback === undefined ? '' : fallback);
  }

  function asList(value) {
    return Array.isArray(value) ? value : [];
  }

  function pad2(number) {
    return String(number).padStart(2, '0');
  }

  function cleanEmail(value) {
    var email = clean(value);
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : FALLBACK.email;
  }

  function safeTel(value) {
    var href = clean(value);
    return /^tel:[+0-9().\-\s]+$/.test(href) ? href : FALLBACK.phoneHref;
  }

  function safeAnchor(value) {
    var href = clean(value);
    return /^#[A-Za-z0-9_-]+$/.test(href) ? href : '#accueil';
  }

  function safeImage(value, fallback) {
    var src = clean(value);
    if (/^(assets\/|\.\/|\.\.\/|\/(?!\/)|https?:\/\/)/i.test(src)) {
      return src;
    }
    return fallback;
  }

  function safeDim(value, fallback) {
    var number = parseInt(value, 10);
    return number > 0 ? number : fallback;
  }

  function safeId(value, fallback) {
    var id = clean(value).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    return id || fallback;
  }

  function getEmail() {
    return state.data && state.data.meta ? cleanEmail(state.data.meta.email) : FALLBACK.email;
  }

  /* ------------------------------------------------------------------------
     Chargement et validation de data.json
     ------------------------------------------------------------------------ */
  function assertObject(value, label) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('la partie « ' + label + ' » est manquante ou mal écrite.');
    }
  }

  function assertList(value, label) {
    if (!Array.isArray(value)) {
      throw new Error('« ' + label + ' » doit être une liste entre crochets [ ... ].');
    }
  }

  function assertOk(condition, label) {
    if (!condition) {
      throw new Error('« ' + label + ' » est manquant ou mal écrit.');
    }
  }

  function heroHasImage(hero) {
    return Boolean(hero && hero.image && typeof hero.image === 'object');
  }

  function validateData(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('le contenu doit commencer par une accolade { et finir par une accolade }.');
    }

    ['meta', 'hero', 'services', 'projects', 'process', 'contact', 'footer'].forEach(function (key) {
      assertObject(data[key], key);
    });

    assertList(data.nav, 'nav');
    assertList(data.services.items, 'services.items');
    assertOk(heroHasImage(data.hero), 'hero.image');
    assertList(data.projects.items, 'projects.items');
    if (data.projects.items.length === 0) {
      throw new Error('« projects.items » doit contenir au moins une réalisation.');
    }
    assertList(data.process.steps, 'process.steps');
    assertObject(data.contact.form, 'contact.form');
    assertList(data.contact.form.projectTypes, 'contact.form.projectTypes');
    assertList(data.contact.areas, 'contact.areas');

    return data;
  }

  /* ------------------------------------------------------------------------
     Fragments HTML réutilisables
     ------------------------------------------------------------------------ */
  function renderImage(image, options) {
    var opts = options || {};
    var item = image && typeof image === 'object' ? image : {};
    var src = safeImage(item.src, opts.fallback);
    var alt = txt(item.alt, opts.altFallback || '');
    var width = safeDim(item.width, opts.width || 1000);
    var height = safeDim(item.height, opts.height || 1250);
    var loading = opts.eager ? ' fetchpriority="high"' : ' loading="lazy"';
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" width="' + width + '" height="' + height + '"' + loading + ' decoding="async">';
  }

  function renderBrand(meta, light) {
    var siteName = txt(meta.siteName, FALLBACK.siteName);
    var brandSub = txt(meta.brandSub, FALLBACK.brandSub);
    return '<a class="brand' + (light ? ' brand--light' : '') + '" href="#accueil" aria-label="' + esc(siteName) + ' — retour à l’accueil">' +
      BRAND_MARK +
      '<span class="brand__text"><span class="brand__name">' + esc(siteName) + '</span>' +
      '<span class="brand__sub">' + esc(brandSub) + '</span></span></a>';
  }

  function renderNav(nav) {
    return asList(nav).map(function (item) {
      var entry = item && typeof item === 'object' ? item : {};
      return '<li><a class="nav__link" href="' + esc(safeAnchor(entry.href)) + '">' + esc(txt(entry.label, 'Section')) + '</a></li>';
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Rendu du hero
     ------------------------------------------------------------------------ */
  function renderHero(hero, meta) {
    var title = txt(hero.title, 'Chaque meuble est pensé, fabriqué et posé par nos mains,');
    var accent = txt(hero.titleAccent, 'du premier trait de crayon à la dernière vis.');
    var primaryCta = txt(hero.primaryCta, 'Demander un devis');
    var secondaryCta = txt(hero.secondaryCta, 'Voir nos réalisations');

    return '' +
      '<div class="container hero__grid">' +
        '<div class="hero__copy">' +
          '<p class="eyebrow"><span class="eyebrow__dash" aria-hidden="true"></span>' + esc(txt(hero.eyebrow, meta.zone || FALLBACK.siteName)) + '</p>' +
          '<h1 class="hero__title" id="hero-title">' + esc(title) + (accent ? ' <em>' + esc(accent) + '</em>' : '') + '</h1>' +
          '<p class="hero__subtitle">' + esc(txt(hero.subtitle)) + '</p>' +
          '<div class="hero__actions">' +
            '<a class="btn btn--signal btn--lg" href="#contact"><span>' + esc(primaryCta) + '</span>' + ICON_ARROW + '</a>' +
            '<a class="link-arrow" href="#realisations"><span>' + esc(secondaryCta) + '</span>' + ICON_DOWN + '</a>' +
          '</div>' +
          '<p class="hero__reassurance">' + ICON_CHECK + '<span>' + esc(txt(hero.reassurance, 'Réponse sous 24h · Devis gratuit')) + '</span></p>' +
        '</div>' +
        '<div class="hero__visual">' +
          '<div class="hero__frame">' +
            '<figure class="hero__main">' + renderImage(hero.image, {
              fallback: 'assets/images/hero-cuisine.webp',
              altFallback: 'Cuisine sur mesure en bois clair',
              width: 1000,
              height: 1250,
              eager: true
            }) + '</figure>' +
            '<figure class="hero__detail">' + renderImage(hero.detailImage, {
              fallback: 'assets/images/hero-atelier.webp',
              altFallback: 'Artisan travaillant le bois massif à l’atelier',
              width: 640,
              height: 800,
              eager: true
            }) + '</figure>' +
            '<div class="hero__seal" aria-hidden="true"><span>' + esc(txt(hero.sealTop, 'Fait main')) + '</span><i></i><span>' + esc(txt(hero.sealBottom, 'à Ivandry')) + '</span></div>' +
            '<div class="hero__caption">' +
              '<span class="hero__caption-kicker">' + esc(txt(hero.captionKicker, 'Dernière livraison')) + '</span>' +
              '<strong>' + esc(txt(hero.captionTitle)) + '</strong>' +
              '<span>' + esc(txt(hero.captionText)) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Rendu du savoir-faire (services)
     ------------------------------------------------------------------------ */
  function renderServices(services) {
    var items = asList(services.items).map(function (item, index) {
      var entry = item && typeof item === 'object' ? item : {};
      var number = txt(entry.number, pad2(index + 1));
      var points = asList(entry.points).filter(function (point) { return clean(point); }).map(function (point) {
        return '<li>' + esc(point) + '</li>';
      }).join('');
      var price = txt(entry.price) ?
        '<div class="service__price">' +
          '<span class="service__price-label">' + esc(txt(entry.priceLabel, 'À partir de')) + '</span>' +
          '<strong class="service__price-value">' + esc(entry.price) + '</strong>' +
          (txt(entry.priceNote) ? '<span class="service__price-note">' + esc(entry.priceNote) + '</span>' : '') +
        '</div>' : '';
      var cta = txt(entry.cta) ?
        '<a class="link-arrow link-arrow--light service__cta" href="#contact" data-project="' + esc(txt(entry.projectType, 'Autre projet')) + '">' +
          '<span>' + esc(entry.cta) + '</span>' + ICON_ARROW +
        '</a>' : '';

      return '<article class="service" id="service-' + esc(safeId(entry.id, 'metier-' + (index + 1))) + '">' +
        '<span class="service__number" aria-hidden="true">' + esc(number) + '</span>' +
        '<h3 class="service__title">' + esc(txt(entry.title)) + '</h3>' +
        '<p class="service__desc">' + esc(txt(entry.description)) + '</p>' +
        (points ? '<ul class="service__points">' + points + '</ul>' : '') +
        price +
        cta +
      '</article>';
    }).join('');

    var note = txt(services.note);
    var aside = txt(services.aside);
    var foot = (note || aside) ?
      '<div class="services__foot">' +
        (note ? '<p>' + esc(note) + '</p>' : '') +
        (aside ? '<span class="services__aside">' + esc(aside) + '</span>' : '') +
      '</div>' : '';

    return '' +
      '<div class="container">' +
        '<header class="section-head section-head--light">' +
          '<div class="section-head__main">' +
            '<p class="eyebrow eyebrow--light"><span class="eyebrow__dash" aria-hidden="true"></span>' + esc(txt(services.eyebrow, 'Savoir-faire')) + '</p>' +
            '<h2 id="services-title">' + esc(txt(services.title)) + '</h2>' +
          '</div>' +
          '<p class="section-head__intro">' + esc(txt(services.intro)) + '</p>' +
        '</header>' +
        '<div class="services__grid">' + items + '</div>' +
        foot +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Rendu des réalisations et des avis
     ------------------------------------------------------------------------ */
  function initialsFromName(name) {
    var words = clean(name).split(/\s+/).filter(Boolean);
    if (!words.length) {
      return 'AV';
    }
    return words.slice(0, 2).map(function (word) { return word.charAt(0).toUpperCase(); }).join('');
  }

  function renderProjects(projects) {
    var items = asList(projects.items).map(function (item, index) {
      var entry = item && typeof item === 'object' ? item : {};
      var defaultLayout = (index % 4 === 0 || index % 4 === 3) ? 'wide' : 'narrow';
      var layout = entry.layout === 'wide' || entry.layout === 'narrow' ? entry.layout : defaultLayout;
      var category = txt(entry.category, 'Réalisation');
      var location = txt(entry.location);
      var title = txt(entry.title, 'Projet sur mesure');
      var wood = txt(entry.wood);
      var finish = txt(entry.finish);
      var specs = (wood || finish) ?
        '<dl class="project__specs">' +
          (wood ? '<div><dt>Essence</dt><dd>' + esc(wood) + '</dd></div>' : '') +
          (finish ? '<div><dt>Finition</dt><dd>' + esc(finish) + '</dd></div>' : '') +
        '</dl>' : '';

      return '<article class="project project--' + layout + '" id="projet-' + esc(safeId(entry.id, 'realisation-' + (index + 1))) + '">' +
        '<div class="project__media">' +
          renderImage({ src: entry.image, alt: txt(entry.imageAlt, 'Réalisation « ' + title + ' »'), width: entry.imageWidth, height: entry.imageHeight }, {
            fallback: 'assets/images/realisation-cuisine.webp',
            altFallback: 'Réalisation « ' + title + ' »',
            width: 1280,
            height: 960
          }) +
          '<span class="project__index" aria-hidden="true">' + pad2(index + 1) + '</span>' +
        '</div>' +
        '<div class="project__body">' +
          '<p class="project__meta"><span>' + esc(category) + '</span>' + (location ? '<span class="project__dot" aria-hidden="true"></span><span>' + esc(location) + '</span>' : '') + '</p>' +
          '<h3 class="project__title">' + esc(title) + '</h3>' +
          specs +
          '<p class="project__desc">' + esc(txt(entry.description)) + '</p>' +
          (txt(entry.budget) ? '<p class="project__budget">' + esc(entry.budget) + '</p>' : '') +
        '</div>' +
      '</article>';
    }).join('');

    var testimonials = asList(projects.testimonials).map(function (item) {
      var entry = item && typeof item === 'object' ? item : {};
      var name = txt(entry.name, 'Client de l’atelier');
      return '<figure class="testimonial">' +
        '<span class="testimonial__mark" aria-hidden="true">“</span>' +
        '<blockquote><p>' + esc(txt(entry.quote)) + '</p></blockquote>' +
        '<figcaption>' +
          '<span class="testimonial__avatar" aria-hidden="true">' + esc(txt(entry.initials, initialsFromName(name))) + '</span>' +
          '<span><strong>' + esc(name) + '</strong><small>' + esc(txt(entry.place)) + '</small></span>' +
        '</figcaption>' +
      '</figure>';
    }).join('');

    var testimonialsTitle = txt(projects.testimonialsTitle, 'Ils nous font confiance');
    var testimonialsBlock = testimonials ?
      '<div class="testimonials">' +
        '<div class="testimonials__intro">' +
          '<p class="eyebrow"><span class="eyebrow__dash" aria-hidden="true"></span>Paroles de clients</p>' +
          '<h3>' + esc(testimonialsTitle) + '</h3>' +
        '</div>' +
        '<div class="testimonials__list">' + testimonials + '</div>' +
      '</div>' : '';

    var title = txt(projects.title, 'Des réalisations qui tiennent');
    var accent = txt(projects.titleAccent, 'debout.');

    return '' +
      '<div class="container">' +
        '<header class="section-head">' +
          '<div class="section-head__main">' +
            '<p class="eyebrow"><span class="eyebrow__dash" aria-hidden="true"></span>' + esc(txt(projects.eyebrow, 'Réalisations')) + '</p>' +
            '<h2 id="projects-title">' + esc(title) + (accent ? ' <em>' + esc(accent) + '</em>' : '') + '</h2>' +
          '</div>' +
          '<p class="section-head__intro">' + esc(txt(projects.intro)) + '</p>' +
        '</header>' +
        '<div class="projects__grid">' + items + '</div>' +
        testimonialsBlock +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Rendu du processus
     ------------------------------------------------------------------------ */
  function renderProcess(process) {
    var steps = asList(process.steps).map(function (item, index) {
      var entry = item && typeof item === 'object' ? item : {};
      return '<li class="step">' +
        '<span class="step__number" aria-hidden="true">' + esc(txt(entry.number, pad2(index + 1))) + '</span>' +
        '<div class="step__body">' +
          '<h3>' + esc(txt(entry.title)) + '</h3>' +
          '<p>' + esc(txt(entry.description)) + '</p>' +
          (txt(entry.detail) ? '<p class="step__detail">' + esc(entry.detail) + '</p>' : '') +
        '</div>' +
      '</li>';
    }).join('');

    return '' +
      '<div class="container process__grid">' +
        '<div class="process__intro">' +
          '<p class="eyebrow"><span class="eyebrow__dash" aria-hidden="true"></span>' + esc(txt(process.eyebrow, 'Notre méthode')) + '</p>' +
          '<h2 id="process-title">' + esc(txt(process.title)) + '</h2>' +
          '<p class="process__lead">' + esc(txt(process.intro)) + '</p>' +
          (txt(process.note) ? '<p class="process__note"><span aria-hidden="true"></span>' + esc(process.note) + '</p>' : '') +
        '</div>' +
        '<ol class="steps">' + steps + '</ol>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Rendu de la zone de contact et du formulaire
     ------------------------------------------------------------------------ */
  function renderContact(contact, meta) {
    var form = contact.form && typeof contact.form === 'object' ? contact.form : {};
    var email = cleanEmail(meta.email);
    var phone = txt(meta.phone, FALLBACK.phone);
    var phoneHref = safeTel(meta.phoneHref);
    var responseDetail = txt(meta.responseDetail, 'Sous 24h, du lundi au samedi');

    var areas = asList(contact.areas).filter(function (area) { return clean(area); }).map(function (area) {
      return '<li>' + esc(area) + '</li>';
    }).join('');

    var projectTypes = asList(form.projectTypes).filter(function (type) { return clean(type); });
    if (!projectTypes.length) {
      projectTypes = PROJECT_TYPES_FALLBACK.slice();
    }
    var options = projectTypes.map(function (type) {
      return '<option value="' + esc(type) + '">' + esc(type) + '</option>';
    }).join('');

    var title = txt(contact.title, 'Parlons de votre');
    var accent = txt(contact.titleAccent, 'projet.');

    return '' +
      '<div class="container contact__grid">' +
        '<div class="contact__info">' +
          '<p class="eyebrow eyebrow--light"><span class="eyebrow__dash" aria-hidden="true"></span>' + esc(txt(contact.eyebrow, 'Zone d’intervention & contact')) + '</p>' +
          '<h2 id="contact-title">' + esc(title) + (accent ? ' <em>' + esc(accent) + '</em>' : '') + '</h2>' +
          '<p class="contact__lead">' + esc(txt(contact.intro)) + '</p>' +
          '<div class="contact-info">' +
            '<div class="contact-info__item">' +
              '<h3 class="contact-info__label">Zone d’intervention</h3>' +
              '<div class="contact-info__body">' +
                '<p class="contact-info__strong">' + esc(txt(contact.zoneTitle, 'Ivandry & tout le Grand Tana')) + '</p>' +
                '<p class="contact-info__text">' + esc(txt(contact.zoneText)) + '</p>' +
                (areas ? '<ul class="areas" aria-label="Quartiers desservis">' + areas + '</ul>' : '') +
              '</div>' +
            '</div>' +
            '<div class="contact-info__item">' +
              '<h3 class="contact-info__label">Horaires</h3>' +
              '<div class="contact-info__body"><p class="contact-info__value">' + esc(txt(meta.hours, FALLBACK.hours)) + '</p></div>' +
            '</div>' +
            '<div class="contact-info__item">' +
              '<h3 class="contact-info__label">Téléphone</h3>' +
              '<div class="contact-info__body"><a class="contact-info__link contact-info__link--phone" href="' + esc(phoneHref) + '">' + esc(phone) + '</a></div>' +
            '</div>' +
            '<div class="contact-info__item">' +
              '<h3 class="contact-info__label">E-mail</h3>' +
              '<div class="contact-info__body"><a class="contact-info__link" href="mailto:' + esc(email) + '">' + esc(email) + '</a></div>' +
            '</div>' +
            '<div class="contact-info__item">' +
              '<h3 class="contact-info__label">Délai de réponse</h3>' +
              '<div class="contact-info__body"><p class="contact-info__value">' + esc(responseDetail) + '</p></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="quote-form-wrap">' +
          '<form class="quote-form" id="quote-form" action="mailto:' + esc(email) + '" method="post" enctype="text/plain" aria-labelledby="form-title" novalidate>' +
            '<div class="quote-form__head">' +
              '<p class="eyebrow eyebrow--dark"><span class="eyebrow__dash" aria-hidden="true"></span>Demande de devis</p>' +
              '<h3 id="form-title">' + esc(txt(form.title, 'Parlez-nous de votre projet')) + '</h3>' +
              '<p>' + esc(txt(form.intro)) + '</p>' +
            '</div>' +
            '<div class="form-grid">' +
              '<div class="field">' +
                '<label for="nom">' + esc(txt(form.nameLabel, 'Votre nom')) + ' <span class="field__req" aria-hidden="true">*</span></label>' +
                '<input id="nom" name="nom" type="text" autocomplete="name" placeholder="' + esc(txt(form.namePlaceholder, 'Ex. : Miora Rakoto')) + '" required maxlength="80">' +
              '</div>' +
              '<div class="field">' +
                '<label for="telephone">' + esc(txt(form.phoneLabel, 'Téléphone (facultatif)')) + '</label>' +
                '<input id="telephone" name="telephone" type="tel" inputmode="tel" autocomplete="tel" placeholder="' + esc(txt(form.phonePlaceholder, 'Ex. : 034 00 000 00')) + '" maxlength="30">' +
              '</div>' +
              '<div class="field">' +
                '<label for="type-projet">' + esc(txt(form.projectLabel, 'Type de projet')) + ' <span class="field__req" aria-hidden="true">*</span></label>' +
                '<select id="type-projet" name="type-projet" required>' +
                  '<option value="" selected disabled>' + esc(txt(form.projectPlaceholder, 'Choisissez un type de projet')) + '</option>' +
                  options +
                '</select>' +
              '</div>' +
              '<div class="field">' +
                '<label for="quartier">' + esc(txt(form.quartierLabel, 'Quartier')) + ' <span class="field__req" aria-hidden="true">*</span></label>' +
                '<input id="quartier" name="quartier" type="text" autocomplete="address-level3" placeholder="' + esc(txt(form.quartierPlaceholder, 'Ex. : Ivandry, Ambatobe…')) + '" required maxlength="80">' +
              '</div>' +
              '<div class="field field--full">' +
                '<label for="message">' + esc(txt(form.messageLabel, 'Votre message')) + ' <span class="field__req" aria-hidden="true">*</span></label>' +
                '<textarea id="message" name="message" rows="4" placeholder="' + esc(txt(form.messagePlaceholder, 'La pièce, vos envies, vos contraintes…')) + '" required maxlength="1500"></textarea>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn--signal btn--lg btn--block" type="submit"><span>' + esc(txt(form.submit, 'Préparer mon e-mail')) + '</span>' + ICON_ARROW + '</button>' +
            '<p class="form-status" id="form-status" role="status" aria-live="polite"></p>' +
            '<p class="form-retry" id="form-retry" hidden><a href="mailto:' + esc(email) + '" data-fallback-mailto>Réessayer d’ouvrir mon e-mail</a></p>' +
            '<p class="quote-form__note">' + ICON_LOCK + '<span>' + esc(txt(form.note, 'Aucune donnée n’est enregistrée sur ce site. Réponse sous 24h.')) + '</span></p>' +
          '</form>' +
        '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Rendu du pied de page
     ------------------------------------------------------------------------ */
  function renderFooter(footer, meta, nav) {
    var siteName = txt(meta.siteName, FALLBACK.siteName);
    var email = cleanEmail(meta.email);
    var phone = txt(meta.phone, FALLBACK.phone);
    var phoneHref = safeTel(meta.phoneHref);
    var links = asList(nav).map(function (item) {
      var entry = item && typeof item === 'object' ? item : {};
      return '<li><a href="' + esc(safeAnchor(entry.href)) + '">' + esc(txt(entry.label, 'Section')) + '</a></li>';
    }).join('');
    var year = new Date().getFullYear();

    return '' +
      '<div class="container">' +
        '<div class="footer__top">' +
          '<div class="footer__brand">' +
            renderBrand(meta, true) +
            '<p class="footer__tagline">' + esc(txt(footer.tagline)) + '</p>' +
          '</div>' +
          '<nav class="footer__nav" aria-label="Navigation de pied de page">' +
            '<p class="footer__title">Explorer</p>' +
            '<ul>' + links + '</ul>' +
          '</nav>' +
          '<div class="footer__contact">' +
            '<p class="footer__title">Contact</p>' +
            '<a href="' + esc(phoneHref) + '">' + esc(phone) + '</a>' +
            '<a href="mailto:' + esc(email) + '">' + esc(email) + '</a>' +
            '<p>' + esc(txt(meta.city, 'Ivandry, Antananarivo')) + '<br>' + esc(txt(meta.hours, FALLBACK.hours)) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="footer__bottom">' +
          '<p>© ' + year + ' ' + esc(txt(footer.legal, FALLBACK.siteName + ' — Ivandry, Antananarivo. Tous droits réservés.')) + '</p>' +
          '<p class="footer__credit">' + esc(txt(footer.credit)) + '</p>' +
          '<a class="footer__top-link" href="#accueil">Retour en haut <span aria-hidden="true">↑</span></a>' +
        '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Mise à jour des métadonnées et des éléments hors sections
     ------------------------------------------------------------------------ */
  function setMeta(selector, value) {
    var element = $(selector);
    if (element) {
      element.setAttribute('content', value);
    }
  }

  function updateStructuredData(meta) {
    var holder = $('#donnees-structurees');
    if (!holder) {
      return;
    }
    var schema = {
      '@context': 'https://schema.org',
      '@type': 'HomeAndConstructionBusiness',
      name: txt(meta.siteName, FALLBACK.siteName),
      description: txt(meta.description, FALLBACK.description),
      telephone: safeTel(meta.phoneHref).replace(/^tel:/, ''),
      email: cleanEmail(meta.email),
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Ivandry',
        addressLocality: 'Antananarivo',
        addressCountry: 'MG'
      },
      areaServed: txt(meta.zone, 'Grand Tana'),
      openingHours: 'Mo-Sa 08:00-17:30',
      priceRange: '$$'
    };
    holder.textContent = JSON.stringify(schema, null, 2);
  }

  function applyMeta(meta, hero, nav) {
    var siteName = txt(meta.siteName, FALLBACK.siteName);
    var brandSub = txt(meta.brandSub, FALLBACK.brandSub);
    var title = txt(meta.title, FALLBACK.title);
    var description = txt(meta.description, FALLBACK.description);
    var email = cleanEmail(meta.email);
    var phone = txt(meta.phone, FALLBACK.phone);
    var phoneHref = safeTel(meta.phoneHref);
    var hours = txt(meta.hours, FALLBACK.hours);
    var ctaLabel = txt(hero.primaryCta, 'Demander un devis');

    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:site_name"]', siteName);
    setMeta('meta[name="author"]', siteName);

    $$('[data-brand-name]').forEach(function (element) { element.textContent = siteName; });
    $$('[data-brand-sub]').forEach(function (element) { element.textContent = brandSub; });

    var headerCta = $('.header__cta');
    if (headerCta) {
      headerCta.setAttribute('aria-label', ctaLabel);
    }
    $$('[data-cta-label]').forEach(function (element) { element.textContent = ctaLabel; });

    var navList = $('#nav-list');
    if (navList) {
      navList.innerHTML = renderNav(nav);
    }

    // Contacts rapides dans le menu mobile (éléments fixes de l'en-tête)
    $$('[data-meta-phone-link]').forEach(function (element) {
      element.setAttribute('href', phoneHref);
      element.textContent = phone;
    });
    $$('[data-meta-email-link]').forEach(function (element) {
      element.setAttribute('href', 'mailto:' + email);
      element.textContent = email;
    });
    $$('[data-meta-hours]').forEach(function (element) { element.textContent = hours; });

    updateStructuredData(meta);
  }

  /* ------------------------------------------------------------------------
     Affichage complet avec les données de data.json
     ------------------------------------------------------------------------ */
  function renderAll(data) {
    var meta = data.meta || {};
    var hero = data.hero || {};
    var heroSection = $('#accueil');
    var servicesSection = $('#savoir-faire');
    var projectsSection = $('#realisations');
    var processSection = $('#methode');
    var contactSection = $('#contact');
    var footer = $('#pied-de-page');

    applyMeta(meta, hero, data.nav);

    if (heroSection) { heroSection.innerHTML = renderHero(hero, meta); }
    if (servicesSection) { servicesSection.innerHTML = renderServices(data.services || {}); }
    if (projectsSection) { projectsSection.innerHTML = renderProjects(data.projects || {}); }
    if (processSection) { processSection.innerHTML = renderProcess(data.process || {}); }
    if (contactSection) { contactSection.innerHTML = renderContact(data.contact || {}, meta); }
    if (footer) { footer.innerHTML = renderFooter(data.footer || {}, meta, data.nav); }

    updateActiveNav();
  }

  function showFallbackAlert() {
    var alert = $('#data-alert');
    if (alert) {
      alert.hidden = false;
    }
  }

  async function loadData() {
    try {
      var response = await fetch('data.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('fichier introuvable (code HTTP ' + response.status + ')');
      }

      var raw = await response.text();
      var data;
      try {
        data = JSON.parse(raw);
      } catch (syntaxError) {
        throw new Error('data.json contient une erreur de syntaxe : ' + syntaxError.message);
      }

      validateData(data);
      state.data = data;
      renderAll(data);
      document.documentElement.setAttribute('data-data', 'ok');
    } catch (error) {
      document.documentElement.setAttribute('data-data', 'fallback');
      showFallbackAlert();
      // Message utile pour la personne qui modifie le site (console du navigateur).
      console.error(
        '[Atelier Valiha] data.json n’a pas pu être chargé. Le contenu de secours de index.html reste affiché.\n' +
        'Vérifiez les virgules, les guillemets doubles et les crochets. Détail : ' + (error && error.message ? error.message : error)
      );
    }
  }

  /* ------------------------------------------------------------------------
     Menu mobile / tablette
     ------------------------------------------------------------------------ */
  function initNav() {
    var toggle = $('.nav-toggle');
    var nav = $('#nav-principal');
    if (!toggle || !nav) {
      return;
    }

    function isMobile() {
      return window.matchMedia('(max-width: 900px)').matches;
    }

    function setOpen(open, returnFocus) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);

      if (open) {
        // Laisse au navigateur le temps d'afficher le panneau avant de donner le focus.
        var firstLink = $('a', nav);
        if (firstLink) {
          window.setTimeout(function () {
            if (nav.classList.contains('is-open')) {
              firstLink.focus({ preventScroll: true });
            }
          }, 60);
        }
      } else if (returnFocus) {
        toggle.focus({ preventScroll: true });
      }
    }

    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      setOpen(open, false);
    });

    nav.addEventListener('click', function (event) {
      var link = event.target && event.target.closest ? event.target.closest('a') : null;
      if (link && isMobile() && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false, false);
      }
    });

    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') !== 'true') {
        return;
      }
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false, false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false, true);
      }
    });

    window.addEventListener('resize', function () {
      if (!isMobile() && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false, false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     En-tête au défilement + lien de navigation actif
     ------------------------------------------------------------------------ */
  function updateActiveNav() {
    var links = $$('.nav__link');
    if (!links.length) {
      return;
    }

    var rootStyles = getComputedStyle(document.documentElement);
    var headerHeight = parseFloat(rootStyles.getPropertyValue('--header-h')) || 80;
    var probe = window.scrollY + headerHeight + 130;
    var activeLink = null;
    var activeTop = -Infinity;

    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (!/^#[A-Za-z0-9_-]+$/.test(href)) {
        return;
      }
      var section = document.querySelector(href);
      if (!section) {
        return;
      }
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= probe && top > activeTop) {
        activeTop = top;
        activeLink = link;
      }
    });

    links.forEach(function (link) {
      if (link === activeLink) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function onScroll() {
    if (scrollTicking) {
      return;
    }
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      var header = $('#site-header');
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 6);
      }
      updateActiveNav();
      scrollTicking = false;
    });
  }

  function initScrollEffects() {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ------------------------------------------------------------------------
     Formulaire de devis → e-mail pré-rempli (mailto:)
     ------------------------------------------------------------------------ */
  function buildMailto(payload, email) {
    var values = payload && typeof payload === 'object' ? payload : {};
    var name = txt(values.name);
    var phone = txt(values.phone);
    var project = txt(values.project, 'Projet à préciser');
    var quartier = txt(values.quartier, 'Quartier à préciser');
    var message = txt(values.message);
    var to = cleanEmail(email);

    var subject = 'Demande de devis — ' + project + ' — ' + quartier;
    var lines = [
      'Bonjour l’atelier Valiha,',
      '',
      'Je souhaite obtenir un devis. Voici les détails de ma demande :',
      '',
      'Nom : ' + name
    ];

    if (phone) {
      lines.push('Téléphone : ' + phone);
    }

    lines.push(
      'Type de projet : ' + project,
      'Quartier : ' + quartier,
      '',
      'Mon projet :',
      message,
      '',
      'Merci de me recontacter.',
      'Bien cordialement,',
      name
    );

    var body = lines.join('\r\n');
    var recipient = encodeURIComponent(to).replace(/%40/g, '@');
    return 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function fieldValue(form, name) {
    var field = form && form.elements ? form.elements.namedItem(name) : null;
    if (!field || typeof field === 'undefined' || field === null) {
      return '';
    }
    if (typeof field.value === 'string') {
      return field.value.trim();
    }
    return '';
  }

  function setFormStatus(form, message, type) {
    var status = $('.form-status', form);
    var retry = $('.form-retry', form);
    if (status) {
      status.textContent = message || '';
      status.className = 'form-status' + (type ? ' is-' + type : '');
    }
    if (retry) {
      retry.hidden = true;
    }
  }

  function handleQuoteSubmit(event) {
    var form = event.target;
    if (!form || form.id !== 'quote-form') {
      return;
    }
    event.preventDefault();

    var requiredNames = ['nom', 'type-projet', 'quartier', 'message'];
    requiredNames.forEach(function (name) {
      var field = form.elements.namedItem(name);
      if (field && typeof field.setCustomValidity === 'function') {
        field.setCustomValidity(clean(field.value) === '' ? 'Merci de remplir ce champ.' : '');
      }
    });

    if (!form.checkValidity()) {
      form.reportValidity();
      setFormStatus(form, 'Merci de compléter les champs obligatoires signalés par un astérisque.', 'error');
      return;
    }

    var payload = {
      name: fieldValue(form, 'nom'),
      phone: fieldValue(form, 'telephone'),
      project: fieldValue(form, 'type-projet'),
      quartier: fieldValue(form, 'quartier'),
      message: fieldValue(form, 'message')
    };

    var mailtoUrl = buildMailto(payload, getEmail());
    lastMailto = mailtoUrl;
    setFormStatus(form, 'Votre messagerie s’ouvre avec la demande pré-remplie. Il ne reste plus qu’à envoyer l’e-mail.', 'ok');

    var retry = $('.form-retry', form);
    var retryLink = $('[data-fallback-mailto]', form);
    if (retryLink) {
      retryLink.setAttribute('href', mailtoUrl);
    }
    if (retry) {
      retry.hidden = false;
    }

    if (mailtoTimer) {
      window.clearTimeout(mailtoTimer);
    }
    mailtoTimer = window.setTimeout(function () {
      if (mailtoUrl) {
        window.location.href = mailtoUrl;
      }
    }, 40);
  }

  function handleFormInput(event) {
    var field = event.target;
    if (field && field.form && field.form.id === 'quote-form' && typeof field.setCustomValidity === 'function') {
      field.setCustomValidity('');
    }
  }

  function initQuoteForm() {
    document.addEventListener('submit', handleQuoteSubmit);
    document.addEventListener('input', handleFormInput);
    document.addEventListener('change', handleFormInput);

    document.addEventListener('click', function (event) {
      if (!event.target || !event.target.closest) {
        return;
      }

      // Lien de secours : rouvrir le dernier e-mail préparé sans recharger la page.
      var fallbackLink = event.target.closest('[data-fallback-mailto]');
      if (fallbackLink) {
        event.preventDefault();
        if (lastMailto) {
          window.location.href = lastMailto;
        }
        return;
      }

      // Les liens « Parler de ma cuisine », etc. présélectionnent le type de projet.
      var trigger = event.target.closest('[data-project]');
      if (!trigger) {
        return;
      }
      var select = $('#type-projet');
      var value = trigger.getAttribute('data-project');
      if (!select || !value) {
        return;
      }
      var exists = Array.prototype.some.call(select.options, function (option) {
        return option.value === value;
      });
      if (exists) {
        select.value = value;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Démarrage
     ------------------------------------------------------------------------ */
  function init() {
    initNav();
    initScrollEffects();
    initQuoteForm();
    loadData();
  }

  // Petit point d'entrée public, utile pour tester le mailto sans envoyer d'e-mail.
  window.AtelierValiha = Object.freeze({
    buildMailto: buildMailto,
    getData: function () { return state.data; }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
