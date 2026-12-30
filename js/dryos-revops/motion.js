(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /** Mostra a faixa de telas só quando todas as imagens existirem e carregarem. */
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

  /** Hero home: ponto percorre o fluxo e “vaza” entre 01 e 02. */
  function initHeroFlow() {
    const root = document.querySelector('[data-hero-flow]');
    if (!root || reducedMotion) return;

    const steps = [...root.querySelectorAll('.flow-step')];
    if (steps.length < 2) return;

    const dot = document.createElement('span');
    dot.className = 'flow-dot';
    dot.setAttribute('aria-hidden', 'true');
    root.appendChild(dot);

    const leakSvg = root.querySelector('.flow-leak');
    let running = false;

    const centerOf = (el) => {
      const r = root.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      return {
        x: b.left - r.left + 21,
        y: b.top - r.top + b.height * 0.35,
      };
    };

    const moveDot = (x, y, opacity = 1) => {
      dot.style.transform = `translate(${x - 5}px, ${y - 5}px)`;
      dot.style.opacity = String(opacity);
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

      const points = steps.map((step) => centerOf(step));
      moveDot(points[0].x, points[0].y);
      await wait(400);

      const mid12 = {
        x: (points[0].x + points[1].x) / 2,
        y: (points[0].y + points[1].y) / 2,
      };
      await animateSegment(points[0], mid12, 520);

      const leakEnd = leakSvg
        ? (() => {
            const r = root.getBoundingClientRect();
            const b = leakSvg.getBoundingClientRect();
            return { x: b.left - r.left + 10, y: b.bottom - r.top - 6 };
          })()
        : { x: points[0].x - 18, y: mid12.y + 42 };

      await animateSegment(mid12, leakEnd, 640);
      for (let i = 0; i <= 6; i += 1) {
        moveDot(leakEnd.x, leakEnd.y, 1 - i / 6);
        await wait(55);
      }
      dot.classList.remove('is-active');
      await wait(280);

      moveDot(points[1].x, points[1].y, 1);
      await wait(160);
      for (let i = 2; i < points.length; i += 1) {
        await animateSegment(points[i - 1], points[i], 480);
        await wait(120);
      }
      await wait(700);
      running = false;
      runCycle();
    };

    const start = () => {
      if (document.visibilityState !== 'visible') return;
      runCycle();
    };

    window.addEventListener('load', start, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') running = false;
    });
  }

  /** /clinicas: conversa WhatsApp da Íris com repasse à secretária. */
  function initWaDemo() {
    const demo = document.querySelector('[data-wa-demo]');
    if (!demo) return;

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

    const startReveal = () => {
      reveal();
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              io.disconnect();
              startReveal();
            }
          });
        },
        { threshold: 0.2 }
      );
      io.observe(demo);
    } else {
      window.addEventListener('load', startReveal, { once: true });
    }
  }

  initProductScreens();
  initHeroFlow();
  initWaDemo();
})();