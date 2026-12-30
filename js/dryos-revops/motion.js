(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function initProductScreens() {
    document.querySelectorAll('[data-product-screens]').forEach((strip) => {
      const imgs = [...strip.querySelectorAll('[data-product-screen]')];
      if (!imgs.length) return;

      let settled = 0;
      let allOk = true;

      const finish = () => {
        settled += 1;
        if (settled < imgs.length) return;
        if (allOk) strip.removeAttribute('data-pending');
      };

      imgs.forEach((img) => {
        const onResult = (ok) => {
          if (!ok) allOk = false;
          finish();
        };
        if (img.complete) {
          onResult(img.naturalWidth > 0);
          return;
        }
        img.addEventListener('load', () => onResult(true), { once: true });
        img.addEventListener('error', () => onResult(false), { once: true });
      });
    });
  }

  function placeLeakLabel(root, leakSvg, label) {
    if (!leakSvg || !label) return;
    const r = root.getBoundingClientRect();
    const b = leakSvg.getBoundingClientRect();
    label.style.transform = `translate(${b.left - r.left + 2}px, ${b.top - r.top - 20}px)`;
  }

  function initHeroFlow() {
    const root = document.querySelector('[data-hero-flow]');
    if (!root) return;

    const steps = [...root.querySelectorAll('.flow-step')];
    if (steps.length < 2) return;

    const leakSvg = root.querySelector('.flow-leak');
    const leakLabel = root.querySelector('.flow-leak-label');

    if (reducedMotion) {
      root.classList.add('flow--static');
      placeLeakLabel(root, leakSvg, leakLabel);
      return;
    }

    const dot = document.createElement('span');
    dot.className = 'flow-dot';
    dot.setAttribute('aria-hidden', 'true');
    root.appendChild(dot);

    const trails = [];
    let running = false;
    const dotR = 6.5;

    const centerOf = (el) => {
      const r = root.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      return {
        x: b.left - r.left + 21,
        y: b.top - r.top + b.height * 0.35,
      };
    };

    const leaveTrail = (x, y) => {
      const t = document.createElement('span');
      t.className = 'flow-trail';
      t.setAttribute('aria-hidden', 'true');
      t.style.transform = `translate(${x - 3}px, ${y - 3}px)`;
      root.appendChild(t);
      trails.push(t);
      if (trails.length > 6) {
        const old = trails.shift();
        old.remove();
      }
      requestAnimationFrame(() => {
        t.style.opacity = '0';
      });
      setTimeout(() => t.remove(), 380);
    };

    const moveDot = (x, y, opacity = 1) => {
      dot.style.transform = `translate(${x - dotR}px, ${y - dotR}px)`;
      dot.style.opacity = String(opacity);
      leaveTrail(x, y);
    };

    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

    const animateSegment = (from, to, duration) => {
      const start = performance.now();
      return new Promise((resolve) => {
        const frame = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const k = ease(t);
          moveDot(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k);
          if (t < 1) requestAnimationFrame(frame);
          else resolve();
        };
        requestAnimationFrame(frame);
      });
    };

    const runCycle = async () => {
      if (running) return;
      running = true;
      dot.classList.add('is-active');
      root.classList.remove('is-leaking');

      const points = steps.map((step) => centerOf(step));
      moveDot(points[0].x, points[0].y);
      await wait(120);

      const mid12 = {
        x: (points[0].x + points[1].x) / 2,
        y: (points[0].y + points[1].y) / 2,
      };
      await animateSegment(points[0], mid12, 280);

      const leakEnd = leakSvg
        ? (() => {
            const r = root.getBoundingClientRect();
            const b = leakSvg.getBoundingClientRect();
            return { x: b.left - r.left + 10, y: b.bottom - r.top - 6 };
          })()
        : { x: points[0].x - 18, y: mid12.y + 42 };

      root.classList.add('is-leaking');
      placeLeakLabel(root, leakSvg, leakLabel);
      if (leakLabel) leakLabel.style.opacity = '1';
      await animateSegment(mid12, leakEnd, 360);
      for (let i = 0; i <= 4; i += 1) {
        moveDot(leakEnd.x, leakEnd.y, 1 - i / 4);
        await wait(35);
      }
      if (leakLabel) leakLabel.style.opacity = '0';
      root.classList.remove('is-leaking');
      dot.classList.remove('is-active');
      await wait(120);

      moveDot(points[1].x, points[1].y, 1);
      dot.classList.add('is-active');
      await wait(100);
      for (let i = 2; i < points.length; i += 1) {
        await animateSegment(points[i - 1], points[i], 320);
        await wait(70);
      }
      await wait(500);
      running = false;
      runCycle();
    };

    const start = () => {
      if (document.visibilityState !== 'visible') return;
      runCycle();
    };

    window.addEventListener('load', () => setTimeout(start, 200), { once: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') running = false;
    });
  }

  function initFdLinks() {
    document.querySelectorAll('[data-fd-band]').forEach((band) => {
      const cards = [...band.querySelectorAll('[data-fd-card]')];
      if (!cards.length) return;

      const links = [...document.querySelectorAll('[data-fd-link]')];
      const clear = () => cards.forEach((c) => c.classList.remove('is-highlighted'));
      const activate = (id) => {
        clear();
        const card = band.querySelector(`[data-fd-card="${id}"]`);
        if (card) card.classList.add('is-highlighted');
      };

      links.forEach((pill) => {
        const id = pill.getAttribute('data-fd-link');
        if (!id) return;
        pill.addEventListener('mouseenter', () => activate(id));
        pill.addEventListener('focus', () => activate(id));
      });
      band.addEventListener('mouseleave', clear);
    });
  }

  function initWaDemo() {
    const demos = [...document.querySelectorAll('[data-wa-demo]')];
    if (!demos.length) return;

    demos.forEach((demo) => {
      const body = demo.querySelector('.wa-demo-body');
      if (!body) return;

      const waShell = demo.querySelector('.wa-demo');
      const steps = [...body.children].filter(
        (el) => el.matches('[data-wa-msg], [data-wa-typing]')
      );

      if (reducedMotion) {
        if (waShell) waShell.classList.add('wa-demo--static');
        steps.forEach((step) => step.classList.add('is-visible'));
        return;
      }

      const reveal = async () => {
        for (const step of steps) {
          if (step.matches('[data-wa-typing]')) {
            step.classList.add('is-visible');
            step.setAttribute('aria-hidden', 'false');
            await wait(1100);
            step.classList.remove('is-visible');
            step.setAttribute('aria-hidden', 'true');
            continue;
          }
          await wait(380);
          step.classList.add('is-visible');
        }
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                io.disconnect();
                reveal();
              }
            });
          },
          { threshold: 0.15 }
        );
        io.observe(demo);
      } else {
        reveal();
      }
    });
  }

  initProductScreens();
  initHeroFlow();
  initFdLinks();
  initWaDemo();
})();