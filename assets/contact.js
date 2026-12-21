(() => {
  'use strict';

  const page = document.querySelector('.contact-page');
  if (!page) return;

  const form = page.querySelector('.contact-form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const subject = String(fields.get('topik')).trim();
    const details = [
      ['nama', 'Nama Lengkap'],
      ['instansi', 'Instansi / Perusahaan'],
      ['email', 'Email'],
      ['ponsel', 'Nomor Ponsel / WhatsApp'],
    ].map(([key, label]) => `${label}: ${String(fields.get(key)).trim()}`);
    const body = [...details, '', String(fields.get('keterangan')).trim()].join('\r\n');
    window.location.href = `${form.action}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  const { gsap } = window;
  if (!gsap) return;
  const motion = gsap.matchMedia();
  const motionAllowed = '(prefers-reduced-motion: no-preference)';
  const defaults = { ease: 'power2.out', clearProps: 'opacity,transform' };
  const reveal = { opacity: 0, y: 8, duration: .95 };

  motion.add(motionAllowed, context => {
    const intro = page.querySelector('.contact-intro');
    const portrait = page.querySelector('.contact-portrait');
    const label = intro.querySelector('.contact-label');
    const titleLines = intro.querySelectorAll('h1 > span');
    const paragraphs = [...intro.querySelectorAll('.contact-description > span')];
    const originalText = paragraphs.map(paragraph => paragraph.textContent);
    const restoreCopy = () => paragraphs.forEach((paragraph, index) => {
      paragraph.textContent = originalText[index];
    });

    gsap.set([intro, portrait], { visibility: 'hidden' });
    let active = true;

    context.add('playIntro', () => {
      const lines = paragraphs.flatMap((paragraph, index) => {
        const words = [];
        const parts = originalText[index].split(/(\s+)/).filter(Boolean);
        paragraph.replaceChildren(...parts.map(part => {
          if (!part.trim()) return document.createTextNode(part);
          const word = document.createElement('span');
          word.className = 'contact-motion-word';
          word.textContent = part;
          words.push(word);
          return word;
        }));

        const rows = new Map();
        words.forEach(word => {
          const top = Math.round(word.getBoundingClientRect().top);
          if (!rows.has(top)) rows.set(top, []);
          rows.get(top).push(word);
        });
        return [...rows.values()];
      });

      const entrance = gsap.timeline({ defaults, onComplete: restoreCopy });
      entrance
        .from(label, { ...reveal, duration: .8, immediateRender: true }, 0)
        .from(titleLines, { ...reveal, duration: 1.1, stagger: .28, immediateRender: true }, .42)
        .from(portrait, { opacity: 0, duration: 2.7, ease: 'sine.inOut', immediateRender: true }, .18)
        .set([intro, portrait], { clearProps: 'visibility' }, 0);

      lines.forEach((line, index) => {
        entrance.from(line, { ...reveal, immediateRender: true }, 1.02 + index * .24);
      });
    });

    Promise.resolve(document.fonts?.ready).then(() => {
      if (active) context.playIntro();
    });

    return () => {
      active = false;
      restoreCopy();
    };
  });

  motion.add(motionAllowed, () => {
    if (!('IntersectionObserver' in window) || form.contains(document.activeElement)) return;

    const rows = form.querySelectorAll('.contact-fields > label, .contact-form-action');
    const formIntro = gsap.timeline({ paused: true })
      .fromTo(rows, {
        opacity: 0,
        clipPath: 'inset(0 0 100% 0)',
      }, {
        opacity: 1,
        clipPath: 'inset(0 0 0% 0)',
        ease: 'sine.inOut',
        duration: .5,
        stagger: .5,
        clearProps: 'opacity,clipPath',
        immediateRender: true,
      });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      formIntro.play();
    }, { rootMargin: '0px 0px -40px 0px' });
    observer.observe(rows[0]);

    // Show the form immediately when a visitor tabs or clicks into a field.
    const showForm = () => {
      observer.disconnect();
      formIntro.progress(1).pause();
    };
    form.addEventListener('focusin', showForm, { once: true });
    window.addEventListener('beforeprint', showForm);
    return () => {
      observer.disconnect();
      form.removeEventListener('focusin', showForm);
      window.removeEventListener('beforeprint', showForm);
    };
  });
})();
