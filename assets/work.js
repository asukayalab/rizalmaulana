(() => {
  const work = document.querySelector('.work-page');
  if (!work) return;

  const { gsap, ScrollTrigger } = window;
  if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // Older project cards store a single plain label instead of a JSON array.
  const labels = value => {
    if (!value) return [];
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [String(parsed)];
    } catch {
      return [value];
    }
  };

  for (const section of work.querySelectorAll('[data-work-section]')) {
    const rows = [...section.querySelectorAll('[data-work-row]')];
    if (!rows.length) continue;

    const list = section.querySelector('.work-list');
    const choices = rows.map(row => row.querySelector('[data-work-choice]'));
    const panels = [...section.querySelectorAll('[data-work-panel]')];
    const pagination = section.querySelector('[data-work-pagination]');
    const previous = section.querySelector('[data-work-prev]');
    const next = section.querySelector('[data-work-next]');
    const count = section.querySelector('[data-work-count]');
    const pageSize = Number(section.dataset.pageSize);
    const filterPanel = section.querySelector('[data-work-filters]');
    const filterToggle = section.querySelector('[data-work-filter-toggle]');
    const detail = section.querySelector('[data-work-detail]');
    const noResults = section.querySelector('[data-work-no-results]');
    const grid = section.querySelector('.work-grid');
    const gridPanels = section.querySelector('.work-panels');
    const projectData = rows.map(row => ({
      ...row.dataset,
      category: labels(row.dataset.category),
      scope: labels(row.dataset.scope),
    }));
    const collator = new Intl.Collator('id', { numeric: true, sensitivity: 'base' });
    let page = 0;
    let results = rows.map((_, index) => index);
    let selected = rows.findIndex(row => row.classList.contains('is-active'));
    let visible = [];
    let stage;
    let rowDistance = 0;
    let lastStep = -1;
    const nextSection = section.nextElementSibling || work.nextElementSibling;

    function positionThumbnail() {
      if (!detail || selected === -1) return;
      const row = rows[selected];
      const center = row.offsetTop + row.offsetHeight / 2;
      const height = gridPanels.offsetHeight;
      const limit = list.offsetHeight - height;
      gridPanels.style.setProperty('--work-thumbnail-y', Math.max(0, Math.min(limit, center - height / 2)) + 'px');
    }

    function select(index) {
      if (selected === index) {
        positionThumbnail();
        return;
      }
      if (selected !== -1) {
        rows[selected].classList.remove('is-active');
        choices[selected].setAttribute('aria-pressed', 'false');
        panels[selected].hidden = true;
      }

      selected = index;
      if (index === -1) return;
      rows[index].classList.add('is-active');
      choices[index].setAttribute('aria-pressed', 'true');
      panels[index].hidden = false;
      positionThumbnail();
    }

    const popup = detail && createProjectDetail(section, detail);

    function renderPage(resetStage = false) {
      const restartStage = resetStage && stage?.isActive;
      const start = page * pageSize;
      const end = Math.min(start + pageSize, results.length);
      visible = results.slice(start, end);
      lastStep = -1;
      popup?.close();
      select(-1);
      rows.forEach(row => { row.hidden = true; });
      visible.forEach((index, position) => {
        const row = rows[index];
        list.append(row);
        row.hidden = false;
        row.querySelector('[data-work-number]').textContent = String(start + position + 1).padStart(2, '0');
      });
      if (noResults) noResults.hidden = visible.length > 0;
      grid.hidden = visible.length === 0;
      previous.disabled = start === 0;
      next.disabled = end === results.length;
      count.textContent = end + '/' + results.length;
      select(visible[0] ?? -1);
      ScrollTrigger?.refresh();
      if (restartStage) {
        window.scrollTo({ top: stage.start + 1, behavior: 'instant' });
        ScrollTrigger.update();
      }
    }

    function movePage(direction) {
      const focused = document.activeElement;
      page += direction;
      renderPage(true);
      if (focused === previous && previous.disabled) next.focus({ preventScroll: true });
      if (focused === next && next.disabled) previous.focus({ preventScroll: true });
    }

    function sectionFits() {
      const { top, bottom } = section.getBoundingClientRect();
      return top >= -2 && bottom <= window.innerHeight + 2;
    }

    choices.forEach((choice, index) => {
      choice.addEventListener('click', () => {
        popup?.close();
        select(index);
      });
      if (popup) {
        const open = rows[index].querySelector('[data-work-open]');
        open?.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setFiltersOpen(false);
          select(index);
          popup.open(index, open);
        });
      }

      rows[index].addEventListener('pointerenter', event => {
        const focused = document.activeElement?.closest('[data-work-open]');
        const covering = stage?.isActive && stage.scroll() >= stage.start + rowDistance;
        if (event.pointerType === 'mouse' && !focused && !popup?.isOpen() && filterPanel?.hidden !== false && !covering && sectionFits()) {
          select(index);
        }
      });
    });

    function setFiltersOpen(open) {
      filterPanel.hidden = !open;
      filterToggle.setAttribute('aria-expanded', String(open));
    }

    if (filterPanel) {
      const controls = [...filterPanel.querySelectorAll('select')];
      filterToggle.addEventListener('click', () => {
        popup.close();
        setFiltersOpen(filterPanel.hidden);
      });
      filterPanel.addEventListener('change', () => {
        const [{ value: sort }, ...criteria] = controls;
        results = projectData.flatMap((data, index) => {
          const matches = criteria.every(({ name, value }) => (
            !value || (Array.isArray(data[name]) ? data[name].includes(value) : data[name] === value)
          ));
          return matches ? [index] : [];
        });
        if (sort) {
          const sign = sort === 'desc' ? -1 : 1;
          results.sort((left, right) => sign * collator.compare(projectData[left].title, projectData[right].title));
        }
        page = 0;
        renderPage(true);
      });
      document.addEventListener('pointerdown', event => {
        if (!filterPanel.hidden && !filterPanel.contains(event.target) && !filterToggle.contains(event.target)) setFiltersOpen(false);
      });
      section.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        if (!filterPanel.hidden) {
          setFiltersOpen(false);
          filterToggle.focus();
        } else {
          popup.close(true);
        }
      });
      new ResizeObserver(positionThumbnail).observe(list);
    }

    section.classList.add('is-interactive');
    section.style.setProperty('--work-slots', Math.min(rows.length, pageSize));
    pagination.hidden = false;
    previous.addEventListener('click', () => movePage(-1));
    next.addEventListener('click', () => movePage(1));
    const initial = selected;
    renderPage();
    if (initial !== -1) select(initial);

    if (gsap && ScrollTrigger && nextSection) {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        section.classList.add('has-scroll-stage');
        stage = ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: () => {
            const height = section.offsetHeight;
            const fits = height <= window.innerHeight + 2 && visible.length > 0;
            rowDistance = fits ? visible.length * gsap.utils.clamp(105, 175, window.innerHeight * .18) : 0;
            const overlap = fits ? height : 0;
            nextSection.style.setProperty('--work-section-overlap', overlap + 'px');
            return '+=' + Math.max(1, rowDistance + overlap);
          },
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: trigger => {
            if (!rowDistance || !visible.length || popup?.isOpen() || filterPanel?.hidden === false) return;
            const traveled = trigger.progress * (trigger.end - trigger.start);
            const step = Math.min(visible.length - 1, Math.floor(traveled / rowDistance * visible.length));
            if (step === lastStep) return;
            lastStep = step;
            select(visible[step]);
          },
          onLeave: () => {
            if (ScrollTrigger.isRefreshing || !rowDistance) return;
            popup?.close();
            if (filterPanel) setFiltersOpen(false);
          },
          onLeaveBack: () => {
            if (ScrollTrigger.isRefreshing || !rowDistance) return;
            popup?.close();
            if (filterPanel) setFiltersOpen(false);
          },
        });
        return () => {
          lastStep = -1;
          rowDistance = 0;
          section.classList.remove('has-scroll-stage');
          nextSection.style.removeProperty('--work-section-overlap');
          stage = undefined;
        };
      });
    }
  }

  if (!gsap || !ScrollTrigger) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const intro = work.querySelector('.work-intro-copy');
    const title = intro.querySelector('h1');
    const projects = work.querySelector('.work-projects');

    work.classList.add('has-intro-motion');
    gsap.fromTo(intro, {
      autoAlpha: 0, scale: 1.5, '--work-intro-tracking': '.13em',
    }, {
      autoAlpha: 1, scale: 1, '--work-intro-tracking': '0em',
      duration: 2.6, ease: 'sine.inOut',
    });
    gsap.to(title, {
      autoAlpha: 0, filter: 'blur(12px)', '--work-exit-tracking': '.24em',
      ease: 'sine.inOut',
      scrollTrigger: {
        trigger: projects,
        start: 'top bottom',
        end: 'top 43%',
        scrub: .25,
        refreshPriority: 1,
      },
    });
    ScrollTrigger.refresh();
    return () => work.classList.remove('has-intro-motion');
  });
  function createProjectDetail(section, detail) {
    const templates = [...section.querySelectorAll('[data-work-detail-template]')];
    const content = detail.querySelector('[data-work-detail-content]');
    const closeButton = detail.querySelector('[data-work-detail-close]');
    let opener;

    function close(restoreFocus = false) {
      if (detail.hidden) return;
      const focusedInside = detail.contains(document.activeElement);
      detail.hidden = true;
      section.classList.remove('has-project-detail');
      opener.setAttribute('aria-expanded', 'false');
      if (restoreFocus || focusedInside) opener.focus({ preventScroll: true });
    }

    function open(index, link) {
      close();
      opener = link;
      opener.setAttribute('aria-expanded', 'true');
      content.replaceChildren(templates[index].content.cloneNode(true));
      const title = content.querySelector('[data-work-detail-title]');
      title.id = detail.id + '-title';
      detail.setAttribute('aria-labelledby', title.id);
      detail.scrollTop = 0;
      detail.style.setProperty('--work-detail-offset', -section.getBoundingClientRect().top + 'px');
      detail.hidden = false;
      section.classList.add('has-project-detail');
      closeButton.focus({ preventScroll: true });

      const slides = [...content.querySelectorAll('[data-work-slide]')];
      const dots = [...content.querySelectorAll('[data-work-dot]')];
      if (slides.length < 2) return;
      let photo = 0;
      function showPhoto(next) {
        photo = (next + slides.length) % slides.length;
        slides.forEach((slide, index) => { slide.hidden = index !== photo; });
        dots.forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === photo)));
      }
      dots.forEach((dot, index) => dot.addEventListener('click', () => showPhoto(index)));
      content.querySelector('[data-work-gallery-prev]').addEventListener('click', () => showPhoto(photo - 1));
      content.querySelector('[data-work-gallery-next]').addEventListener('click', () => showPhoto(photo + 1));
    }

    closeButton.addEventListener('click', () => close(true));
    return { open, close, isOpen: () => !detail.hidden };
  }
})();
