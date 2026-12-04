/* ── Sdílený JS: navbar, countdown, show-calendar, lightbox ── */

// Navbar: scroll efekt + hamburger
(function () {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileClose = document.querySelector('.mobile-menu-close');

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function openMenu() {
    hamburger && hamburger.classList.add('open');
    hamburger && hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu && mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    hamburger && hamburger.classList.remove('open');
    hamburger && hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu && mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger && hamburger.addEventListener('click', openMenu);
  mobileClose && mobileClose.addEventListener('click', closeMenu);
  mobileMenu && mobileMenu.addEventListener('click', (e) => {
    // Klik mimo položky i klik na odkaz (kotva v rámci stránky) menu zavře
    if (e.target === mobileMenu || e.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  // Aktivní nav odkaz
  const path = location.pathname.replace(/\/$/, '');
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach((a) => {
    const href = new URL(a.getAttribute('href'), location.href).pathname.replace(/\/$/, '');
    if (href === path) {
      a.classList.add('active');
    }
  });
})();

// Footer year
(function () {
  const footerYear = document.querySelector('.footer-copyright');
  if (footerYear) {
    const currentYear = new Date().getFullYear();
    footerYear.textContent = `© ${currentYear} Příběh utajené královny`;
  }
})();

// Countdown
(function () {
  const PREMIERE = new Date('2026-09-10T19:00:00+02:00');
  const LABEL = 'Premiéra proběhla 10. 9. 2026 v 19:00 · Divadlo na Orlí, Brno';
  const containers = document.querySelectorAll('[data-countdown]');
  if (!containers.length) return;

  function pad(n) { return String(n).padStart(2, '0'); }

  function tick() {
    const now = new Date();
    const diff = PREMIERE - now;

    containers.forEach((el) => {
      if (diff <= 0) {
        el.innerHTML = `<div class="countdown-badge">🎭 ${LABEL}</div>`;
        return;
      }
      const days  = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins  = Math.floor((diff % 3600000)  / 60000);
      const secs  = Math.floor((diff % 60000)    / 1000);
      el.innerHTML = `
        <div class="countdown">
          <div class="countdown-block"><span class="countdown-num" id="cd-days">${days}</span><span class="countdown-label">DNY</span></div>
          <div class="countdown-block"><span class="countdown-num">${pad(hours)}</span><span class="countdown-label">HOD</span></div>
          <div class="countdown-block"><span class="countdown-num">${pad(mins)}</span><span class="countdown-label">MIN</span></div>
          <div class="countdown-block"><span class="countdown-num">${pad(secs)}</span><span class="countdown-label">SEK</span></div>
        </div>`;
    });
  }
  tick();
  setInterval(tick, 1000);
})();

// Lightbox
(function () {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;
  const img    = lightbox.querySelector('.lightbox-img');
  const close  = lightbox.querySelector('.lightbox-close');
  const prev   = lightbox.querySelector('.lightbox-prev');
  const next   = lightbox.querySelector('.lightbox-next');

  // Popisek – vytvoří se jen jednou, není potřeba ho mít v HTML
  let caption = lightbox.querySelector('.lightbox-caption');
  if (!caption) {
    caption = document.createElement('div');
    caption.className = 'lightbox-caption';
    lightbox.appendChild(caption);
  }

  let images = [];
  let captions = [];
  let current = 0;

  function open(srcs, idx, caps) {
    images = srcs;
    captions = Array.isArray(caps) ? caps : [];
    // Šipky jen když je co listovat
    const nav = images.length > 1 ? '' : 'none';
    if (prev) prev.style.display = nav;
    if (next) next.style.display = nav;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    show(idx);
  }
  function closeLB() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  function show(idx) {
    current = (idx + images.length) % images.length;
    img.src = images[current];
    const text = captions[current] || '';
    img.alt = text;
    caption.textContent = text;
  }

  close  && close.addEventListener('click', closeLB);
  prev   && prev.addEventListener('click', () => show(current - 1));
  next   && next.addEventListener('click', () => show(current + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLB(); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // Init: attach to all [data-gallery] groups
  document.querySelectorAll('[data-gallery]').forEach((group) => {
    const items = [...group.querySelectorAll('[data-lb-src]')];
    const srcs = items.map((el) => el.dataset.lbSrc);
    // [data-no-caption] – galerie bez popisků (alt zůstává kvůli přístupnosti)
    const noCaption = group.hasAttribute('data-no-caption');
    const caps = items.map((el) => {
      if (noCaption) return '';
      const inner = el.querySelector('img');
      return el.dataset.lbCaption || (inner ? inner.alt : '') || '';
    });
    items.forEach((el, i) => {
      el.addEventListener('click', () => open(srcs, i, caps));
      if (el.tagName === 'DIV' || el.tagName === 'FIGURE') {
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(srcs, i, caps); }
        });
      }
    });
  });

  window.openLightbox = open;
})();

// Modal „O tomto webu“ – spouští ho odkaz „nezávislou podporou“ v patičce
/* Obsah je tady, a ne v HTML, aby existoval jen jednou pro celý web –
   stejný princip jako createPhotoModal() v js/cast.js. */
(function () {
  const triggers = document.querySelectorAll('.about-trigger');
  if (!triggers.length) return;

  let modal = null;
  let lastFocused = null;

  function build() {
    modal = document.createElement('div');
    modal.className = 'about-modal';
    modal.innerHTML = `
      <div class="about-modal-inner" role="dialog" aria-modal="true" aria-labelledby="about-modal-title">
        <button type="button" class="about-modal-close" aria-label="Zavřít">✕</button>
        <div class="about-modal-body">
          <p class="eyebrow">O tomto webu</p>
          <h2 class="about-modal-title" id="about-modal-title">Nezávislá podpora muzikálu</h2>
          <div class="rule rule--left" aria-hidden="true"></div>
          <p>Tento projekt slouží jako nezávislá podpora muzikálu Příběh utajené královny. Nejedná se o oficiální prezentaci inscenace. Autor webu není provozovatelem ani zástupcem Divadla na Orlí či JAMU. Veškeré oficiální informace naleznete na webu <a href="https://divadlonaorli.jamu.cz/pribeh-utajene-kralovny/" target="_blank" rel="noopener">divadlonaorli.jamu.cz</a>.</p>

          <h3 class="about-modal-sub">Ochrana osobních údajů</h3>
          <p>Web je navržen s maximálním ohledem na vaše soukromí. Nevyužíváme cookies, analytické nástroje ani neukládáme žádná uživatelská data. Nepožadujeme proto žádné odsouhlasení formou vyskakovacích oken.</p>
          <p>S vašimi údaji (IP adresou) přicházejí do styku pouze poskytovatelé následujících technických řešení:</p>
          <ul class="about-modal-list">
            <li><strong>Cloudflare</strong>: Poskytuje zabezpečení a doručování obsahu webu.</li>
            <li><strong>YouTube</strong>: Data zpracovává až po manuálním spuštění vloženého videa.</li>
            <li><strong>Spotify</strong>: Data zpracovává až po kliknutí na přehrávač podcastu. Do té doby se na Spotify nic neodesílá.</li>
            <li><strong>Mapy.cz</strong>: Data zpracovává až po aktivním otevření mapy.</li>
          </ul>

          <h3 class="about-modal-sub">Kontakt</h3>
          <p><a href="mailto:jsilbersky@gmail.com">jsilbersky@gmail.com</a></p>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('.about-modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  }

  function openModal() {
    if (!modal) build();
    lastFocused = document.activeElement;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.about-modal-close').focus();
    document.addEventListener('keydown', onKeydown);
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKeydown);
    if (lastFocused) lastFocused.focus();
  }

  // Escape zavírá; Tab cykluje uvnitř okna, aby fokus neutekl na stránku pod ním
  function onKeydown(e) {
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    const focusable = modal.querySelectorAll('button, a[href]');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  triggers.forEach((t) => t.addEventListener('click', openModal));
})();

// Přehrávač videa – karty s [data-video] (reportáže uložené přímo na webu)
/* href karty míří na .mp4, takže bez JS se video otevře v prohlížeči samo.
   Okno se skládá až po kliknutí, aby se video nestahovalo zbytečně. */
(function () {
  const triggers = document.querySelectorAll('[data-video]');
  if (!triggers.length) return;

  let modal = null;
  let video = null;
  let caption = null;
  let lastFocused = null;

  function build() {
    modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Přehrávač videa');
    modal.innerHTML = `
      <button type="button" class="video-modal-close" aria-label="Zavřít">✕</button>
      <figure class="video-modal-inner">
        <video controls playsinline preload="metadata"></video>
        <figcaption class="video-modal-caption"></figcaption>
      </figure>`;
    document.body.appendChild(modal);
    video = modal.querySelector('video');
    caption = modal.querySelector('.video-modal-caption');
    modal.querySelector('.video-modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  }

  function openModal(e) {
    e.preventDefault();
    if (!modal) build();
    const card = e.currentTarget;
    const src = card.getAttribute('href');
    if (video.getAttribute('src') !== src) video.setAttribute('src', src);
    caption.textContent = card.dataset.videoCaption || '';
    lastFocused = document.activeElement;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    video.focus();
    // Kliknutí je gesto uživatele, takže prohlížeč přehrání se zvukem povolí
    video.play().catch(() => {});
    document.addEventListener('keydown', onKeydown);
  }

  function closeModal() {
    video.pause();
    modal.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKeydown);
    if (lastFocused) lastFocused.focus();
  }

  // Escape zavírá; Tab přepíná jen mezi videem a křížkem
  function onKeydown(e) {
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key !== 'Tab') return;
    const close = modal.querySelector('.video-modal-close');
    if (e.shiftKey && document.activeElement === close) { e.preventDefault(); video.focus(); }
    else if (!e.shiftKey && document.activeElement === video) { e.preventDefault(); close.focus(); }
  }

  triggers.forEach((t) => t.addEventListener('click', openModal));
})();

// IntersectionObserver pro .fade-up a cast/act/timeline
window.observeFadeUp = function observeFadeUp() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.fade-up, .act, .cast-card-wrapper, .timeline-item').forEach((el) => {
    io.observe(el);
  });
}
document.addEventListener('DOMContentLoaded', window.observeFadeUp);

// Lazy YouTube embed (nahradí placeholder kliknutím)
/* Náhledový obrázek je lokální (images/), embed je youtube-nocookie a vzniká
   až po kliknutí – na Google tedy nic neodchází, dokud si video nepustíš. */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.video-placeholder').forEach((placeholder) => {
    const wrapper = placeholder.closest('.video-wrapper');
    const src = placeholder.dataset.ytSrc;
    if (!src) return;
    placeholder.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = src + '?autoplay=1';
      iframe.title = 'Trailer k muzikálu Příběh utajené královny';
      // Jen to, co přehrávání opravdu potřebuje – bez clipboard-write,
      // accelerometer a gyroscope, které měl embed dřív zbytečně povolené.
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      iframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;';
      wrapper.appendChild(iframe);
      placeholder.style.display = 'none';
    });
  });
});

// Lazy Spotify přehrávač – nic ze Spotify se nenačte, dokud někdo neklikne na dlaždici.
// Název nejnovějšího dílu i seznam starších dílů se bere z data/podcast.json (vlastní
// soubor webu, který jednou denně obnovuje GitHub Action), takže před kliknutím žádný požadavek na Spotify neodchází.
document.addEventListener('DOMContentLoaded', () => {
  const facade = document.getElementById('spotifyFacade');
  if (!facade) return;
  const titleEl = facade.querySelector('.spotify-facade-title');
  fetch('data/podcast.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
    const eps = (d && d.episodes) || [];
    if (eps[0] && eps[0].title && titleEl) titleEl.textContent = eps[0].title;
    // Starší díly (vše kromě nejnovějšího) jako odkazy na Spotify
    const list = document.getElementById('podcastEpisodes');
    const archive = document.getElementById('podcastArchive');
    if (!list || !archive || eps.length < 2) return;
    const fmt = (iso) => {
      const [y, m, day] = (iso || '').split('-').map(Number);
      return y ? `${day}. ${m}. ${y}` : '';
    };
    eps.slice(1).forEach((ep) => {
      if (!ep.episode || !/^[A-Za-z0-9]+$/.test(ep.episode)) return;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `https://open.spotify.com/episode/${ep.episode}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.className = 'podcast-episode';
      const date = document.createElement('span');
      date.className = 'podcast-episode-date';
      date.textContent = fmt(ep.date);
      const title = document.createElement('span');
      title.className = 'podcast-episode-title';
      title.textContent = ep.title || 'Díl podcastu';
      const arrow = document.createElement('span');
      arrow.className = 'podcast-episode-go';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      a.append(date, title, arrow);
      a.setAttribute('aria-label', `${title.textContent} – poslechnout na Spotify (nové okno)`);
      li.appendChild(a);
      list.appendChild(li);
    });
    archive.hidden = !list.children.length;
  }).catch(() => {});

  const showId = facade.dataset.src.match(/embed\/show\/([A-Za-z0-9]+)/)[1];
  const height = facade.dataset.height || '152';

  const plainIframe = () => {
    const iframe = document.createElement('iframe');
    iframe.src = facade.dataset.src;
    iframe.title = 'Podcast Cesta k muzikálu na Spotify';
    iframe.width = '100%';
    iframe.height = height;
    iframe.style.cssText = 'display:block;border:0;border-radius:12px;';
    iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    return iframe;
  };

  facade.addEventListener('click', () => {
    const holder = document.createElement('div');
    facade.replaceWith(holder);
    // Spotify iFrame API umí přehrávání spustit rovnou po kliknutí na dlaždici.
    // Když se nenačte, použije se obyčejný iframe a hraje se druhým kliknutím.
    const fallback = () => { holder.replaceWith(plainIframe()); };
    window.onSpotifyIframeApiReady = (api) => {
      api.createController(holder, { uri: 'spotify:show:' + showId, width: '100%', height: Number(height) }, (ctrl) => {
        ctrl.addListener('ready', () => ctrl.play());
      });
    };
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = fallback;
    document.head.appendChild(s);
  });
});

// Lazy mapa (stejný princip jako u videa – iframe až po kliknutí)
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.map-placeholder').forEach((placeholder) => {
    const src = placeholder.dataset.mapSrc;
    if (!src) return;
    placeholder.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.className = 'map-iframe';
      iframe.src = src;
      iframe.title = 'Mapa památníku Karoliny Meineke v Blansku';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer';
      iframe.allowFullscreen = true;
      // Náhled i uvedení zdroje dlaždic nahradíme celé – interaktivní mapa má
      // vlastní atribuci.
      const embed = placeholder.closest('.map-embed');
      if (embed) {
        embed.textContent = '';
        embed.appendChild(iframe);
      } else {
        placeholder.replaceWith(iframe);
      }
    });
  });
});
