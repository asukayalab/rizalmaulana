(() => {
  const root = document.querySelector('.rizal-profile');
  const { gsap, ScrollTrigger } = window;
  if (!root || !gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const touch = matchMedia('(hover: none) and (pointer: coarse)');
  if (touch.matches) ScrollTrigger.config({ ignoreMobileResize: true });

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const find = (selector) => root.querySelector(selector);
    const all = (selector) => [...root.querySelectorAll(selector)];
    const intro = find('.rp-intro');
    const opening = find('.rp-opening');
    const portrait = find('.rp-portrait');
    const photo = portrait.querySelector('img');
    const mobile = window.matchMedia('(max-width: 760px)');
    const copy = find('.rp-copy');
    const tagline = find('.rp-tagline');
    const target = find('.rp-tagline-target');
    const quote = find('.rp-quote');
    const timeline = find('.rp-timeline ol');
    const gates = [];
    const screenHeight = () => opening.offsetHeight;
    const revealOffset = touch.matches ? { opacity: 0, y: -9 } : { opacity: 0, y: -9, clipPath: 'inset(0 0 100% 0)' };
    const ease = 'sine.inOut';

    root.classList.add('rp-motion');
    // Expanding the overall line with letter spacing leaves the glyphs undistorted.
    const letters = [...tagline.textContent.trim()].length;
    const openingSpacing = letters > 1 ? tagline.offsetWidth * .5 / (letters - 1) : 0;
    gsap.fromTo(tagline, { opacity: 0, letterSpacing: openingSpacing }, {
      opacity: 1, letterSpacing: 0, delay: .12, duration: 1.05, ease,
    });

    // Measure layout coordinates so the opening line meets its destination at any viewport size.
    const offsetToTarget = (axis) => {
      const distance = (element) => {
        let total = 0;
        for (let node = element; node; node = node.offsetParent) {
          total += axis === 'x' ? node.offsetLeft : node.offsetTop;
        }
        return total;
      };
      const correction = axis === 'x' ? (tagline.offsetWidth - target.offsetWidth) / 2 : 0;
      return distance(target) - distance(tagline) - correction;
    };
    const openingMotion = {
      trigger: opening, start: 'top top', endTrigger: intro, end: 'top top', scrub: true, invalidateOnRefresh: true,
    };
    const softenArrival = gsap.parseEase(ease);
    let taglineTravel = 0;
    let openingScroll = 0;
    gsap.fromTo(tagline, { x: 0, y: 0 }, {
      x: () => offsetToTarget('x'),
      y: () => {
        taglineTravel = offsetToTarget('y');
        openingScroll = opening.offsetHeight;
        return taglineTravel;
      },
      ease: (progress) => {
        const eased = softenArrival(progress);
        if (!mobile.matches || !taglineTravel) return eased;
        // Cancel the page's upward scroll, then ease only the small downward screen movement.
        return progress + (1 - openingScroll / taglineTravel) * (eased - progress);
      },
      scrollTrigger: openingMotion,
    });
    const portraitArrival = { ...openingMotion, start: () => mobile.matches ? '12% top' : '28% top' };
    gsap.fromTo(portrait, { x: () => mobile.matches ? 0 : -portrait.offsetWidth - portrait.offsetLeft, opacity: 0 }, {
      x: 0, opacity: 1, immediateRender: true, ease, scrollTrigger: portraitArrival,
    });
    gsap.fromTo(photo, { clipPath: () => mobile.matches ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease, scrollTrigger: portraitArrival,
    });

    // Pointer devices can hold at a reveal. Touch scroll keeps its natural momentum.
    const hold = (element, animation, distance, options = {}) => {
      const trigger = ScrollTrigger.create({
        trigger: element, start: options.start || 'top top', end: distance,
        pin: !touch.matches && (options.pin ?? true), invalidateOnRefresh: true,
        onEnter: () => {
          options.onEnter?.();
          animation.play();
        },
        onLeave: () => {
          options.onEnter?.();
          animation.play();
        },
        onLeaveBack: options.onLeaveBack,
      });
      const gate = {
        trigger, animation, lockAtStart: options.lockAtStart,
        startAnimation: () => {
          options.onEnter?.();
          animation.play();
        },
      };
      gates.push(gate);
      return trigger;
    };
    const gateScroll = () => {
      const y = window.scrollY;
      // Let scrollbar jumps and anchor navigation pass earlier reveals.
      if (y > previousY && y - previousY < screenHeight()) {
        const gate = gates.find(({ trigger, animation, lockAtStart }) => {
          const limit = lockAtStart ? Math.ceil(trigger.start) : trigger.end;
          return previousY <= limit + 2 && y > limit && animation.progress() < 1;
        });
        if (gate) {
          const limit = gate.lockAtStart ? Math.ceil(gate.trigger.start) : gate.trigger.end - 2;
          window.scrollTo({ top: limit, behavior: 'instant' });
          gate.startAnimation?.();
        }
      }
      previousY = window.scrollY;
    };
    let previousY = window.scrollY;
    if (!touch.matches) window.addEventListener('scroll', gateScroll, { passive: true });

    const nameLines = all('[data-rp-intro]');
    const roleLines = all('[data-rp-role]');
    gsap.set(nameLines, { yPercent: -110, opacity: 0 });
    gsap.set(roleLines, { yPercent: -110, opacity: 0, letterSpacing: '-.025em' });
    gsap.set(target, { autoAlpha: 0 });

    const identity = gsap.timeline({ paused: true, defaults: { ease } })
      .to(nameLines, { yPercent: 0, opacity: 1, duration: .62, stagger: .57 })
      .to(roleLines, { yPercent: 0, opacity: 1, letterSpacing: 0, duration: .45, stagger: .39 }, '+=.16');
    const introHold = hold(intro, identity, () => '+=' + screenHeight() * .42, {
      lockAtStart: true,
      onEnter: () => {
        gsap.set(tagline, { visibility: 'hidden' });
        gsap.set(target, { autoAlpha: 1 });
      },
      onLeaveBack: () => {
        gsap.set(tagline, { visibility: 'visible' });
        gsap.set(target, { autoAlpha: 0 });
      },
    });

    const transition = {
      trigger: intro, start: () => introHold.end + 1, endTrigger: quote, end: 'top top',
      scrub: true, invalidateOnRefresh: true,
    };
    const introTextExit = { ...transition, end: () => introHold.end + screenHeight() * .75 };
    gsap.to(copy, {
      opacity: 0,
      x: () => mobile.matches ? -intro.clientWidth * .72 : 0,
      ease,
      scrollTrigger: introTextExit,
    });
    gsap.to(copy, {
      // On mobile, cancel the upward page travel during the horizontal text exit.
      y: () => mobile.matches ? screenHeight() * .75 - 1 : -screenHeight() * .24,
      ease: (progress) => mobile.matches ? progress : softenArrival(progress),
      scrollTrigger: introTextExit,
    });
    // Use a distinct image transform for enlargement so the entrance tween still owns the wrapper.
    gsap.to(photo, {
      x: () => window.innerWidth - portrait.offsetLeft - portrait.offsetWidth / 2,
      y: () => -(parseFloat(getComputedStyle(photo).top) || 0),
      // The supplied portrait has white space above the hair and below the hands.
      // Fit the subject's central 70% to the viewport, with the center on the right edge.
      scale: () => screenHeight() / (Math.max(1, photo.offsetHeight) * .70),
      transformOrigin: '50% 50%', ease, scrollTrigger: transition,
    });

    const words = all('[data-rp-quote-word]');
    const [quoteMark, attribution] = all('[data-rp-quote-line]');
    gsap.set([quoteMark, ...words, attribution], { opacity: 0 });
    const quoteReveal = gsap.timeline({ paused: true, defaults: { duration: .46, ease } });
    let quotePrepared = false;
    // Keep the gate pending before the responsive lines have been measured.
    quoteReveal.to({}, { duration: .001 });
    const prepareQuote = () => {
      if (quotePrepared) return;
      quotePrepared = true;

      // Read the rendered line breaks after responsive layout and font loading.
      const lines = [[quoteMark]];
      let previousTop = null;
      for (const word of words) {
        const top = word.getBoundingClientRect().top;
        if (previousTop === null || Math.abs(top - previousTop) > 2) lines.push([]);
        lines.at(-1).push(word);
        previousTop = top;
      }
      lines.push([attribution]);
      lines.forEach((line, index) => {
        quoteReveal.fromTo(line, revealOffset,
          {
            opacity: 1, y: 0, ...(!touch.matches ? { clipPath: 'inset(0)' } : {}),
            clearProps: 'clipPath,transform', immediateRender: false,
          }, index * .24);
      });
    };
    hold(quote, quoteReveal, () => '+=' + screenHeight() * .28, {
      lockAtStart: true,
      onEnter: prepareQuote,
    });

    const statistics = all('.rp-stat');
    statistics.forEach((stat, index) => {
      const number = stat.querySelector('[data-rp-count]');
      const amount = number ? Number(number.dataset.rpCount) : 0;
      const counter = { value: 0 };
      const animation = gsap.timeline({ paused: true, defaults: { ease } });
      animation.from(stat.querySelector('dd'), { opacity: 0, duration: .28 });
      if (number) animation.to(counter, {
        value: amount, duration: .55, snap: { value: 1 },
        onUpdate: () => { number.textContent = counter.value; },
      }, 0);
      animation.from(stat.querySelector('dt'), { opacity: 0, y: -12, duration: .25 });
      if (index === statistics.length - 1) {
        hold(stat, animation, () => '+=' + screenHeight() * .3, { pin: false, start: 'top 82%' });
      } else {
        ScrollTrigger.create({ trigger: stat, start: 'top 82%', once: true, onEnter: () => animation.play() });
      }
    });

    // Entrance opacity belongs to the wrapper. Fade the image only as the timeline covers it.
    gsap.to(photo, {
      opacity: 0, ease,
      scrollTrigger: {
        trigger: find('.rp-timeline'), start: 'top bottom', end: 'top top', scrub: true,
      },
    });

    gsap.fromTo(timeline, { '--rp-progress': 0 }, {
      '--rp-progress': 1, ease: 'none',
      scrollTrigger: {
        trigger: timeline,
        start: () => mobile.matches ? 'top 86%' : 'top 66%',
        end: () => mobile.matches ? 'bottom 86%' : 'bottom 66%',
        scrub: true,
      },
    });
    all('[data-rp-reveal]').forEach((element) => {
      const node = element.closest('li');
      const reveal = gsap.timeline({
        defaults: { ease },
        scrollTrigger: {
          trigger: element, start: () => mobile.matches ? 'top 86%' : 'top 66%', once: true,
        },
      });
      if (node) reveal.fromTo(node, { '--rp-marker': 0 }, { '--rp-marker': 1, duration: .2 });
      reveal.from(element, { ...revealOffset, duration: .5, clearProps: 'clipPath,transform' }, 0);
    });

    const stage = find('.rp-records');
    const records = all('.rp-record');
    let active = true;
    let stopRecords = () => {};
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });

    if (stage && records.length) {
      const frame = stage.querySelector('.rp-record-frame');
      stage.classList.add('rp-records-stage');
      const clamp = gsap.utils.clamp(0, 1);
      const panels = records.map(panel => ({
        panel, title: panel.querySelector('h2 span'), list: panel.querySelector('ul'),
        rows: [...panel.querySelectorAll('li')], revealed: 0,
      }));

      // Give long lists their own page travel, without a nested scroll container.
      const measure = () => {
        frame.style.removeProperty('--rp-title-height');
        const height = Math.max(...panels.map(({ title }) => title.offsetHeight));
        frame.style.setProperty('--rp-title-height', height + 'px');
        const screen = frame.offsetHeight;
        let start = 0;
        panels.forEach(item => {
          item.start = start;
          item.extra = Math.max(0, item.list.scrollHeight - item.list.clientHeight);
          start += screen + item.extra;
        });
        stage.style.height = (start + screen) + 'px';
        renderStage();
      };
      // Save the reading position before a breakpoint changes the preceding pin spacers.
      let anchor = null;
      let width = innerWidth;
      let height = innerHeight;
      const renderStage = () => {
        const screen = Math.max(1, frame.offsetHeight);
        const travel = -stage.getBoundingClientRect().top;
        const position = panels.findLastIndex(item => travel >= item.start);
        const current = Math.max(0, position);
        const item = panels[current];
        const local = (travel - item.start) / screen;
        if (width === innerWidth && height === innerHeight) {
          anchor = travel >= 0 && travel < item.start + screen + item.extra
            ? { current, fraction: (travel - item.start) / (screen + item.extra) }
            : null;
        }
        const exit = current === panels.length - 1 ? 0 :
          clamp((local - item.extra / screen - .64) / .36);
        // Swap titles only when the previous one has fully faded out.
        const next = exit >= .75;
        const visible = current + Number(next);
        panels.forEach(({ panel }, index) => {
          panel.style.visibility = index === visible ? 'visible' : 'hidden';
          panel.inert = index !== visible;
        });
        const activePanel = panels[visible];
        const { title, list, rows } = activePanel;
        const entry = visible === 0 ? clamp((local + .72) / .4) : 1;
        const titleOpacity = next ? (exit - .75) * 4 : 1 - clamp((exit - .5) * 4);
        title.style.opacity = softenArrival(titleOpacity * entry);
        title.style.letterSpacing = (-.045 * (1 - entry)) + 'em';
        frame.style.setProperty('--rp-icon', entry);
        const fade = next ? 1 : softenArrival(clamp(exit / .86));
        list.style.opacity = 1 - fade;
        list.style.transform = 'translateY(' + (-24 * fade) + 'px)';
        list.scrollTop = next ? 0 : Math.min(item.extra, Math.max(0, (local - .36) * screen));

        // Keep completed reveals readable on the way back, even after a scrollbar jump.
        for (let i = 0; i < visible; i++) panels[i].revealed = 1;
        const reveal = next ? 0 : clamp((local + (visible === 0 ? .32 : 0)) / .36);
        activePanel.revealed = Math.max(activePanel.revealed, reveal);
        rows.forEach((row, i) => {
          const delay = rows.length > 1 ? .65 * i / (rows.length - 1) : 0;
          const progress = softenArrival(clamp((activePanel.revealed - delay) / .35));
          row.style.clipPath = progress === 1 ? '' : 'inset(0 ' + ((1 - progress) * 100) + '% 0 0)';
        });
      };
      let request = 0;
      const schedule = () => {
        if (request) return;
        request = requestAnimationFrame(() => {
          request = 0;
          renderStage();
        });
      };
      window.addEventListener('scroll', schedule, { passive: true });
      let resizeFrame = 0;
      const resize = () => {
        if (resizeFrame || (width === innerWidth && height === innerHeight)) return;
        resizeFrame = requestAnimationFrame(() => {
          resizeFrame = 0;
          const saved = anchor;
          const toolbarOnly = touch.matches && width === innerWidth && Math.abs(height - innerHeight) < height * .25;
          width = innerWidth;
          height = innerHeight;
          if (!saved || toolbarOnly) return;
          ScrollTrigger.refresh();
          const panel = panels[saved.current];
          const top = scrollY + stage.getBoundingClientRect().top + panel.start
            + saved.fraction * (frame.offsetHeight + panel.extra);
          window.scrollTo({ top, behavior: 'instant' });
          previousY = scrollY;
          renderStage();
        });
      };
      window.addEventListener('resize', resize);
      const observer = new ResizeObserver(measure);
      observer.observe(frame);
      panels.forEach(({ title, list }) => {
        observer.observe(title);
        observer.observe(list);
      });
      ScrollTrigger.addEventListener('refresh', measure);
      measure();
      stopRecords = () => {
        cancelAnimationFrame(request);
        window.removeEventListener('scroll', schedule);
        cancelAnimationFrame(resizeFrame);
        window.removeEventListener('resize', resize);
        observer.disconnect();
        ScrollTrigger.removeEventListener('refresh', measure);
        frame.style.removeProperty('--rp-title-height');
        frame.style.removeProperty('--rp-icon');
        panels.forEach(({ title, list, rows }) => {
          title.style.opacity = title.style.letterSpacing = '';
          list.style.opacity = list.style.transform = '';
          list.scrollTop = 0;
          rows.forEach(row => { row.style.clipPath = ''; });
        });
      };
    }

    return () => {
      active = false;
      stopRecords();
      window.removeEventListener('scroll', gateScroll);
      stage?.classList.remove('rp-records-stage');
      stage?.style.removeProperty('height');
      records.forEach(panel => {
        panel.style.removeProperty('opacity');
        panel.style.removeProperty('visibility');
        panel.inert = false;
      });
      all('[data-rp-count]').forEach((number) => { number.textContent = number.dataset.rpCount; });
      root.classList.remove('rp-motion');
    };
  });
})();
