(() => {
  'use strict';

  const page = document.querySelector('.services-page');
  const { gsap, ScrollTrigger } = window;
  if (!page || !gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const ease = 'power2.inOut';
  const find = selector => page.querySelector(selector);
  const all = selector => page.querySelectorAll(selector);
  const motion = gsap.matchMedia();
  const stagedViewport = '(min-width: 1000px) and (min-height: 650px) and (orientation: landscape) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

  const touchMotion = {
    enabled: '(prefers-reduced-motion: no-preference)',
    staged: stagedViewport,
  };

  motion.add(touchMotion, context => {
    if (!context.conditions.enabled || context.conditions.staged) return;

    const hero = find('.service-hero');
    const heroCopy = hero.querySelectorAll('[data-service-intro]');
    gsap.from(heroCopy, {
      y: 18, opacity: .65, duration: .55, stagger: .09, ease: 'power2.out',
    });
    gsap.to(find('.service-hero-photo img'), {
      scale: 1.08, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });

    all('.service-panel').forEach(panel => {
      const photo = panel.querySelector('.service-photo-inner img');
      const copy = panel.querySelector('[data-service-reveal]');
      const description = panel.querySelector('.service-description');
      const slide = panel.matches('.service-ded') ? 24 : panel.matches('.service-permits') ? -24 : 0;
      gsap.from(copy, {
        x: slide, y: 14, opacity: .72, duration: .55, ease: 'power2.out', immediateRender: false,
        scrollTrigger: { trigger: copy, start: 'top 88%', once: true },
      });
      gsap.from(description, {
        y: 10, opacity: .8, duration: .5, ease: 'power2.out', immediateRender: false,
        scrollTrigger: { trigger: description, start: 'top 90%', once: true },
      });
      gsap.fromTo(photo, { scale: 1.06, xPercent: slide / -12 }, {
        scale: 1.16, xPercent: 0, ease: 'none',
        scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  });

  function split(element, pattern, className) {
    const original = element.textContent;
    const parts = original.split(pattern);
    const spans = [];
    element.replaceChildren(...parts.filter(Boolean).map(part => {
      if (!part.trim()) return document.createTextNode(part);
      const span = document.createElement('span');
      span.className = className;
      span.textContent = part;
      spans.push(span);
      return span;
    }));
    return { spans, restore: () => { element.textContent = original; } };
  }

  function lineOffsets(words) {
    const rows = [...new Set(words.map(word => word.offsetTop))];
    return words.map(word => rows.indexOf(word.offsetTop));
  }

  const fromTop = { opacity: 0, y: -11, clipPath: 'inset(0 0 100% 0)' };
  const fromLeft = { opacity: 0, clipPath: 'inset(0 100% 0 0)' };

  motion.add(stagedViewport, context => {
    const hero = find('.service-hero');
    const copy = find('.service-hero-copy');
    const photo = find('.service-hero-photo img');
    const mist = find('.service-hero-mist');
    const eyebrow = find('.service-eyebrow');
    const action = find('.service-hero-action');
    const title = [...all('.service-hero h1 > span')].map(part => split(part, /\n+/, 'service-motion-line'));
    const description = split(find('.service-hero .service-description'), /(\s+)/, 'service-motion-word');
    const titleLines = title.flatMap(part => part.spans);

    gsap.set([photo, mist], { opacity: 0 });
    gsap.set(copy, { visibility: 'hidden' });
    const intro = gsap.timeline({ paused: true, defaults: { ease, clearProps: 'opacity,transform,clipPath' } });

    context.add('prepareIntro', () => {
      const paragraphRows = lineOffsets(description.spans);
      intro
        .fromTo(photo, { opacity: 0 }, { opacity: 1, duration: .5 })
        .fromTo(mist, fromLeft, { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: .9 })
        .set(copy, { visibility: 'visible' })
        .from(eyebrow, { ...fromLeft, duration: .64 })
        .from(titleLines, { ...fromTop, duration: .72, stagger: .19 }, '>-0.12')
        .from(description.spans, {
          ...fromTop, duration: .64, stagger: index => paragraphRows[index] * .15,
        }, '>-0.14')
        .from(action, { ...fromLeft, duration: .62 }, '>-0.12')
        .play();
    });

    // Start the opening only after the actual hero photo and fonts are ready.
    let active = true;
    Promise.allSettled([photo.decode(), document.fonts.ready]).then(() => {
      if (active) context.prepareIntro();
    });

    // The next panel covers this layer while it drifts upward at 62% of scroll speed.
    gsap.fromTo([photo.parentElement, mist.parentElement], { y: 0 }, {
      y: () => hero.offsetHeight * .38,
      ease: 'none',
      scrollTrigger: {
        trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true,
      },
    });

    gsap.to(copy, {
      y: -85, opacity: 0, ease,
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 25%', scrub: .65 },
    });

    return () => {
      active = false;
      title.forEach(part => part.restore());
      description.restore();
    };
  });

  motion.add(stagedViewport, () => {
    const track = find('.service-analysis-track');
    const section = find('.service-analysis');
    const photo = section.querySelector('.service-photo');
    const heading = split(section.querySelector('h2'), /(\s+)/, 'service-motion-word');
    const paragraph = split(section.querySelector('.service-description'), /(\s+)/, 'service-motion-word');
    track.classList.add('is-scroll-staged');
    gsap.set([...heading.spans, ...paragraph.spans], { opacity: 0 });

    const animation = gsap.timeline({
      defaults: { ease },
      scrollTrigger: {
        trigger: track, start: 'top top',
        end: () => '+=' + section.offsetHeight * 1.2,
        scrub: true,
      },
    });
    const paragraphRows = lineOffsets(paragraph.spans);
    animation
      .fromTo(photo, { '--analysis-center': 1 }, { '--analysis-center': 0, duration: 1 }, .34)
      .fromTo(heading.spans, { opacity: 0, y: 22, rotate: 5 }, {
        opacity: 1, y: 0, rotate: 0,
        duration: .24, stagger: .043,
      }, .84)
      .fromTo(paragraph.spans, fromTop, {
        opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)',
        duration: .2, stagger: index => paragraphRows[index] * .027,
      }, '>-0.06');

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.addEventListener('loadingdone', refresh);
    return () => {
      document.fonts.removeEventListener('loadingdone', refresh);
      track.classList.remove('is-scroll-staged');
      heading.restore();
      paragraph.restore();
    };
  });
  motion.add(stagedViewport, () => {
    const track = find('.service-assessment-track');
    const panel = find('.service-assessment');
    const photo = panel.querySelector('.service-photo');
    const copy = panel.querySelector('.service-copy');
    const text = copy.querySelectorAll('[data-service-reveal]');
    const dedTrack = find('.service-ded-track');
    const ded = find('.service-ded');
    const dedPhoto = ded.querySelector('.service-photo');
    const dedCopy = ded.querySelector('.service-copy');
    const dedText = dedCopy.querySelectorAll('[data-service-reveal]');
    const permitsTrack = find('.service-permits-track');
    const permits = find('.service-permits');
    const permitsCopy = permits.querySelector('.service-copy');
    const permitsText = permitsCopy.querySelectorAll('[data-service-reveal]');
    track.classList.add('is-scroll-staged');
    dedTrack.classList.add('is-scroll-staged');
    permitsTrack.classList.add('is-scroll-staged');

    // Set every staggered block before scrolling so later blocks cannot flash on entry.
    gsap.set(text, { opacity: 0, y: 26 });

    // Begin widening as the panel enters, while it still covers the preceding section.
    gsap.timeline({
      defaults: { ease },
      scrollTrigger: {
        trigger: track, start: 'top bottom', endTrigger: dedTrack, end: 'top top', scrub: true,
      },
    })
      .fromTo(photo, { '--assessment-width': '80%' }, {
        '--assessment-width': '100%', duration: 1.68, ease: 'power1.out',
      })
      .to(text, { opacity: 1, y: 0, duration: .42, stagger: .18 })
      .to({}, { duration: .42 });

    const exit = { trigger: dedTrack, start: 'top top', end: '+=100%', scrub: true };
    gsap.fromTo(copy, { y: 0, opacity: 1 }, {
      y: -85, opacity: 0, ease, scrollTrigger: exit,
    });

    // Hide every text block before the stagger starts, including the later paragraph.
    gsap.set([...dedText, ...permitsText], fromTop);
    const revealText = { opacity: 1, y: 0, clipPath: 'inset(-0.1em)', duration: .42, stagger: .16 };
    const slideIn = { x: 0, opacity: 1, duration: 1.25, ease: 'sine.inOut' };
    gsap.timeline({
      defaults: { ease },
      scrollTrigger: { trigger: dedTrack, start: 'top top', end: '+=225%', scrub: true, invalidateOnRefresh: true },
    })
      .fromTo(dedCopy, { x: () => -ded.clientWidth, opacity: 0 }, { ...slideIn }, 0)
      .fromTo(dedPhoto, { x: () => ded.clientWidth, opacity: 0 }, { ...slideIn }, 0)
      .to(dedText, { ...revealText })
      .to({}, { duration: .42 });

    gsap.timeline({
      defaults: { ease },
      scrollTrigger: {
        trigger: permitsTrack, start: 'top top',
        endTrigger: page.nextElementSibling, end: 'top bottom',
        scrub: true, invalidateOnRefresh: true,
      },
    })
      .fromTo(permitsCopy, { x: () => permits.clientWidth, opacity: 0 }, { ...slideIn })
      .to(permitsText, { ...revealText })
      .to({}, { duration: .07 });

    return () => {
      track.classList.remove('is-scroll-staged');
      dedTrack.classList.remove('is-scroll-staged');
      permitsTrack.classList.remove('is-scroll-staged');
    };
  });
})();
