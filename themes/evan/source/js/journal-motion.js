(function () {
  if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.documentElement.classList.add('js-motion');

  // On load: Navigation fade-in
  requestAnimationFrame(() => {
    document.querySelectorAll('.nav-fade').forEach(el => el.classList.add('is-visible'));
  });

  // On load: Featured card border trace
  const featuredCard = document.getElementById('featured-card');
  const traceRect = document.getElementById('featured-trace-rect');
  if (featuredCard && traceRect) {
    const w = featuredCard.offsetWidth;
    const h = featuredCard.offsetHeight;
    traceRect.setAttribute('width', Math.max(0, w - 1));
    traceRect.setAttribute('height', Math.max(0, h - 1));
    const perimeter = 2 * (w + h);
    traceRect.style.strokeDasharray = perimeter;
    traceRect.style.strokeDashoffset = perimeter;
    traceRect.getBoundingClientRect();
    traceRect.style.transition = 'stroke-dashoffset 600ms ease-in-out, opacity 200ms ease 600ms';
    traceRect.style.strokeDashoffset = '0';

    setTimeout(() => {
      featuredCard.classList.add('is-traced');
      traceRect.style.opacity = '0';
    }, 580);

    setTimeout(() => {
      const meta = featuredCard.querySelector('.featured-meta');
      if (meta) meta.classList.add('is-visible');
    }, 200);

    setTimeout(() => {
      const title = featuredCard.querySelector('.featured-title');
      if (title) title.classList.add('is-visible');
    }, 350);

    setTimeout(() => {
      const action = featuredCard.querySelector('.featured-action');
      if (action) action.classList.add('is-visible');
    }, 700);
  }

  // On scroll: Timeline rows and Split bands
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -10% 0px'
    });

    document.querySelectorAll('.timeline-row, .split-band').forEach(el => {
      observer.observe(el);
    });
  } else {
    document.querySelectorAll('.timeline-row, .split-band').forEach(el => {
      el.classList.add('is-revealed');
    });
  }
})();
