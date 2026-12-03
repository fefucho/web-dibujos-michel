// Animaciones e interacciones del sitio.
// Se inicializa en cada navegación (astro:page-load) y se limpia al cambiar de página.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import EmblaCarousel from 'embla-carousel';

gsap.registerPlugin(ScrollTrigger, Flip);

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel) as NodeListOf<T>);

let ctx: gsap.Context | null = null;
let cleanups: Array<() => void> = [];

// ---------- Entradas ----------
function intro() {
  const vh = innerHeight;

  $$('[data-split]').forEach((title) => {
    gsap.fromTo(
      $$('.line-inner', title),
      { yPercent: 105, autoAlpha: 1 },
      { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.09, clearProps: 'transform' },
    );
  });

  $$('[data-reveal]').forEach((el) => {
    const visible = el.getBoundingClientRect().top < vh;
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        delay: visible ? Number(el.dataset.delay ?? 0) * 0.5 : 0,
        scrollTrigger: visible ? undefined : { trigger: el, start: 'top 90%', once: true },
      },
    );
  });

  const staggered = $$('[data-stagger] > *, [data-grid] > *');
  if (staggered.length) {
    gsap.set(staggered, { autoAlpha: 0, y: 30 });
    ScrollTrigger.batch(staggered, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.05, overwrite: true }),
    });
  }

  $$<SVGPathElement>('[data-draw]').forEach((path) => {
    const len = path.getTotalLength();
    gsap.fromTo(
      path,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', delay: 0.3 },
    );
  });

  // Imágenes flotantes del inicio: entrada, parallax con el mouse y con el scroll
  const floats = $$('[data-depth]');
  if (floats.length) {
    gsap.from(floats, { autoAlpha: 0, scale: 0.8, y: 50, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.2 });
    floats.forEach((el) => {
      const depth = Number(el.dataset.depth);
      gsap.to(el, {
        y: -180 * depth,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: true },
      });
    });
    if (finePointer()) {
      const movers = floats.map((el) => ({
        depth: Number(el.dataset.depth),
        x: gsap.quickTo(el, 'xPercent', { duration: 1.2, ease: 'power3.out' }),
        r: gsap.quickTo(el, 'rotation', { duration: 1.2, ease: 'power3.out' }),
      }));
      const onMove = (e: MouseEvent) => {
        const nx = e.clientX / innerWidth - 0.5;
        movers.forEach((m) => {
          m.x(nx * 30 * m.depth);
          m.r(nx * 6 * m.depth);
        });
      };
      addEventListener('mousemove', onMove);
      cleanups.push(() => removeEventListener('mousemove', onMove));
    }
  }
}

// ---------- Carrusel ----------
function carousels() {
  $$('[data-carousel]').forEach((root) => {
    const viewport = root.querySelector<HTMLElement>('[data-carousel-viewport]');
    if (!viewport) return;
    const embla = EmblaCarousel(viewport, { align: 'start', containScroll: 'trimSnaps', skipSnaps: true });
    const prev = root.querySelector<HTMLButtonElement>('[data-carousel-prev]');
    const next = root.querySelector<HTMLButtonElement>('[data-carousel-next]');
    const current = root.querySelector<HTMLElement>('[data-carousel-current]');
    const progress = root.querySelector<HTMLElement>('[data-carousel-progress]');

    const onSelect = () => {
      if (current) current.textContent = String(embla.selectedScrollSnap() + 1).padStart(2, '0');
      if (prev) prev.disabled = !embla.canScrollPrev();
      if (next) next.disabled = !embla.canScrollNext();
    };
    const onScroll = () => {
      const p = Math.max(0, Math.min(1, embla.scrollProgress()));
      if (progress) progress.style.transform = `scaleX(${0.08 + p * 0.92})`;
    };
    prev?.addEventListener('click', () => embla.scrollPrev());
    next?.addEventListener('click', () => embla.scrollNext());
    embla.on('select', onSelect).on('reInit', onSelect).on('scroll', onScroll).on('reInit', onScroll);
    onSelect();
    onScroll();
    cleanups.push(() => embla.destroy());
  });
}

// ---------- Filtros del archivo ----------
function feeds() {
  $$('[data-feed]').forEach((feed) => {
    const items = $$('[data-item]', feed);
    const count = feed.querySelector<HTMLElement>('[data-count]');
    const empty = feed.querySelector<HTMLElement>('[data-empty]');
    const groups = $$('[data-filter-group]', feed);
    const params = new URLSearchParams(location.search);
    const state: Record<string, string> = {};

    groups.forEach((g) => {
      const key = g.dataset.filterGroup!;
      const wanted = params.get(key) ?? '';
      const exists = $$('[data-value]', g).some((b) => b.dataset.value === wanted);
      state[key] = exists ? wanted : '';
    });

    const matches = (el: HTMLElement) =>
      (!state.artista || (el.dataset.artistas ?? '').split(' ').includes(state.artista)) &&
      (!state.tipo || el.dataset.tipo === state.tipo);

    const syncUI = () => {
      groups.forEach((g) => {
        $$('[data-value]', g).forEach((b) =>
          b.setAttribute('aria-pressed', String(b.dataset.value === state[g.dataset.filterGroup!])),
        );
      });
      const n = items.filter(matches).length;
      if (count) count.textContent = String(n);
      if (empty) empty.hidden = n > 0;
    };

    let running: gsap.core.Timeline | null = null;

    const apply = (animate: boolean) => {
      if (animate && !reduceMotion()) {
        // Si había una transición a medias, la terminamos antes de medir de nuevo.
        running?.progress(1).kill();
        gsap.killTweensOf(items);
        gsap.set(items, { clearProps: 'transform,translate,rotate,scale' });
        gsap.set(items, { autoAlpha: 1 });
        const flipState = Flip.getState(items);
        items.forEach((el) => (el.style.display = matches(el) ? '' : 'none'));
        running = Flip.from(flipState, {
          duration: 0.6,
          ease: 'power3.inOut',
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.15 }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.3 }),
          onComplete: () => {
            gsap.set(items, { clearProps: 'transform,translate,rotate,scale,width,height' });
            ScrollTrigger.refresh();
          },
        });
      } else {
        items.forEach((el) => (el.style.display = matches(el) ? '' : 'none'));
      }
      syncUI();
    };

    groups.forEach((g) => {
      g.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-value]');
        if (!btn) return;
        state[g.dataset.filterGroup!] = btn.dataset.value ?? '';
        const url = new URL(location.href);
        Object.entries(state).forEach(([k, v]) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k)));
        history.replaceState(history.state, '', url);
        apply(true);
      });
    });

    apply(false);
  });
}

// ---------- Menú móvil ----------
function menu() {
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
  const panel = document.querySelector<HTMLElement>('[data-menu]');
  if (!btn || !panel) return;
  const label = btn.querySelector('.visually-hidden');
  const setOpen = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
    panel.hidden = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open && !reduceMotion()) {
      gsap.fromTo(panel, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'expo.out' });
      gsap.fromTo($$('a', panel), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.06, duration: 0.7, ease: 'expo.out', delay: 0.1 });
    }
  };
  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
  addEventListener('keydown', onKey);
  cleanups.push(() => {
    removeEventListener('keydown', onKey);
    document.documentElement.style.overflow = '';
  });
}

// ---------- Formulario de contacto ----------
function contactForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const servicio = form.querySelector<HTMLSelectElement>('[data-servicio]');
  const pre = new URLSearchParams(location.search).get('servicio');
  if (servicio && pre && [...servicio.options].some((o) => o.value === pre)) servicio.value = pre;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data.botcheck) return;
    const key = form.dataset.key;
    const etiquetas = (name: string) => {
      const sel = form.querySelector<HTMLSelectElement>(`select[name="${name}"]`);
      return sel?.selectedOptions[0]?.textContent ?? data[name];
    };
    const resumen = `Servicio: ${etiquetas('servicio')}\nArtista: ${etiquetas('artista')}\n\n${data.mensaje}\n\n— ${data.nombre} (${data.email})`;

    if (!key) {
      // Sin clave de Web3Forms: abrimos el correo del visitante con el mensaje armado.
      const href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(resumen)}`;
      location.href = href;
      status.textContent = 'Abrimos tu programa de correo con el mensaje listo para enviar.';
      return;
    }

    status.textContent = 'Enviando…';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: data.subject,
          from_name: data.nombre,
          email: data.email,
          servicio: etiquetas('servicio'),
          artista: etiquetas('artista'),
          message: data.mensaje,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      form.reset();
      status.textContent = '¡Gracias! Recibimos tu mensaje y te respondemos pronto.';
    } catch {
      status.textContent = `No pudimos enviarlo. Escribinos directo a ${form.dataset.email}.`;
    }
  });
}

// ---------- Cabecera que se esconde al bajar ----------
let lastY = 0;
addEventListener(
  'scroll',
  () => {
    const header = document.querySelector<HTMLElement>('[data-header]');
    const y = scrollY;
    const menuOpen = document.querySelector('[data-menu-btn]')?.getAttribute('aria-expanded') === 'true';
    if (header) {
      header.toggleAttribute('data-hidden', y > 240 && y > lastY && !menuOpen);
      header.toggleAttribute('data-scrolled', y > 20);
    }
    lastY = y;
  },
  { passive: true },
);

// ---------- Ciclo de vida con el router de Astro ----------
function init() {
  document.documentElement.dataset.motion = reduceMotion() ? 'off' : 'on';
  ctx = gsap.context(() => {
    if (!reduceMotion()) intro();
  });
  carousels();
  feeds();
  menu();
  contactForm();
}

function teardown() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  ctx?.revert();
  ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
}

document.addEventListener('astro:after-swap', () => {
  document.documentElement.dataset.motion = reduceMotion() ? 'off' : 'on';
  teardown();
});
document.addEventListener('astro:page-load', init);
