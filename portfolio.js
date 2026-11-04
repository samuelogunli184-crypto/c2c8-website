const ICONS = { whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.4 11.4 0 0 0 12.4 0C6.1 0 1 5.1 1 11.4c0 2 .5 4 1.5 5.7L.9 23l6.1-1.6a11.4 11.4 0 0 0 5.4 1.4h.1c6.3 0 11.4-5.1 11.4-11.4 0-3.1-1.2-5.9-3.4-7.9ZM12.5 20.8h-.1c-1.7 0-3.4-.5-4.8-1.3l-.3-.2-3.6.9 1-3.5-.2-.3a9.4 9.4 0 1 1 8 4.4Zm5.2-7c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.7.9-.8 1.1-.2.2-.3.2-.6.1-1.6-.8-2.7-1.4-3.8-3.2-.3-.5.3-.5.8-1.6.1-.2.1-.4 0-.6l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.1 3.1 1.2 3.3c.2.2 2.2 3.4 5.4 4.8 2 .9 2.8 1 3.8.8.6-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.1-1.3-.2-.2-.4-.3-.6-.4Z"/></svg>', instagram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1"/></svg>', tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 3v10.5a3.5 3.5 0 1 1-3.5-3.5c.5 0 1 .1 1.5.3V7.1c-.5-.1-1-.1-1.5-.1A6.5 6.5 0 1 0 17 13.5V8.2c1.6 1.2 3.5 1.9 5.5 1.9V7.2C19.3 7.1 17 5.7 16.1 3H14Z"/></svg>', x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.2 2h3.7l-8 9.1L23.3 22h-7.4l-5.8-7.6L3.4 22H-.3l8.6-9.8L0 2h7.6l5.2 6.9L18.2 2Zm-1.3 17.3H19L6.3 4.6H4L16.9 19.3Z"/></svg>', linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 3.5A2.5 2.5 0 1 1 .2 3.5a2.5 2.5 0 0 1 5 0ZM.6 8h4.2v13H.6V8Zm6.8 0h4v1.8h.1c.6-1.1 2-2.2 4.1-2.2 4.4 0 5.2 2.9 5.2 6.7V21h-4.2v-5.9c0-1.4 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H7.4V8Z"/></svg>', youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>', pinterest: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5A10.5 10.5 0 0 0 8.2 21c-.1-1.7 0-3.7.4-5.3l1-4.2s-.3-.7-.3-1.7c0-1.6.9-2.8 2.1-2.8 1 0 1.5.7 1.5 1.6 0 1-.6 2.4-.9 3.7-.3 1.1.5 2 1.6 2 1.9 0 3.4-2 3.4-4.8 0-2.5-1.8-4.3-4.4-4.3-3 0-4.8 2.2-4.8 4.6 0 .9.3 1.9.8 2.4.1.1.1.2.1.4l-.3 1.1c-.1.4-.4.5-.8.3-1.5-.7-2.4-2.7-2.4-4.3 0-3.5 2.6-6.8 7.6-6.8 4 0 7.1 2.9 7.1 6.7 0 4-2.5 7.2-6 7.2-1.2 0-2.3-.6-2.7-1.3l-.7 2.7c-.2 1-.8 2.2-1.2 3A10.5 10.5 0 1 0 12 1.5Z"/></svg>' };
document.querySelectorAll('.portfolio-page [data-social]').forEach((a) => { const n = a.dataset.social; if (window.SOCIALS?.[n]) a.href = window.SOCIALS[n]; if (ICONS[n]) a.innerHTML = ICONS[n] });
document.querySelectorAll('.portfolio-page .portfolio-contact__socials .soc').forEach((a) => { const n = a.getAttribute('aria-label')?.toLowerCase(); if (ICONS[n]) a.innerHTML = ICONS[n] });
document.querySelectorAll('.portfolio-page #year').forEach((e) => e.textContent = new Date().getFullYear());
const bootstrapIcons = { whatsapp: 'bi-whatsapp', instagram: 'bi-instagram', tiktok: 'bi-tiktok', x: 'bi-twitter-x', linkedin: 'bi-linkedin', youtube: 'bi-youtube', pinterest: 'bi-pinterest' };
document.querySelectorAll('.portfolio-page [data-social],.portfolio-page .portfolio-contact__socials .soc,.portfolio-page .portfolio-hero__socials .soc,.portfolio-page .foot__social .soc').forEach((a) => { const n = (a.dataset.social || a.getAttribute('aria-label') || '').toLowerCase(); if (bootstrapIcons[n]) a.innerHTML = `<i class="bi ${bootstrapIcons[n]}" aria-hidden="true"></i>` });
setTimeout(() => { if (!document.fonts?.check('1em "bootstrap-icons"')) document.querySelectorAll('.portfolio-page [data-social],.portfolio-page .portfolio-contact__socials .soc,.portfolio-page .portfolio-hero__socials .soc,.portfolio-page .foot__social .soc').forEach((a) => { const n = (a.dataset.social || a.getAttribute('aria-label') || '').toLowerCase(); if (ICONS[n]) a.innerHTML = ICONS[n] }) }, 300);
const founder = document.querySelector('.portfolio-hero__founder'), note = document.querySelector('.portfolio-hero__asset-note'); founder?.addEventListener('error', () => { if (!founder.src.endsWith('creator.jpg')) { founder.src = 'assets/creator.jpg'; note?.removeAttribute('hidden') } }); const qrImage = document.querySelector('.portfolio-contact__qr img'); if (qrImage) { fetch(qrImage.dataset.qrSrc, { method: 'HEAD' }).then((response) => { if (response.ok) qrImage.src = qrImage.dataset.qrSrc; else qrImage.closest('.portfolio-contact__qr')?.setAttribute('hidden', '') }).catch(() => qrImage.closest('.portfolio-contact__qr')?.setAttribute('hidden', '')) }
const copy = [['Who I am', "My name is Aloaye God's Chosen Kelobo. I am a visionary Creative driven by a strong passion for visual storytelling."], ['Beyond titles', "I'm not just a brand designer but an identity architect. I'm a Multi-disciplinary creative - designer, strategist, storyteller, builder. But titles don't define me, calling does."], ['My vision', "My vision isn't just to make brands look good. It's to make people remember who they are."], ['Brands with identity', 'Most people build brands to be seen; I build brands so people can see themselves.'], ['How I work', 'Every project I deliver is carefully designed and created to meet client goals while maintaining strong visual appeal and professionalism.'], ['Always growing', 'As a growing creative, I continuously improve my skills, create new ideas, new strategies and refine my creative process to deliver better results.'], ['What I believe', "I believe edits, designs and graphics are not just about popularity and beauty - it's about clarity, impact and quality."]];
const story = document.querySelector('.portfolio-story'), esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); if (story) { story.querySelectorAll('.portfolio-chapter').forEach((e) => e.remove()); story.insertAdjacentHTML('beforeend', `<div class="portfolio-network"><svg class="portfolio-network__wires" aria-hidden="true"><g class="portfolio-network__base"></g><path class="portfolio-network__lit"></path><circle class="portfolio-network__pulse" r="5"></circle></svg><div class="portfolio-network__boxes">${copy.map(([l, t], i) => `<article class="portfolio-box" data-box="${i}"><span class="portfolio-box__node"></span><p class="portfolio-box__label">${esc(l)}</p><p>${esc(t).replace('identity architect', '<mark>identity architect</mark>').replace('so people can see themselves', '<mark>so people can see themselves</mark>').replace('clarity, impact and quality', '<mark>clarity, impact and quality</mark>')}</p></article>`).join('')}</div></div>`) }
const network = document.querySelector('.portfolio-network'), boxes = [...document.querySelectorAll('.portfolio-box')], base = document.querySelector('.portfolio-network__base'), lit = document.querySelector('.portfolio-network__lit'), pulse = document.querySelector('.portfolio-network__pulse'); let total = 0, points = []; function layout() { if (!network) return; const n = network.getBoundingClientRect(); points = boxes.map((b) => { const r = b.getBoundingClientRect(); return { x: (+b.dataset.box % 2 ? r.left : r.right) - n.left, y: r.top - n.top + r.height / 2 } }); base.innerHTML = ''; let d = ''; for (let i = 0; i < points.length - 1; i++) { const a = points[i], b = points[i + 1], bend = Math.max(60, Math.abs(b.y - a.y) * .45), seg = `M ${a.x} ${a.y} C ${a.x + (i % 2 ? -bend : bend)} ${a.y}, ${b.x - (i % 2 ? -bend : bend)} ${b.y}, ${b.x} ${b.y}`; d += seg; const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', seg); base.appendChild(p) } lit.setAttribute('d', d); total = lit.getTotalLength(); lit.style.strokeDasharray = total; lit.style.strokeDashoffset = total } layout(); window.addEventListener('resize', layout, { passive: true }); document.fonts?.ready.then(layout); if (network) new ResizeObserver(layout).observe(network);
let visible = false, progress = 0, target = 0, raf = 0; function frame() { if (!visible) { raf = 0; return } progress += (target - progress) * .12; boxes.forEach((b, i) => b.classList.toggle('is-lit', i <= progress * boxes.length)); if (total) { const p = progress * total, pt = lit.getPointAtLength(p); lit.style.strokeDashoffset = total - p; pulse.setAttribute('cx', pt.x); pulse.setAttribute('cy', pt.y) } raf = requestAnimationFrame(frame) } if (network) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame) }, { threshold: .05 }).observe(network); window.addEventListener('scroll', () => { if (!network) return; const r = network.getBoundingClientRect(); target = Math.max(0, Math.min(1, (innerHeight * .56 - r.top) / r.height)); if (visible && !raf) raf = requestAnimationFrame(frame) }, { passive: true }); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { boxes.forEach((b) => b.classList.add('is-lit')); lit?.style.setProperty('stroke-dashoffset', '0') }
boxes.forEach((box) => { if (!box.querySelector('.portfolio-box__entry')) box.insertAdjacentHTML('beforeend', '<span class="portfolio-box__entry"></span><span class="portfolio-box__exit"></span>') });
const networkMode = matchMedia('(max-width:700px)'); let routeTotal = 0, routePath = '';
function routeLayout() { if (!network || !lit) return; const nr = network.getBoundingClientRect(), mobile = networkMode.matches, anchor = (i, type) => { const r = boxes[i].getBoundingClientRect(), x = r.left - nr.left, y = r.top - nr.top; if (type === 'left') return { x, y: y + r.height * .48 }; if (type === 'right') return { x: x + r.width, y: y + r.height * .48 }; if (type === 'top') return { x: x + r.width * (mobile ? .5 : (i % 2 ? .68 : .34)), y }; return { x: x + r.width * .5, y: y + r.height } }; const pairs = []; if (mobile) { for (let i = 0; i < 6; i++)pairs.push([anchor(i, 'bottom'), anchor(i + 1, 'top')]) } else pairs.push([anchor(0, 'right'), anchor(1, 'top')], [anchor(1, 'left'), anchor(2, 'top')], [anchor(2, 'right'), anchor(3, 'top')], [anchor(3, 'bottom'), anchor(4, 'right')], [anchor(4, 'right'), anchor(5, 'top')], [anchor(5, 'left'), anchor(6, 'top')]); base.innerHTML = ''; routePath = ''; pairs.forEach(([a, b], i) => { const bend = Math.min(56, Math.max(28, Math.abs(b.y - a.y) * .35), Math.abs(b.x - a.x) * .4); const d = mobile ? `M ${a.x} ${a.y} L ${b.x} ${b.y}` : i === 3 ? `M ${a.x} ${a.y} C ${a.x} ${a.y + bend}, ${b.x + bend} ${b.y}, ${b.x} ${b.y}` : `M ${a.x} ${a.y} C ${a.x + (b.x - a.x) * .45} ${a.y}, ${b.x - (b.x - a.x) * .18} ${b.y}, ${b.x} ${b.y}`; routePath += d; const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); base.appendChild(p) }); lit.setAttribute('d', routePath); routeTotal = lit.getTotalLength(); lit.style.strokeDasharray = routeTotal; lit.style.strokeDashoffset = routeTotal }
routeLayout(); window.addEventListener('resize', routeLayout, { passive: true }); networkMode.addEventListener?.('change', routeLayout); document.fonts?.ready.then(routeLayout);
let routeRaf = 0, routeVisible = false, routeProgress = 0, routeTarget = 0; function routeFrame() { if (!routeVisible) { routeRaf = 0; return } routeProgress += (routeTarget - routeProgress) * .12; const reached = routeProgress * 8; boxes.forEach((b, i) => b.classList.toggle('is-lit', i <= reached)); if (routeTotal) { const distance = Math.min(routeTotal, routeProgress * routeTotal), point = lit.getPointAtLength(distance); lit.style.strokeDashoffset = routeTotal - distance; pulse.setAttribute('cx', point.x); pulse.setAttribute('cy', point.y) } routeRaf = requestAnimationFrame(routeFrame) } if (network) new IntersectionObserver(([e]) => { routeVisible = e.isIntersecting; if (routeVisible && !routeRaf) routeRaf = requestAnimationFrame(routeFrame) }, { threshold: .05 }).observe(network); window.addEventListener('scroll', () => { if (!network) return; const r = network.getBoundingClientRect(); routeTarget = Math.max(0, Math.min(1, (innerHeight * .58 - r.top) / r.height)); if (routeVisible && !routeRaf) routeRaf = requestAnimationFrame(routeFrame) }, { passive: true });

/* Portfolio hero: configurable word, face-aware outlines, and gentle parallax. */
const PORTFOLIO_HERO_WORD = 'CHOSEN';
const hero = document.querySelector('.portfolio-hero'), wordEl = document.querySelector('.portfolio-hero__word'), portrait = document.querySelector('.portfolio-hero__portrait');
if (hero && wordEl) {
  const lines = window.matchMedia('(max-width:599px)').matches ? [PORTFOLIO_HERO_WORD.slice(0, 3), PORTFOLIO_HERO_WORD.slice(3)] : [PORTFOLIO_HERO_WORD]; wordEl.innerHTML = lines.map((line) => `<span class="portfolio-hero__line">${[...line].map((letter, index) => `<span class="portfolio-hero__letter" style="--letter-index:${index}" aria-hidden="true">${letter}</span>`).join('')}</span>`).join('');
  const outlineLetters = () => { const mobile = matchMedia('(max-width:599px)').matches, heroRect = hero.getBoundingClientRect(), left = heroRect.left + heroRect.width * (mobile ? .25 : .3), right = heroRect.left + heroRect.width * (mobile ? .75 : .7); wordEl.querySelectorAll('.portfolio-hero__letter').forEach((letter) => { const r = letter.getBoundingClientRect(), center = r.left + r.width / 2; letter.classList.toggle('is-outline', center >= left && center <= right) }) };
  const fitWord = () => { wordEl.style.fontSize = ''; let size = parseFloat(getComputedStyle(wordEl).fontSize); while (wordEl.scrollWidth > hero.clientWidth * .94 && size > 40) { size -= 1; wordEl.style.fontSize = `${size}px` } };
  const layoutHero = () => { fitWord(); outlineLetters() };
  layoutHero(); window.addEventListener('resize', layoutHero, { passive: true }); document.fonts?.ready.then(layoutHero); if (window.ResizeObserver) new ResizeObserver(layoutHero).observe(hero);
  const cutout = 'assets/founder-cutout.png'; const useFallback = () => { portrait.src = 'assets/creator.jpg'; portrait.removeAttribute('onerror') }; portrait.src = cutout; portrait.addEventListener('error', useFallback, { once: true });
  requestAnimationFrame(() => hero.classList.add('is-ready'));
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) hero.classList.add('is-reduced'); else { let ticking = false; window.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { const y = Math.min(scrollY, innerHeight) * .06; portrait.style.transform = `translateY(${y * .65}px) scale(${1.01 - y / 5000})`; wordEl.style.transform = `translateY(calc(-50% + ${y}px))`; ticking = false }) }, { passive: true }) }
}

const storyNet = document.querySelector('.net');
const storyStage = storyNet?.querySelector('.net__stage');
const storySvg = storyStage?.querySelector('.net__svg');
const storyBoxes = storyStage ? [...storyStage.querySelectorAll('.net__box')] : [];

if (storyStage && storySvg && storyBoxes.length > 1) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const wireBase = document.createElementNS(svgNS, 'g');
  const wireLit = document.createElementNS(svgNS, 'path');
  const wirePulse = document.createElementNS(svgNS, 'circle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let wireLength = 0;
  let progress = 0;
  let targetProgress = 0;
  let frameId = 0;
  let inView = false;

  wireBase.setAttribute('class', 'net__base');
  wireLit.setAttribute('class', 'net__lit');
  wirePulse.setAttribute('class', 'net__pulse');
  wirePulse.setAttribute('r', '5');
  storySvg.replaceChildren(wireBase, wireLit, wirePulse);

  const layoutWires = () => {
    const stageRect = storyStage.getBoundingClientRect();
    const mobile = matchMedia('(max-width:699.98px)').matches;
    const rects = storyBoxes.map((box) => {
      const rect = box.getBoundingClientRect();
      return {
        left: rect.left - stageRect.left,
        right: rect.right - stageRect.left,
        top: rect.top - stageRect.top,
        bottom: rect.bottom - stageRect.top,
        centerX: rect.left - stageRect.left + rect.width / 2
      };
    });

    storySvg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
    wireBase.replaceChildren();
    const segments = [];

    for (let i = 0; i < rects.length - 1; i++) {
      const from = rects[i];
      const to = rects[i + 1];
      let d;

      if (mobile) {
        const midY = (from.bottom + to.top) / 2;
        d = `M ${from.centerX} ${from.bottom} C ${from.centerX} ${midY}, ${to.centerX} ${midY}, ${to.centerX} ${to.top}`;
      } else {
        const fromX = i % 2 === 0 ? from.right : from.left;
        const toX = i % 2 === 0 ? to.left : to.right;
        const bend = Math.max(28, Math.min(72, Math.abs(toX - fromX) * .42));
        d = `M ${fromX} ${(from.top + from.bottom) / 2} C ${fromX + (i % 2 === 0 ? bend : -bend)} ${(from.top + from.bottom) / 2}, ${toX - (i % 2 === 0 ? bend : -bend)} ${(to.top + to.bottom) / 2}, ${toX} ${(to.top + to.bottom) / 2}`;
      }

      const baseSegment = document.createElementNS(svgNS, 'path');
      baseSegment.setAttribute('d', d);
      wireBase.appendChild(baseSegment);
      segments.push(d);
    }

    wireLit.setAttribute('d', segments.join(' '));
    wireLength = wireLit.getTotalLength();
    wireLit.style.strokeDasharray = `${wireLength}`;
    wireLit.style.strokeDashoffset = `${wireLength * (1 - progress)}`;
    if (wireLength) {
      const point = wireLit.getPointAtLength(Math.min(wireLength, wireLength * progress));
      wirePulse.setAttribute('cx', `${point.x}`);
      wirePulse.setAttribute('cy', `${point.y}`);
    }
  };

  const setProgress = (value) => {
    progress = Math.max(0, Math.min(1, value));
    if (wireLength) {
      const distance = wireLength * progress;
      const point = wireLit.getPointAtLength(Math.min(wireLength, distance));
      wireLit.style.strokeDashoffset = `${wireLength - distance}`;
      wirePulse.setAttribute('cx', `${point.x}`);
      wirePulse.setAttribute('cy', `${point.y}`);
      wirePulse.style.opacity = inView && !reducedMotion ? '1' : '0';
    }
    storyBoxes.forEach((box, index) => {
      box.classList.toggle('is-lit', index <= progress * storyBoxes.length);
    });
  };

  const animateWires = () => {
    progress += (targetProgress - progress) * .16;
    if (Math.abs(targetProgress - progress) < .001) progress = targetProgress;
    setProgress(progress);
    frameId = progress === targetProgress ? 0 : requestAnimationFrame(animateWires);
  };

  const requestWireFrame = () => {
    if (!frameId && !reducedMotion) frameId = requestAnimationFrame(animateWires);
  };

  const updateTarget = () => {
    const rect = storyNet.getBoundingClientRect();
    targetProgress = Math.max(0, Math.min(1, (innerHeight * .62 - rect.top) / (rect.height + innerHeight * .2)));
    if (reducedMotion) setProgress(targetProgress);
    else requestWireFrame();
  };

  layoutWires();
  updateTarget();
  window.addEventListener('scroll', updateTarget, { passive: true });
  window.addEventListener('resize', () => {
    layoutWires();
    updateTarget();
  }, { passive: true });
  document.fonts?.ready.then(layoutWires);
  new ResizeObserver(layoutWires).observe(storyStage);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    wirePulse.style.opacity = inView && progress > 0 && !reducedMotion ? '1' : '0';
  }, { threshold: .01 }).observe(storyNet);
}
