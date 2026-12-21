(() => {
  const root = document.querySelector('.rizal-profile');
  const { gsap, ScrollTrigger } = window;
  if (!root || !gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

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

    // A forward gate keeps a fast wheel, touch or keyboard jump from cutting off a reveal.
    const hold = (element, animation, distance, options = {}) => {
      const trigger = ScrollTrigger.create({
        trigger: element, start: options.start || 'top top', end: distance,
        pin: options.pin ?? true, invalidateOnRefresh: true,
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
      if (y > previousY) {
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
    window.addEventListener('scroll', gateScroll, { passive: true });

    const nameLines = all('[data-rp-intro]');
    const roleLines = all('[data-rp-role]');
    gsap.set(nameLines, { yPercent: -110, opacity: 0 });
    gsap.set(roleLines, { yPercent: -110, opacity: 0, letterSpacing: '-.025em' });
    gsap.set(target, { autoAlpha: 0 });

    const identity = gsap.timeline({ paused: true, defaults: { ease } })
      .to(nameLines, { yPercent: 0, opacity: 1, duration: .62, stagger: .57 })
      .to(roleLines, { yPercent: 0, opacity: 1, letterSpacing: 0, duration: .45, stagger: .39 }, '+=.16');
    const introHold = hold(intro, identity, () => '+=' + window.innerHeight * .42, {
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
    const introTextExit = { ...transition, end: () => introHold.end + window.innerHeight * .75 };
    gsap.to(copy, {
      opacity: 0,
      x: () => mobile.matches ? -intro.clientWidth * .72 : 0,
      ease,
      scrollTrigger: introTextExit,
    });
    gsap.to(copy, {
      // On mobile, cancel the upward page travel during the horizontal text exit.
      y: () => mobile.matches ? window.innerHeight * .75 - 1 : -window.innerHeight * .24,
      ease: (progress) => mobile.matches ? progress : softenArrival(progress),
      scrollTrigger: introTextExit,
    });
    // Use a distinct image transform for enlargement so the entrance tween still owns the wrapper.
    gsap.to(photo, {
      x: () => window.innerWidth - portrait.offsetLeft - portrait.offsetWidth / 2,
      y: () => -(parseFloat(getComputedStyle(photo).top) || 0),
      // The supplied portrait has white space above the hair and below the hands.
      // Fit the subject's central 70% to the viewport, with the center on the right edge.
      scale: () => window.innerHeight / (Math.max(1, photo.offsetHeight) * .70),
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
        quoteReveal.fromTo(line, { opacity: 0, y: -9, clipPath: 'inset(0 0 100% 0)' },
          { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', immediateRender: false }, index * .24);
      });
    };
    hold(quote, quoteReveal, () => '+=' + window.innerHeight * .28, {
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
        hold(stat, animation, () => '+=' + window.innerHeight * .3, { pin: false, start: 'top 82%' });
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
    const timelineReveals = all('[data-rp-reveal]').map((element) => {
      const node = element.closest('li');
      const reveal = gsap.timeline({
        defaults: { ease },
        scrollTrigger: {
          trigger: element, start: () => mobile.matches ? 'top 86%' : 'top 66%', once: true,
        },
      });
      if (node) reveal.fromTo(node, { '--rp-marker': 0 }, { '--rp-marker': 1, duration: .2 });
      reveal.from(element, { opacity: 0, clipPath: 'inset(0 0 100% 0)', y: -12, duration: .5 }, 0);
      return reveal;
    });

    const timelineCover = gsap.matchMedia();
    timelineCover.add('(max-width: 760px)', () => {
      const panel = find('.rp-timeline');
      const timelinePin = ScrollTrigger.create({
        trigger: panel,
        start: 'bottom bottom',
        end: () => '+=' + (opening.offsetHeight + window.innerHeight * .42),
        pin: true,
        invalidateOnRefresh: true,
      });
      const lastReveal = timelineReveals.at(-1);
      const gate = {
        trigger: timelinePin,
        animation: lastReveal,
        lockAtStart: true,
        startAnimation: () => lastReveal.play(),
      };
      gates.push(gate);
      ScrollTrigger.sort();
      return () => gates.splice(gates.indexOf(gate), 1);
    });

    const stage = find('.rp-records');
    const records = all('.rp-record').map((panel) => ({
      panel,
      heading: panel.querySelector('h2'),
      items: [...panel.querySelectorAll('li')],
    }));
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh, { once: true });
    document.fonts?.ready.then(refresh);
    const cleanup = () => {
      timelineCover.revert();
      window.removeEventListener('scroll', gateScroll);
      window.removeEventListener('wheel', blockWheelDuringReveal);
      window.removeEventListener('load', refresh);
      all('[data-rp-count]').forEach((number) => { number.textContent = number.dataset.rpCount; });
      records.forEach(({ panel }) => {
        panel.style.removeProperty('visibility');
        panel.style.removeProperty('pointer-events');
        panel.style.removeProperty('opacity');
      });
      root.classList.remove('rp-motion');
    };
    if (!stage) return cleanup;

    const readingDistance = () => window.innerHeight * .21;
    const fadeDistance = () => window.innerHeight * .52;
    const blankDistance = () => window.innerHeight * .21;
    const step = () => readingDistance() + fadeDistance() + blankDistance();
    const soften = gsap.parseEase(ease);
    const clamp = gsap.utils.clamp(0, 1);

    const reveals = records.map(({ heading, items }, index) => {
      const reveal = gsap.timeline({ paused: true, defaults: { ease } });
      if (index === 0) {
        const letters = Math.max(1, heading.textContent.trim().length - 1);
        const normalWidth = heading.querySelector('span').getBoundingClientRect().width;
        reveal.fromTo(heading, { opacity: 0, letterSpacing: -normalWidth * .2 / letters, '--rp-record-icon-scale': .8 },
          { opacity: 1, letterSpacing: 0, '--rp-record-icon-scale': 1, duration: .9 });
      } else {
        reveal.fromTo(heading, { opacity: 0, y: -10, clipPath: 'inset(0 0 100% 0)' },
          { opacity: 1, y: 0, clipPath: 'inset(0)', duration: .7 });
      }
      if (items.length) {
        gsap.set(items, { opacity: 0, clipPath: 'inset(0 100% 0 0)' });
        reveal.to(items, {
          opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: .72, stagger: .37,
        });
      }
      return reveal;
    });

    const showPanel = (current, opacity = 1) => {
      records.forEach(({ panel }, index) => {
        const visible = index === current && opacity > 0;
        panel.style.visibility = visible ? 'visible' : 'hidden';
        panel.style.pointerEvents = visible ? 'auto' : 'none';
        if (index === current) panel.style.opacity = String(opacity);
      });
    };
    showPanel(-1);

    const pendingRecord = () => reveals.findIndex((reveal) => reveal.progress() < 1);
    let renderedRecord = -1;
    let renderedOpacity = 1;
    const renderStage = (pin) => {
      const pending = pendingRecord();
      const distance = Math.max(0, pin.scroll() - pin.start);
      const requested = Math.min(records.length - 1, Math.floor(distance / step()));
      const index = pending === -1 ? requested : Math.min(pending, requested);
      const nextReveal = reveals[index + 1];
      const canFade = reveals[index].progress() === 1 && nextReveal?.progress() === 0;
      const localDistance = distance - index * step();
      const opacity = canFade ? 1 - soften(clamp((localDistance - readingDistance()) / fadeDistance())) : 1;

      if (index === renderedRecord && opacity === renderedOpacity) return;
      showPanel(index, opacity);
      renderedRecord = index;
      renderedOpacity = opacity;
    };

    const stagePin = ScrollTrigger.create({
      trigger: stage, start: 'top top',
      end: () => '+=' + (step() * (records.length - 1) + readingDistance() + stage.offsetHeight),
      pin: true, invalidateOnRefresh: true, onUpdate: renderStage,
    });
    // Stop wheel input at the next unfinished reveal before native scroll overshoots it.
    // Touch, keyboard and non-cancelable wheel events still use the scroll gate.
    const blockWheelDuringReveal = (event) => {
      if (!event.cancelable || event.ctrlKey || event.deltaY <= 0 || Math.abs(event.deltaX) > event.deltaY) return;

      const pending = pendingRecord();
      if (pending === -1) return;

      const y = stagePin.scroll();
      const limit = Math.ceil(stagePin.start + pending * step());
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      if (y > limit || y + event.deltaY * unit < limit) return;

      const list = event.target instanceof Element ? event.target.closest('.rp-record ul') : null;
      if (list && list.scrollTop + list.clientHeight < list.scrollHeight - 1) return;

      event.preventDefault();
      if (y < limit) window.scrollTo({ top: limit, behavior: 'instant' });
      renderStage(stagePin);
      reveals[pending].play();
    };
    window.addEventListener('wheel', blockWheelDuringReveal, { passive: false });
    ScrollTrigger.create({
      trigger: stage, start: 'top 76%', once: true,
      onEnter: () => {
        showPanel(0);
        reveals[0].play();
      },
    });

    reveals.forEach((reveal, index) => {
      const enter = () => {
        if (index && reveals[index - 1].progress() < 1) return;
        if (reveal.progress() === 1) return;
        renderStage(stagePin);
        reveal.play();
      };
      const trigger = ScrollTrigger.create({
        start: () => stagePin.start + index * step(),
        end: () => stagePin.start + (index + 1) * step(),
        onEnter: enter,
      });
      gates.push({ trigger, animation: reveal, lockAtStart: true, startAnimation: enter });
    });

    return cleanup;
  });
})();
