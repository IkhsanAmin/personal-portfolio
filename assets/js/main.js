(function () {
  "use strict";

  const html = document.documentElement;
  const stage = document.querySelector("[data-intro-stage]");
  const stickyStage = document.querySelector(".intro-stage__sticky");
  const heroTitle = document.querySelector("[data-hero-title]");
  const heroMeta = document.querySelector("[data-hero-meta]");
  const codeBg = document.querySelector(".hero__code-bg");
  const codeBase = document.querySelector("[data-code-base]");
  const codeGlow = document.querySelector("[data-code-glow]");
  const typedTarget = document.querySelector("[data-typed-target]");
  const typedText = document.querySelector("[data-typed-text]");
  const portrait = document.querySelector("[data-stage-portrait]");
  const about = document.querySelector(".about");
  const aboutLeft = document.querySelector("[data-about-left]");
  const aboutSlot = document.querySelector("[data-about-slot]");
  const aboutRight = document.querySelector("[data-about-right]");

  let introScrollTrigger = null;
  let introTimeline = null;
  let typingTimer = null;

  /* 0. Kunci tinggi stage sejak awal agar tidak pernah kolaps ke 0px */
  function lockStageDimensions() {
    if (!stage || !stickyStage) return;
    if (window.innerWidth > 900) {
      stage.style.setProperty("height", "320vh", "important");
      stickyStage.style.setProperty("position", "sticky", "important");
      stickyStage.style.setProperty("top", "0px", "important");
      stickyStage.style.setProperty("height", "100vh", "important");
    } else {
      stage.style.removeProperty("height");
      stickyStage.style.removeProperty("position");
      stickyStage.style.removeProperty("top");
      stickyStage.style.removeProperty("height");
    }
  }

  /* 1. Fallback loader jika CDN GSAP lambat/terblokir */
  function loadScriptWithFallback(urls) {
    return new Promise((resolve, reject) => {
      let i = 0;
      function tryNext() {
        if (i >= urls.length) return reject(new Error("GSAP load failed"));
        const src = urls[i++];
        const s = document.createElement("script");
        s.src = src;
        s.async = false;
        s.onload = () => resolve();
        s.onerror = () => {
          s.remove();
          tryNext();
        };
        document.head.appendChild(s);
      }
      tryNext();
    });
  }

  function ensureGsapReady() {
    if (
      typeof window.gsap !== "undefined" &&
      typeof window.ScrollTrigger !== "undefined" &&
      typeof window.ScrollToPlugin !== "undefined"
    ) {
      return Promise.resolve();
    }
    return loadScriptWithFallback([
      "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
      "https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"
    ])
      .then(() =>
        loadScriptWithFallback([
          "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
          "https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/ScrollTrigger.min.js"
        ])
      )
      .then(() =>
        loadScriptWithFallback([
          "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollToPlugin.min.js",
          "https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/ScrollToPlugin.min.js"
        ])
      );
  }

  /* 2. Entrance Hero & Efek Ketik */
  function runTypedText() {
    if (!typedTarget || !typedText) return;
    const fullText = typedTarget.getAttribute("data-typed-target") || typedText.textContent.trim();

    if (typingTimer) clearInterval(typingTimer);
    typedText.textContent = "";
    let index = 0;

    typingTimer = setInterval(() => {
      index += 1;
      typedText.textContent = fullText.slice(0, index);
      if (index >= fullText.length) {
        clearInterval(typingTimer);
        typingTimer = null;
      }
    }, 34);
  }

  function triggerHeroEntrance(replay) {
    if (replay) {
      html.classList.remove("is-loaded");
      void html.offsetWidth;
    }
    requestAnimationFrame(() => {
      html.classList.add("is-loaded");
      setTimeout(runTypedText, 380);
    });
  }

  /* 3. Background Kode & Spotlight Kursor (Full-Width 4 Kolom) */
  function initCodeBackdrop() {
    if (!codeBase || !codeGlow || !stickyStage) return;

    const col1 = [
      '@Entity(tableName = "transactions")',
      "data class LedgerEntry(",
      "    @PrimaryKey val id: String,",
      "    val walletId: String,",
      "    val amountMinor: Long,",
      "    val synced: Boolean = false",
      ")",
      "",
      "@Dao",
      "interface LedgerDao {",
      '    @Query("SELECT * FROM transactions")',
      "    fun observeAll(): Flow<List<LedgerEntry>>",
      "",
      "    @Upsert",
      "    suspend fun upsertAll(items: List<LedgerEntry>)",
      "}",
      ""
    ];

    const col2 = [
      "@Composable",
      "fun BalanceCard(total: FormattedMoney, modifier: Modifier = Modifier) {",
      "    Surface(shape = RoundedCornerShape(12.dp), modifier = modifier) {",
      "        Text(",
      "            text = total.display,",
      "            style = MaterialTheme.typography.headlineMedium",
      "        )",
      "    }",
      "}",
      "",
      "class PortfolioViewModel(private val repo: Repository) : ViewModel() {",
      "    val uiState = repo.streamProjects()",
      "        .stateIn(viewModelScope, SharingStarted.Lazily, UiState.Loading)",
      "}",
      "",
      "",
      ""
    ];

    const col3 = [
      "export function calculatePositionSize(",
      "  balance: number,",
      "  riskPct: number,",
      "  stopPips: number",
      ") {",
      "  const riskAmount = balance * (riskPct / 100);",
      "  return Number((riskAmount / Math.max(stopPips, 0.0001)).toFixed(2));",
      "}",
      "",
      "export async function syncEdgeCache<T>(key: string, fn: () => Promise<T>) {",
      '  const cache = await caches.open("v1-runtime");',
      "  const hit = await cache.match(key);",
      "  if (hit) return (await hit.json()) as T;",
      "  return fn();",
      "}",
      "",
      ""
    ];

    const col4 = [
      "sealed interface SyncResult {",
      "    data class Success(val count: Int) : SyncResult",
      "    data class Failure(val cause: Throwable) : SyncResult",
      "}",
      "",
      "suspend fun runWithRetry(times: Int = 3, block: suspend () -> Unit) {",
      "    repeat(times - 1) {",
      "        runCatching { block() }.onSuccess { return }",
      "        delay(250L)",
      "    }",
      "    block()",
      "}",
      "",
      "const observer = new IntersectionObserver((entries) => {",
      "  entries.forEach((e) => e.isIntersecting && renderFrame());",
      "});",
      ""
    ];

    const lineCount = Math.max(col1.length, col2.length, col3.length, col4.length);
    const blockLines = [];

    for (let i = 0; i < lineCount; i++) {
      const c1 = (col1[i] || "").padEnd(54, " ");
      const c2 = (col2[i] || "").padEnd(74, " ");
      const c3 = (col3[i] || "").padEnd(76, " ");
      const c4 = col4[i] || "";
      blockLines.push(`${c1}${c2}${c3}${c4}`);
    }

    const blockText = blockLines.join("\n");
    const repeated = Array.from({ length: 5 }, () => blockText).join("\n");

    codeBase.textContent = repeated;
    codeGlow.textContent = repeated;

    stickyStage.addEventListener("pointermove", (e) => {
      const rect = stickyStage.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      stickyStage.style.setProperty("--mx", `${x.toFixed(1)}%`);
      stickyStage.style.setProperty("--my", `${y.toFixed(1)}%`);
    });
  }

  /* 4. Kalkulasi Posisi Foto: Bawah Tengah Hero -> Slot Tengah About */
  function getPortraitMorphMetrics() {
    if (!stickyStage || !portrait || !aboutSlot) {
      return { dx: 0, dy: 0, scale: 1 };
    }

    const stageRect = stickyStage.getBoundingClientRect();
    const slotRect = aboutSlot.getBoundingClientRect();
    const pWidth = portrait.offsetWidth || 300;
    const pHeight = portrait.offsetHeight || 380;

    if (!slotRect.width || !stageRect.width) {
      return { dx: 0, dy: 0, scale: 1 };
    }

    const startCenterX = stageRect.width / 2;
    const startCenterY = stageRect.height - pHeight / 2;

    const endCenterX = (slotRect.left - stageRect.left) + slotRect.width / 2;
    const endCenterY = (slotRect.top - stageRect.top) + slotRect.height / 2;

    const scale = Math.min(slotRect.width / pWidth, slotRect.height / pHeight);

    return {
      dx: endCenterX - startCenterX,
      dy: endCenterY - startCenterY,
      scale: scale || 1
    };
  }

  /* 5. GSAP ScrollTrigger Morph pada Native Sticky Stage (Desktop > 900px) */
  function initIntroScrollMorph() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    if (!stage || !stickyStage || !portrait || !about) return;

    html.style.scrollBehavior = "auto";
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    const mm = gsap.matchMedia();

    mm.add("(min-width: 901px)", () => {
      lockStageDimensions();

      gsap.set(portrait, {
        xPercent: -50,
        yPercent: 0,
        x: 0,
        y: 0,
        scale: 1,
        transformOrigin: "50% 50%",
        borderRadius: "12px 12px 0px 0px"
      });
      gsap.set([aboutLeft, aboutRight], { autoAlpha: 0, y: 26 });
      gsap.set(about, { pointerEvents: "none" });

      introTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "bottom bottom",
          pin: false,
          scrub: 0.6,
          invalidateOnRefresh: true
        }
      });

      introScrollTrigger = introTimeline.scrollTrigger;

      introTimeline
        .to(heroTitle, { autoAlpha: 0, y: -44, duration: 0.65, ease: "power2.in" }, 0)
        .to(heroMeta, { autoAlpha: 0, y: 18, duration: 0.5, ease: "power2.in" }, 0)
        .to(codeBg, { opacity: 0.35, duration: 0.7, ease: "none" }, 0.1)
        .to(
          portrait,
          {
            x: () => getPortraitMorphMetrics().dx,
            y: () => getPortraitMorphMetrics().dy,
            scale: () => getPortraitMorphMetrics().scale,
            borderRadius: "12px",
            duration: 1.0,
            ease: "power2.inOut"
          },
          0.05
        )
        .set(about, { pointerEvents: "auto" }, 0.85)
        .to(aboutLeft, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, 0.85)
        .to(aboutRight, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, 0.95)
        .addLabel("about", 1.4)
        .to({}, { duration: 1.6 });

      return () => {
        introScrollTrigger = null;
        introTimeline = null;
        gsap.set([portrait, heroTitle, heroMeta, codeBg, about, aboutLeft, aboutRight], {
          clearProps: "all"
        });
      };
    });
  }

  /* 6. Smooth Anchor Navigation */
  function scrollToTarget(hash) {
    const hasGsapScroll = typeof gsap !== "undefined" && typeof ScrollToPlugin !== "undefined";

    if (!hash || hash === "#top") {
      if (hasGsapScroll) {
        gsap.to(window, { duration: 0.85, ease: "power3.inOut", scrollTo: { y: 0 } });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (hash === "#about" && introScrollTrigger && introTimeline && hasGsapScroll) {
      const targetY = introScrollTrigger.labelToScroll("about");
      gsap.to(window, {
        duration: 0.9,
        ease: "power3.inOut",
        scrollTo: { y: targetY, autoKill: false }
      });
      return;
    }

    const targetEl = document.querySelector(hash);
    if (targetEl) {
      if (hasGsapScroll) {
        gsap.to(window, {
          duration: 0.85,
          ease: "power3.inOut",
          scrollTo: { y: targetEl, offsetY: 20, autoKill: false }
        });
      } else {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  }

  /* 7. Theme Toggle, Menu Overlay & Replay Hero */
  function initNavigationAndTheme() {
    const themeBtn = document.querySelector("[data-theme-toggle]");
    const menuBtn = document.querySelector("[data-menu-toggle]");
    const menuPanel = document.querySelector("[data-menu]");

    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
        html.setAttribute("data-theme", next);
        try {
          localStorage.setItem("theme", next);
        } catch (e) {}
      });
    }

    let closeTimer = null;

    function setMenuOpen(open) {
      if (!menuBtn || !menuPanel) return;
      if (closeTimer) clearTimeout(closeTimer);

      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");

      if (open) {
        menuPanel.hidden = false;
        document.body.style.overflow = "hidden";
        requestAnimationFrame(() => menuPanel.classList.add("open"));
      } else {
        menuPanel.classList.remove("open");
        document.body.style.overflow = "";
        closeTimer = setTimeout(() => {
          menuPanel.hidden = true;
        }, 300);
      }
    }

    if (menuBtn && menuPanel) {
      menuBtn.addEventListener("click", () => {
        const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
        setMenuOpen(!isOpen);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
          setMenuOpen(false);
          menuBtn.focus();
        }
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const hash = anchor.getAttribute("href");
        if (!hash || hash.length < 2) return;
        e.preventDefault();
        setMenuOpen(false);
        history.replaceState(null, "", hash);
        scrollToTarget(hash);
      });
    });

    const replayBtn = document.querySelector("[data-replay-hero]");
    if (replayBtn) {
      replayBtn.addEventListener("click", (e) => {
        e.preventDefault();
        setMenuOpen(false);
        history.replaceState(null, "", "#top");
        scrollToTarget("#top");
        triggerHeroEntrance(true);
      });
    }
  }

  /* 8. Footer Wave Hook (Interaksi ditangani oleh initFooterShapeWaves) */
  function initFooterWave() {}

  /* 9. Footer ShapeWaves Canvas (<IKHSAN/> Cutout + Splash) — Light & Dark */
  function initFooterShapeWaves() {
    const footer = document.querySelector(".footer");
    const ghostBand =
      document.querySelector("[data-ghost-band]") || document.querySelector(".footer__ghost");
    if (!ghostBand) return;

    ghostBand.style.position = "relative";
    ghostBand.style.overflow = "hidden";

    const wrap = ghostBand.querySelector(".wrap");
    if (wrap) {
      wrap.style.position = "relative";
      wrap.style.zIndex = "1";
    }

    const ghostWord = ghostBand.querySelector(".footer__ghost-word");
    if (ghostWord) {
      ghostWord.style.setProperty("color", "transparent", "important");
      ghostWord.style.setProperty("opacity", "0", "important");
      ghostWord.style.pointerEvents = "none";
    }

    let canvas = (footer || ghostBand).querySelector("[data-shape-waves]");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "footer__waves";
      canvas.setAttribute("data-shape-waves", "");
      canvas.setAttribute("aria-hidden", "true");
    }
    if (canvas.parentElement !== ghostBand) {
      ghostBand.prepend(canvas);
    }

    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.zIndex = "0";
    canvas.style.pointerEvents = "none";

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cfg = {
      text: "<IKHSAN/>",
      fontFamily: '"Archivo", "Plus Jakarta Sans", system-ui, sans-serif',
      fontWeight: 900,
      cellSize: 8,
      dotSize: 0.78,
      speed: 1,
      fade: 0.22,
      splashRadius: 155,
      splashStrength: 0.48,
      glow: 0.35,
      introDuration: 1.6
    };

    function getWaveTheme() {
      const isDark = html.getAttribute("data-theme") === "dark";
      return isDark
        ? {
            bgColor: "#120f17",
            baseRgb: [158, 158, 166],
            hoverRgb: [255, 255, 255],
            glowRgb: "255, 255, 255",
            glowAlpha: 0.14,
            brightness: 0.56
          }
        : {
            bgColor: "#f3f4f7",
            baseRgb: [148, 154, 166],
            hoverRgb: [18, 18, 22],
            glowRgb: "18, 18, 22",
            glowAlpha: 0.06,
            brightness: 0.48
          };
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let cells = [];
    let rafId = null;
    let isVisible = true;
    let startTime = performance.now();
    let introStart = null;
    let introDone = false;

    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: 0, targetActive: 0 };
    const ripples = [];

    function buildGrid() {
      const rect = ghostBand.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width || window.innerWidth));
      height = Math.max(1, Math.floor(rect.height || 260));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cfg.cellSize);
      rows = Math.ceil(height / cfg.cellSize);

      // Offscreen canvas untuk negative-space cutout <IKHSAN/>
      const maskCanvas = document.createElement("canvas");
      maskCanvas.width = width;
      maskCanvas.height = height;
      const mCtx = maskCanvas.getContext("2d");

      const maxTextWidth = Math.min(width * 0.84, 1180);
      let fontSize = Math.min(height * 0.66, 190);
      mCtx.font = `${cfg.fontWeight} ${fontSize}px ${cfg.fontFamily}`;
      const measuredWidth = mCtx.measureText(cfg.text).width || 1;
      if (measuredWidth > maxTextWidth) {
        fontSize = fontSize * (maxTextWidth / measuredWidth);
      }

      mCtx.fillStyle = "#ffffff";
      mCtx.font = `${cfg.fontWeight} ${fontSize}px ${cfg.fontFamily}`;
      mCtx.textAlign = "center";
      mCtx.textBaseline = "middle";
      mCtx.fillText(cfg.text, width / 2, height * 0.52);

      const imgData = mCtx.getImageData(0, 0, width, height).data;
      const half = cfg.cellSize * 0.5;
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const maxDist = Math.hypot(centerX, centerY) || 1;

      cells = new Array(cols * rows);
      let idx = 0;

      for (let r = 0; r < rows; r++) {
        const cy = r * cfg.cellSize + half;
        const py = Math.min(height - 1, Math.max(0, Math.floor(cy)));
        const ny = (cy - centerY) / (height * 0.5);

        for (let c = 0; c < cols; c++) {
          const cx = c * cfg.cellSize + half;
          const px = Math.min(width - 1, Math.max(0, Math.floor(cx)));
          const nx = ((cx - centerX) / (width * 0.5)) * 0.72;

          const alpha = imgData[(py * width + px) * 4 + 3] / 255;
          const textCutout = alpha > 0.18 ? 0 : 1 - alpha;

          const edgeDist = Math.max(Math.abs(nx), Math.abs(ny));
          const edgeFade =
            edgeDist <= 1 - cfg.fade
              ? 1
              : Math.max(0, 1 - (edgeDist - (1 - cfg.fade)) / cfg.fade);

          const hash = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453);
          const shape = Math.floor((hash % 1) * 3);
          const radialNorm = Math.hypot(cx - centerX, cy - centerY) / maxDist;

          cells[idx++] = {
            cx,
            cy,
            c,
            r,
            shape,
            mask: textCutout * (0.35 + 0.65 * edgeFade),
            radialNorm
          };
        }
      }
    }

    function drawShape(shape, x, y, radius) {
      if (radius <= 0.25) return;
      if (shape === 0) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === 1) {
        const d = radius * 1.75;
        ctx.fillRect(x - d * 0.5, y - d * 0.5, d, d);
      } else {
        const r = radius * 1.18;
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r * 0.88, y + r * 0.65);
        ctx.lineTo(x - r * 0.88, y + r * 0.65);
        ctx.closePath();
        ctx.fill();
      }
    }

    function render(now) {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const theme = getWaveTheme();
      const t = ((now - startTime) / 1000) * cfg.speed;

      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;
      pointer.active += (pointer.targetActive - pointer.active) * 0.1;

      let introProg = 1;
      if (!introDone) {
        if (introStart === null) introStart = now;
        const raw = Math.min(1, (now - introStart) / (cfg.introDuration * 1000));
        introProg = 1 - Math.pow(1 - raw, 3);
        if (raw >= 1) introDone = true;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += 0.016;
        if (ripples[i].age > 1.1) ripples.splice(i, 1);
      }

      ctx.fillStyle = theme.bgColor;
      ctx.fillRect(0, 0, width, height);

      if (pointer.active > 0.02 && cfg.glow > 0) {
        const g = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          cfg.splashRadius * 1.35
        );
        g.addColorStop(0, `rgba(${theme.glowRgb}, ${theme.glowAlpha * cfg.glow * pointer.active})`);
        g.addColorStop(1, `rgba(${theme.glowRgb}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      const maxBaseR = cfg.cellSize * 0.5 * cfg.dotSize;
      const rSqLimit = cfg.splashRadius * cfg.splashRadius;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (cell.mask <= 0.02) continue;

        const cellIntro = Math.min(1, Math.max(0, (introProg * 1.25 - cell.radialNorm) * 4));
        if (cellIntro <= 0.01) continue;

        const wx = cell.c * 0.085;
        const wy = cell.r * 0.085;
        const w1 = Math.sin(wx + t * 0.85) * Math.cos(wy - t * 0.65);
        const w2 = Math.sin((wx + wy) * 0.7 - t * 0.55);
        const w3 = Math.cos(wx * 1.6 - wy * 1.2 + t * 0.4);
        const wave = ((w1 * 0.5 + w2 * 0.3 + w3 * 0.2) + 1) * 0.5;

        let hoverBoost = 0;
        if (pointer.active > 0.01) {
          const dx = cell.cx - pointer.x;
          const dy = cell.cy - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < rSqLimit) {
            const distNorm = 1 - Math.sqrt(dSq) / cfg.splashRadius;
            hoverBoost = distNorm * distNorm * pointer.active;
          }
        }

        for (let k = 0; k < ripples.length; k++) {
          const rp = ripples[k];
          const d = Math.hypot(cell.cx - rp.x, cell.cy - rp.y);
          const ringRadius = rp.age * 420;
          const band = Math.abs(d - ringRadius);
          if (band < 52) {
            hoverBoost = Math.min(1, hoverBoost + (1 - band / 52) * (1 - rp.age) * 0.9);
          }
        }

        const intensity = Math.min(
          1,
          (0.24 + wave * 0.76) * theme.brightness * 1.55 + hoverBoost * cfg.splashStrength * 1.6
        );
        const radius = maxBaseR * (0.34 + wave * 0.66 + hoverBoost * 0.42) * cell.mask * cellIntro;

        const rCol = Math.round(
          theme.baseRgb[0] + (theme.hoverRgb[0] - theme.baseRgb[0]) * hoverBoost
        );
        const gCol = Math.round(
          theme.baseRgb[1] + (theme.hoverRgb[1] - theme.baseRgb[1]) * hoverBoost
        );
        const bCol = Math.round(
          theme.baseRgb[2] + (theme.hoverRgb[2] - theme.baseRgb[2]) * hoverBoost
        );

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${Math.min(0.95, intensity * cell.mask * cellIntro).toFixed(3)})`;
        drawShape(cell.shape, cell.cx, cell.cy, radius);
      }

      rafId = requestAnimationFrame(render);
    }

    ghostBand.addEventListener("pointermove", (e) => {
      const rect = ghostBand.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      pointer.targetActive = 1;
    });

    ghostBand.addEventListener("pointerleave", () => {
      pointer.targetActive = 0;
    });

    ghostBand.addEventListener("pointerdown", (e) => {
      const rect = ghostBand.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        age: 0
      });
    });

    buildGrid();
    rafId = requestAnimationFrame(render);

    if ("ResizeObserver" in window) {
      new ResizeObserver(buildGrid).observe(ghostBand);
    } else {
      window.addEventListener("resize", buildGrid);
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              if (!introDone) introStart = null;
              if (!rafId) rafId = requestAnimationFrame(render);
            }
          });
        },
        { threshold: 0.01 }
      );
      observer.observe(ghostBand);
    }
  }

  /* 10. Contact Form & Copy Email */
  function initContactActions() {
    const copyBtn = document.querySelector("[data-copy]");
    const copyLabel = document.querySelector("[data-copy-label]");

    if (copyBtn && copyLabel) {
      copyBtn.addEventListener("click", async () => {
        const target = copyBtn.getAttribute("data-copy-target") || "";
        try {
          await navigator.clipboard.writeText(target);
          copyLabel.textContent = "Copied";
          setTimeout(() => {
            copyLabel.textContent = "Copy";
          }, 2000);
        } catch (e) {
          copyLabel.textContent = "Failed";
        }
      });
    }

    const form = document.querySelector(".form");
    if (!form) return;

    function setFieldError(id, message) {
      const errorEl = form.querySelector(`[data-error-for="${id}"]`);
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = !message;
      }
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = form.name.value.trim();
      const emailVal = form.email.value.trim();
      const msgVal = form.message.value.trim();

      let valid = true;
      setFieldError("f-name", nameVal ? "" : "Please enter your name.");
      if (!nameVal) valid = false;

      const validEmail = emailVal && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      setFieldError("f-email", validEmail ? "" : "Please enter a valid email address.");
      if (!validEmail) valid = false;

      setFieldError("f-msg", msgVal ? "" : "Please write a short message.");
      if (!msgVal) valid = false;

      if (!valid) return;

      const recipient = form.getAttribute("data-mailto") || "ikhsan@example.com";
      const subject = encodeURIComponent(`Portfolio inquiry from ${nameVal}`);
      const body = encodeURIComponent(`From: ${nameVal} (${emailVal})\n\n${msgVal}`);
      window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    });
  }

  /* 11. Boot Sequence */
  window.addEventListener("DOMContentLoaded", () => {
    lockStageDimensions();
    window.addEventListener("resize", lockStageDimensions);
    triggerHeroEntrance(false);
    initCodeBackdrop();
    initNavigationAndTheme();
    initContactActions();
    initFooterShapeWaves();

    ensureGsapReady()
      .then(() => {
        initIntroScrollMorph();
        initFooterWave();
        ScrollTrigger.refresh();
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(() => {
            ScrollTrigger.refresh();
          });
        }
        if (window.location.hash && window.location.hash !== "#top") {
          setTimeout(() => scrollToTarget(window.location.hash), 60);
        } else {
          window.scrollTo(0, 0);
        }
      })
      .catch((err) => {
        console.error("GSAP gagal dimuat:", err);
      });
  });
})();