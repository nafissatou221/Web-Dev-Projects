"use client";

import { useEffect } from "react";

const SCRIPTS = [
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
  "https://unpkg.com/lenis@1.1.13/dist/lenis.min.js",
];

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(el);
  });
}

export function LandingEffects() {
  useEffect(() => {
    let cancelled = false;

    (async () => {
      for (const src of SCRIPTS) {
        if (cancelled) return;
        try {
          await loadScript(src);
        } catch {
          return;
        }
      }
      if (cancelled) return;

      const w = window as unknown as {
        gsap?: any;
        ScrollTrigger?: any;
        Lenis?: any;
      };
      const { gsap, ScrollTrigger, Lenis } = w;
      if (!gsap || !ScrollTrigger || !Lenis) return;

      gsap.registerPlugin(ScrollTrigger);
      const root = document.getElementById("landingRoot");
      if (!root) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isMobile = window.innerWidth <= 760;
      const q = (sel: string) => root.querySelector(sel);
      const qa = (sel: string) => Array.from(root.querySelectorAll(sel)) as HTMLElement[];

      // Split words, keeping <em> and <br> intact.
      qa(".split").forEach((el) => {
        const walk = (node: Node) => {
          Array.from(node.childNodes).forEach((child) => {
            if (child.nodeType === Node.TEXT_NODE) {
              const text = child.textContent ?? "";
              const parts = text.split(/(\s+)/).filter((p) => p.length && /\S/.test(p));
              if (!parts.length) return;
              const frag = document.createDocumentFragment();
              parts.forEach((part) => {
                const span = document.createElement("span");
                span.className = "w";
                span.textContent = part;
                frag.appendChild(span);
                frag.appendChild(document.createTextNode(" "));
              });
              child.parentNode?.replaceChild(frag, child);
            } else if (child.nodeType === Node.ELEMENT_NODE && child.nodeName !== "BR") {
              walk(child);
            }
          });
        };
        walk(el);
      });

      // Faint square fields.
      qa(".sq-field").forEach((field) => {
        const count = Number(field.getAttribute("data-count") ?? 0);
        for (let i = 0; i < count; i++) {
          const sq = document.createElement("span");
          sq.className = "grid-sq";
          const col = Math.floor(Math.random() * 30);
          const row = Math.floor(Math.random() * 6);
          sq.style.left = `${col * 48 - 10}px`;
          sq.style.top = `${row * 48 + 6}px`;
          sq.style.width = "46px";
          sq.style.height = "46px";
          field.appendChild(sq);
          if (!reduced) {
            gsap.fromTo(
              sq,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 1.2,
                yoyo: true,
                repeat: -1,
                delay: Math.random() * 4,
                repeatDelay: Math.random() * 3,
                ease: "sine.inOut",
              },
            );
          }
        }
      });

      // Frosted squares over the hero.
      const coords: [number, number][] = [
        [3, 64], [3, 71], [6.5, 71], [10, 71], [3, 78], [-1, 70],
        [45.5, 76], [49, 80], [49, 76], [52.5, 76],
        [86, 58], [86, 67], [82, 76], [89.5, 76], [86, 84],
      ];
      const glass = q("#heroGlass");
      coords.forEach(([x, y], index) => {
        if (isMobile && index % 2 === 1) return;
        const el = document.createElement("span");
        el.className = "glass";
        const size = x > 40 && x < 60 ? "clamp(28px,3.4vw,44px)" : "clamp(36px,5.4vw,74px)";
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        el.style.width = size;
        el.style.aspectRatio = "1";
        glass?.appendChild(el);
      });
      if (glass && !reduced) {
        gsap.to(glass.querySelectorAll(".glass"), {
          opacity: 0.15,
          duration: 0.9,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: { each: 0.05, from: "random" },
          delay: Math.random() * 3,
          repeatRefresh: true,
        });
      }

      // Petals over the night valley.
      const petals = q("#petals");
      if (petals) {
        for (let i = 0; i < 18; i++) {
          const p = document.createElement("span");
          p.className = "petal";
          p.style.left = `${Math.random() * 100}%`;
          p.style.setProperty("--dx", `${Math.random() * 160 - 80}px`);
          p.style.animationDuration = `${9 + Math.random() * 9}s`;
          p.style.animationDelay = `${-Math.random() * 15}s`;
          p.style.transform = `scale(${0.6 + Math.random() * 0.8})`;
          petals.appendChild(p);
        }
      }

      const lenis = new Lenis({
        duration: 1.25,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time: number) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      qa('a[href^="#"]').forEach((a) => {
        a.addEventListener("click", (event) => {
          const href = a.getAttribute("href");
          if (!href || href === "#") return;
          const target = q(href);
          if (!target) return;
          event.preventDefault();
          lenis.scrollTo(target, { duration: 1.6 });
        });
      });

      function setCounters(progress: number) {
        qa(".card-ticket").forEach((card) => {
          const to = Number(card.dataset.to ?? 0);
          const dec = Number(card.dataset.dec ?? 0);
          const suf = card.dataset.suf ?? "";
          const b = card.querySelector("b");
          if (b) b.textContent = (to * progress).toFixed(dec) + suf;
        });
      }

      function activate(panel: HTMLElement) {
        qa(".panel").forEach((p) => p.classList.toggle("is-active", p === panel));
      }

      function setupScroll() {
        // Hero parallax.
        gsap.to(q("#heroTitle"), {
          yPercent: -60,
          ease: "none",
          scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
        });
        qa(".hero [data-par]").forEach((el) => {
          const amount = Number(el.dataset.par ?? 0) * 2;
          gsap.to(el, {
            y: amount,
            ease: "none",
            scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
          });
        });
        gsap.to(q(".hero-media"), {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
        });

        qa(".reveal").forEach((el) => {
          gsap.from(el, {
            opacity: 0,
            y: 16,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%" },
          });
        });

        qa(".split").forEach((el) => {
          if (el.id === "heroTitle") return;
          gsap.from(el.querySelectorAll(".w"), {
            opacity: 0,
            y: 22,
            filter: "blur(8px)",
            duration: 0.9,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 80%" },
          });
        });

        const mm = gsap.matchMedia();

        mm.add("(min-width: 901px)", () => {
          gsap.from(qa(".card-ticket"), {
            y: 40,
            opacity: 0,
            stagger: 0.08,
            scrollTrigger: { trigger: ".cards", start: "top 70%" },
          });
          const proxy = { p: 0 };
          gsap
            .timeline({
              scrollTrigger: {
                trigger: "#stats",
                start: "top top",
                end: "+=120%",
                pin: true,
                scrub: 1,
              },
            })
            .to(proxy, { p: 1, ease: "none", onUpdate: () => setCounters(proxy.p) }, 0)
            .fromTo(q("#tree"), { yPercent: 75 }, { yPercent: 6, ease: "none" }, 0);
        });

        mm.add("(max-width: 900px)", () => {
          gsap.from(qa(".card-ticket"), {
            y: 30,
            opacity: 0,
            stagger: 0.08,
            scrollTrigger: { trigger: ".cards", start: "top 85%" },
          });
          const proxy = { p: 0 };
          gsap.to(proxy, {
            p: 1,
            duration: 2,
            ease: "power2.out",
            onUpdate: () => setCounters(proxy.p),
            scrollTrigger: { trigger: ".cards", start: "top 80%" },
          });
          gsap.fromTo(
            q("#tree"),
            { yPercent: 40 },
            {
              yPercent: 0,
              ease: "none",
              scrollTrigger: { trigger: "#stats", start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        mm.add("(min-width: 761px)", () => {
          qa(".panel").forEach((panel) => {
            panel.addEventListener("mouseenter", () => activate(panel));
            panel.addEventListener("focus", () => activate(panel));
            panel.addEventListener("click", () => activate(panel));
          });
          gsap.from(qa(".panel-in"), {
            y: 120,
            opacity: 0,
            duration: 1.1,
            stagger: 0.12,
            scrollTrigger: { trigger: "#loop", start: "top 60%" },
          });
          gsap.to(q(".loop-cloud"), {
            x: 60,
            ease: "none",
            scrollTrigger: { trigger: "#loop", start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        mm.add("(max-width: 760px)", () => {
          qa(".panel").forEach((panel) => {
            gsap.from(panel.children, {
              y: 40,
              opacity: 0,
              duration: 0.9,
              stagger: 0.1,
              scrollTrigger: { trigger: panel, start: "top 85%" },
            });
          });
        });

        gsap.fromTo(
          q("#ctaImg"),
          { yPercent: -12 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: "#cta", start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );
        gsap.from(q("#ctaCard"), {
          y: 80,
          scale: 0.94,
          opacity: 0,
          filter: "blur(10px)",
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: "#cta", start: "top 60%" },
        });

        const dots = qa(".fdot");
        gsap
          .timeline({ scrollTrigger: { trigger: "#footer", start: "top 92%" } })
          .to(dots, { y: -8, duration: 0.25, stagger: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" })
          .to(dots, { attr: { cx: 27, cy: 50 }, duration: 0.45, ease: "power3.inOut" })
          .to([dots[1], dots[2]], { opacity: 0, duration: 0.1 })
          .to(q("#fMark"), { attr: { strokeDashoffset: 0 }, duration: 0.6, ease: "power3.out" }, "-=.05")
          .to(dots[0], { attr: { r: 5.5 }, duration: 0.6, ease: "back.out(3)" }, "<")
          .to(q("#fRing"), { attr: { strokeDashoffset: 0 }, duration: 0.9, ease: "power2.inOut" }, "-=.3");

        ScrollTrigger.refresh();
      }

      // Intro zoom.
      lenis.stop();
      gsap.set(qa("#heroTitle .w"), { opacity: 0, y: 24, filter: "blur(10px)" });
      gsap.set(q(".nav"), { opacity: 0, y: -16 });

      const tl = gsap.timeline({ delay: 0.25 });
      tl.fromTo(
        q("#app"),
        { scale: 0.9, borderRadius: 28 },
        {
          scale: 1,
          borderRadius: 0,
          duration: 1.4,
          ease: "expo.inOut",
          onComplete: () => {
            root.classList.remove("intro");
            gsap.set(q("#app"), { clearProps: "all" });
            q(".backdrop")?.remove();
            lenis.start();
            setupScroll();
          },
        },
      )
        .to(q(".nav"), { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=.5")
        .to(
          qa("#heroTitle .w"),
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, stagger: 0.07, ease: "power3.out" },
          "-=.7",
        )
        .fromTo(q(".cloud-l"), { x: -120, opacity: 0 }, { x: 0, opacity: 1, duration: 1.6, ease: "power3.out" }, 0.4)
        .fromTo(q(".cloud-r"), { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: 1.6, ease: "power3.out" }, 0.4)
        .fromTo(
          qa("#heroGlass .glass"),
          { opacity: 0, scale: 0.6 },
          { opacity: 0.7, scale: 1, duration: 0.6, stagger: { each: 0.05, from: "random" }, ease: "back.out(2)" },
          "-=1",
        );

      window.addEventListener("load", () => ScrollTrigger.refresh());
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
