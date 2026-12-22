/* Builds the main site from content.json (edited from /admin). */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // "*word*" -> highlighted, "|" -> line break
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\|/g, '<br>');
  const src = p => esc(p || '');
  const telHref = ph => { const d = String(ph || '').replace(/\D/g, ''); return 'tel:+964' + d.replace(/^0/, '').replace(/^964/, ''); };
  const fmtPhone = ph => { const d = String(ph || '').replace(/\D/g, ''); return d.length === 11 ? d.slice(0, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7) : ph; };
  const ICON = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    threads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 8.5c-.8-2.4-2.7-3.5-5.2-3.5C8 5 6 7.8 6 12s2 7 5.8 7c3 0 5.2-1.7 5.2-4.3 0-3.6-4.8-3.9-6.2-2.6-1.3 1.2-.6 3.6 1.7 3.6 2.6 0 3.5-2.5 3.1-6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };
  const $ = s => document.querySelector(s);
  const set = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };
  const head = (o) => `<div class="head reveal"><div><span class="num">${esc(o.label)}</span><h2>${rich(o.title)}</h2></div><p>${esc(o.desc)}</p></div>`;
  const show = (sel, on, link) => {
    const el = $(sel); if (el) el.style.display = on === false ? 'none' : '';
    if (link) { const a = document.querySelector('#links a[href="' + link + '"]'); if (a) a.style.display = on === false ? 'none' : ''; }
  };

  window.renderSite = function (C) {
    const S = C.site, B = S.brand, K = S.contact, tel = telHref(K.phone), igUrl = 'https://www.instagram.com/' + esc(K.instagram) + '/';
    document.title = S.meta.title;
    const md = document.querySelector('meta[name=description]'); if (md) md.content = S.meta.description;
    const brand = `<span class="ta">${esc(B.logo)}</span><span><b>${esc(B.name)}</b><small>${esc(B.tagline)}</small></span>`;
    set('.nav .brand', brand);
    const ml = document.querySelector('#links a[href="menu/"]'); if (ml) ml.textContent = S.menuLink || 'منيو الكافيه';
    const nb = $('.nav .btn'); if (nb) { nb.href = tel; nb.innerHTML = ICON.phone + esc(S.hero.bookButton); }
    set('.ig-name', esc(B.latin).toUpperCase()); set('.ig-sub', esc(B.tagline)); set('.ig-ta', esc(B.logo));

    // hero
    const H = S.hero;
    const hv = $('.hero-img video'), hi = $('.hero-img img');
    if (H.video && hv) { if (H.image) hv.poster = src(H.image); if (!hv.getAttribute('src') || !hv.src.endsWith(H.video)) hv.src = src(H.video); hv.muted = true; hv.defaultMuted = true; hv.setAttribute('muted', ''); hv.playsInline = true;
      const kick = () => { const p = hv.play(); if (p) p.catch(() => {}); };
      kick(); ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(ev => addEventListener(ev, function once() { if (hv.paused) kick(); removeEventListener(ev, once); }, { passive: true }));
      document.addEventListener('visibilitychange', () => { if (!document.hidden && hv.paused) kick(); }); }
    else if (hv) { const im = document.createElement('img'); im.src = src(H.image); im.alt = B.name; hv.replaceWith(im); }
    else if (hi) { hi.src = H.image; hi.alt = B.name; }
    set('.hero-copy', `
      <span class="eyebrow fade d1">${esc(H.eyebrow)}</span>
      <h1><span class="line"><span>${esc(H.line1)}</span></span><span class="line"><span class="glow">${esc(H.line2)}</span></span></h1>
      <div class="tag fade d1">${esc(H.tag)}</div>
      <p class="lead fade d2">${esc(H.lead)}</p>
      <div class="ctas fade d3"><a class="btn btn-rose" href="${tel}">${ICON.phone}${esc(H.ctaPrimary)}</a><a class="btn btn-ghost" href="#prices">${esc(H.ctaSecondary)}</a></div>
      <div class="meta fade d4">${(H.stats || []).map(s => {
        const num = /^[\d.]+$/.test(s.value);
        return `<div><b ${num ? `data-count="${esc(s.value)}" data-suffix="${esc(s.suffix)}"` : ''}>${num ? '0' : esc(s.value) + esc(s.suffix)}</b><span>${esc(s.label)}</span></div>`;
      }).join('')}</div>`);

    // marquee
    const mq = (S.marquee || []).map((w, i) => `<span${i % 2 ? '' : ' class="f"'}>${esc(w)}</span><em>✦</em>`).join('');
    set('.marquee .track', mq + mq);

    // about
    const A = S.about; show('#about', A.show, '#about');
    set('#about .wrap', `<div class="frame reveal"><img src="${src(A.image)}" alt="${esc(B.name)}"></div>
      <div class="reveal"><span class="num">${esc(A.label)}</span><h3>${rich(A.title)}</h3>
      ${(A.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join('')}
      <div class="pills">${(A.pills || []).map(p => `<span class="pill"><b>✦</b> ${esc(p)}</span>`).join('')}</div>
      <div class="sign">${esc(A.sign)}</div></div>`);

    // services
    const SV = S.services; show('#services', SV.show, '#services');
    set('#services .wrap', head(SV) + `<div class="svc">${(SV.cards || []).map(c => c.image
      ? `<article class="svc-card reveal">${(c.images && c.images.length > 1) ? c.images.map((im, k) => `<img class="rot" src="${src(im)}" alt="${esc(c.title)}" loading="lazy" style="animation-duration:${c.images.length * 4}s;animation-delay:${k * 4}s">`).join('') : `<img src="${src(c.image)}" alt="${esc(c.title)}" loading="lazy">`}<div class="in"><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>${c.badge ? `<span class="from">${esc(c.badge)}</span>` : ''}</div></article>`
      : `<article class="svc-card text reveal"><div class="in"><div class="ico">${esc(c.icon || '✦')}</div><div><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>${c.badge ? `<span class="from">${esc(c.badge)}</span>` : ''}</div></div></article>`).join('')}</div>`);

    // prices
    const P = S.prices; show('#prices', P.show, '#prices');
    const row = r => `<div class="row"><span class="n">${esc(r.name)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</span><i class="dots"></i><span class="p">${esc(r.price)}${r.unit ? `<small>${esc(r.unit)}</small>` : ''}</span></div>`;
    set('#prices .wrap', head(P) +
      `<div class="tabs reveal" role="tablist">${(P.tabs || []).map((t, i) => `<button class="tab${i ? '' : ' on'}" data-t="pt${i}">${esc(t.name)}</button>`).join('')}</div>` +
      (P.tabs || []).map((t, i) => { const h = Math.ceil(t.rows.length / 2); return `<div class="panel${i ? '' : ' on'}" id="pt${i}"><div>${t.rows.slice(0, h).map(row).join('')}</div><div>${t.rows.slice(h).map(row).join('')}</div></div>`; }).join('') +
      (P.note ? `<p class="note reveal">${esc(P.note)}</p>` : ''));

    // offers
    const O = S.offers; show('#offers', O.show, '#offers');
    set('#offers .wrap', head(O) + `<div class="cards">${(O.cards || []).map(c => `<div class="offer reveal">
      ${c.badge ? `<span class="badge">${esc(c.badge)}</span>` : ''}<h3>${esc(c.title)}</h3>${c.time ? `<div class="time">${esc(c.time)}</div>` : ''}
      ${c.bigValue ? `<div class="big">${esc(c.bigValue)} <small>${esc(c.bigText)}</small></div>` : ''}
      <ul>${(c.rows || []).map(r => `<li>${esc(r.name)}<b>${esc(r.price)}</b></li>`).join('')}</ul></div>`).join('')}</div>`);

    // gallery
    const G = S.gallery; show('#gallery', G.show, '#gallery');
    set('#gallery .wrap', head(G) + `<div class="g">${(G.images || []).map((g, i) => `<figure class="gi g${i % 6 + 1} reveal"><img src="${src(g.src)}" alt="${esc(g.caption)}" loading="lazy"><span>${esc(g.caption)}</span></figure>`).join('')}</div>
      <div style="text-align:center;margin-top:44px" class="reveal"><a class="btn btn-ghost" href="${igUrl}" target="_blank" rel="noopener">${ICON.ig}${esc(G.button)}</a></div>`);

    // booking + visit
    const BK = S.booking; show('#visit', BK.show, '#visit');
    const map = 'https://www.google.com/maps?q=' + encodeURIComponent(K.mapQuery || K.address) + '&output=embed';
    set('#visit .wrap', head(BK) + `<div class="grid"><div class="steps">${(BK.steps || []).map(s => `<div class="step reveal"><div><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div></div>`).join('')}</div>
      <div class="visit reveal"><iframe title="الموقع على الخريطة" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(map)}"></iframe>
      <div class="info"><div>${ICON.pin}<span><b>العنوان</b>${esc(K.address)}${K.mapLink ? `<br><a href="${esc(K.mapLink)}" target="_blank" rel="noopener" style="color:var(--gold)">افتحي الموقع بخرائط كوكل ←</a>` : ''}</span></div><div>${ICON.clock}<span><b>أوقات الدوام</b>${esc(K.hours)}</span></div>
      <div>${ICON.phone}<span><b>للحجز والاستفسار</b><a href="${tel}" dir="ltr">${esc(fmtPhone(K.phone))}</a></span></div></div></div></div>`);

    // cta
    const CT = S.cta; show('section.cta', CT.show);
    set('section.cta .wrap', `<h2 class="reveal">${rich(CT.title)}</h2><p class="reveal">${esc(CT.sub)}</p>
      <a class="phone-big reveal" href="${tel}">${esc(fmtPhone(K.phone))}</a>
      <div class="ctas reveal"><a class="btn btn-rose" href="${tel}">${esc(CT.button)}</a>
      ${K.whatsapp ? `<a class="btn btn-ghost" href="https://wa.me/964${esc(String(K.whatsapp).replace(/\D/g, '').replace(/^0/, '').replace(/^964/, ''))}" target="_blank" rel="noopener">واتساب</a>` : ''}
      <a class="btn btn-ghost" href="${igUrl}" target="_blank" rel="noopener">${esc(CT.button2)}</a></div>`);

    // footer
    set('footer .wrap', `<div class="brand"><span class="ta">${esc(B.logo)}</span><span><b>${esc(B.name)}</b><small>${esc(B.footerNote)}</small></span></div>
      <div>© <span id="yr"></span> ${esc(B.latin)}. جميع الحقوق محفوظة.</div>
      <div class="soc"><a href="${igUrl}" target="_blank" rel="noopener" aria-label="انستغرام">${ICON.ig}</a>
      ${K.threads ? `<a href="https://www.threads.net/@${esc(K.threads)}" target="_blank" rel="noopener" aria-label="ثريدز">${ICON.threads}</a>` : ''}
      ${K.whatsapp ? `<a href="https://wa.me/964${esc(String(K.whatsapp).replace(/\D/g, '').replace(/^0/, '').replace(/^964/, ''))}" target="_blank" rel="noopener" aria-label="واتساب">${ICON.wa}</a>` : ''}
      <a href="${tel}" aria-label="اتصال">${ICON.phone}</a></div>`);
    const fab = $('.fab'); if (fab) fab.href = tel;
  };

  window.loadContent = function(base){
    if (/[?&]preview=1/.test(location.search)) { try { const d = localStorage.getItem('tba-preview'); if (d) { previewBadge(); return Promise.resolve(JSON.parse(d)); } } catch (e) {} }
    return fetch((base || '') + 'content.json?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  };
  function previewBadge(){ const b=document.createElement('div'); b.textContent='وضع المعاينة — هذي التعديلات بعدها مو منشورة'; b.style.cssText='position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:99999;background:#d9b77c;color:#1a1014;font:600 13px Tajawal,sans-serif;padding:8px 16px;border-radius:30px;box-shadow:0 8px 30px rgba(0,0,0,.5);pointer-events:none'; (document.body?Promise.resolve():new Promise(r=>addEventListener('DOMContentLoaded',r))).then(()=>document.body.append(b)); }
  window.previewBadge = previewBadge;
})();
