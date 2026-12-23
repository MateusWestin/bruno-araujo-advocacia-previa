// Links do WhatsApp: a mensagem fica no atributo data-zap de cada botão
const ZAP = 'https://wa.me/5511972900521';
document.querySelectorAll('[data-zap]').forEach((a) => {
  a.href = `${ZAP}?text=${encodeURIComponent(a.dataset.zap)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});

// Sem GSAP ou com "reduzir movimento", a página fica inteira e parada
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const desfazer = [];

    // Títulos, palavra por palavra (mantém o trecho em <em>)
    const separar = (el) => {
      const original = el.innerHTML;
      const cortar = (no) => {
        if (no.nodeType !== Node.TEXT_NODE) { [...no.childNodes].forEach(cortar); return; }
        no.replaceWith(...no.textContent.split(/(\s+)/).filter(Boolean).map((parte) => {
          if (!parte.trim()) return ' ';
          const fora = document.createElement('span');
          const dentro = document.createElement('span');
          fora.className = 'p';
          dentro.textContent = parte;
          fora.append(dentro);
          return fora;
        }));
      };
      [...el.childNodes].forEach(cortar);
      desfazer.push(() => { el.innerHTML = original; });
      return el.querySelectorAll('.p > span');
    };

    // Abertura: título e foto entram juntos
    const abertura = gsap.timeline({ defaults: { ease: 'power4.out' } });
    abertura
      .from(separar(document.querySelector('h1')), { yPercent: 110, duration: 0.9, stagger: 0.06 })
      .fromTo('[data-cortina]', { clipPath: 'inset(0% 0% 0% 100%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.1)
      .from('[data-cortina] img', { scale: 1.15, duration: 2, ease: 'power3.out' }, 0.1);

    gsap.utils.toArray('h2[data-palavras]').forEach((h) => {
      gsap.from(separar(h), {
        yPercent: 110, duration: 0.8, stagger: 0.05, ease: 'power4.out',
        scrollTrigger: { trigger: h, start: 'top 85%', once: true },
      });
    });

    // Cartões viram como cartas
    gsap.set('.carta', { rotationY: -100, transformOrigin: '0% 50%', autoAlpha: 0 });
    ScrollTrigger.batch('.carta', {
      start: 'top 88%', once: true,
      onEnter: (lote) => gsap.to(lote, {
        rotationY: 0, autoAlpha: 1, duration: 1, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity,visibility',
      }),
    });

    // Números contam do zero
    gsap.utils.toArray('[data-conta]').forEach((el) => {
      const fim = Number(el.dataset.conta);
      const n = { v: 0 };
      el.textContent = 0;
      desfazer.push(() => { el.textContent = fim; });
      gsap.to(n, {
        v: fim, duration: fim > 10 ? 2 : 1.4, delay: 0.5, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(n.v); },
        scrollTrigger: { trigger: el, start: 'bottom bottom', once: true },
      });
    });

    // Profundidade nas fotos grandes
    gsap.utils.toArray('[data-profundidade]').forEach((quadro) => {
      gsap.fromTo(quadro.querySelector('img'), { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: quadro, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    // Faixa: anda sozinha e acelera com a rolagem
    const trilho = document.querySelector('.faixa__trilho');
    const base = [...trilho.children];
    const copias = [1, 2, 3].flatMap(() => base.map((s) => s.cloneNode(true)));
    trilho.append(...copias);
    const andar = gsap.to(trilho, { xPercent: -25, duration: 26, ease: 'none', repeat: -1 });
    const calma = gsap.to(andar, { timeScale: 1, duration: 1.2, ease: 'power2.out', paused: true });
    ScrollTrigger.create({
      trigger: '.faixa', start: 'top bottom', end: 'bottom top',
      onUpdate: (st) => {
        andar.timeScale(gsap.utils.clamp(1, 7, 1 + Math.abs(st.getVelocity()) / 350));
        calma.invalidate().restart();
      },
    });
    desfazer.push(() => copias.forEach((c) => c.remove()));

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => desfazer.forEach((f) => f());
  });
}

document.documentElement.classList.remove('espera');
