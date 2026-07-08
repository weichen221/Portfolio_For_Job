import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowUpRight, Github } from "lucide-react";

// ─── PROJECT DATA ─────────────────────────────────────────────────────────────

const PROJECTS = [
  {
    id: "01",
    title: "PEDRÓGÃO\nREBURN",
    chinese: "山火与再燃空间探索",
    category: "REMOTE SENSING · EARTH ENGINE",
    year: "2024",
    description:
      "Interactive environmental and geospatial analysis using Google Earth Engine and satellite remote sensing. Maps wildfire burn scars, NDVI vegetation recovery indices, and spatial patterns of re-ignition risk across the Pedrógão Grande fire corridor.",
    tools: ["Google Earth Engine", "GEE JavaScript API", "Remote Sensing", "NDVI Analysis"],
    url: "https://exalted-country-485019-c8.projects.earthengine.app/view/pedrogao-reburn",
    coords: "39.9156°N · 8.1987°W · Portugal",
    image:
      "https://images.unsplash.com/photo-1607117982551-086ef53ea2cc?w=1400&h=1050&fit=crop&auto=format",
    imageAlt: "Aerial view of burned and green forest areas",
    tint: "rgba(160, 70, 28, 0.45)",
    infoSide: "left" as const,
    github: null as string | null,
  },
  {
    id: "02",
    title: "GEMMAP",
    chinese: "伦敦隐秘文化遗产探索",
    category: "URBAN DATA · CULTURAL HERITAGE",
    year: "2024",
    description:
      "Interactive urban data story uncovering London's hidden cultural and heritage spaces beyond guidebooks. Surfaces overlooked histories and spatial narratives embedded in the city's lesser-known archives and built environment.",
    tools: ["Urban Data Story", "Interactive Mapping", "Cultural Heritage GIS", "London"],
    url: "https://helena-max-del.github.io/casa0028data-stories/",
    coords: "51.5074°N · 0.1278°W · London",
    image:
      "https://images.unsplash.com/photo-1610831305706-9ef90bef10b1?w=1400&h=1050&fit=crop&auto=format",
    imageAlt: "Aerial view of London city buildings and streets",
    tint: "rgba(35, 75, 140, 0.4)",
    infoSide: "right" as const,
    github: null as string | null,
  },
  {
    id: "03",
    title: "UK FLOOD\nEXPLORER",
    chinese: "英国洪水与住房暴露探索",
    category: "D3.JS · MAPBOX · GIS",
    year: "2024",
    description:
      "Interactive data story exploring flood events, seasonal patterns, housing exposure and urban vulnerability across Britain. Built with D3.js, Mapbox GL and GIS pipelines to visualise risk surfaces across UK floodplain networks.",
    tools: ["D3.js", "Mapbox GL JS", "GIS Analysis", "Flood Risk Modelling"],
    url: "https://levine-l.github.io/flood_visualisation/",
    coords: "52.4862°N · 1.8904°W · England",
    image:
      "https://images.unsplash.com/photo-1639088654012-2b98f23b1e22?w=1400&h=1050&fit=crop&auto=format",
    imageAlt: "Aerial view of city with river running through it",
    tint: "rgba(18, 95, 155, 0.42)",
    infoSide: "left" as const,
    github: "https://github.com/Levine-l/flood_visualisation" as string | null,
  },
] as const;

type Project = (typeof PROJECTS)[number];

// ─── HOOKS ────────────────────────────────────────────────────────────────────

function useInView(threshold = 0.08) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

// ─── GRAIN OVERLAY ────────────────────────────────────────────────────────────

function Grain() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 pointer-events-none z-[2] opacity-[0.038]"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundSize: "200px 200px",
      }}
    />
  );
}

// ─── COORDINATE GRID ──────────────────────────────────────────────────────────

function CoordGrid() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 pointer-events-none z-0"
      style={{
        backgroundImage: `
          linear-gradient(rgba(232,227,214,0.017) 1px, transparent 1px),
          linear-gradient(90deg, rgba(232,227,214,0.017) 1px, transparent 1px)
        `,
        backgroundSize: "80px 80px",
      }}
    />
  );
}

// ─── CURSOR ───────────────────────────────────────────────────────────────────

function Cursor({ x, y, visible, lat, lng }: {
  x: number; y: number; visible: boolean; lat: string; lng: string;
}) {
  return (
    <div
      aria-hidden
      className="fixed top-0 left-0 pointer-events-none z-[9999]"
      style={{
        transform: `translate(${x - 10}px, ${y - 10}px)`,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.3s",
      }}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <line x1="10" y1="0" x2="10" y2="7.5" stroke="#8baa94" strokeWidth="0.9" />
        <line x1="10" y1="12.5" x2="10" y2="20" stroke="#8baa94" strokeWidth="0.9" />
        <line x1="0" y1="10" x2="7.5" y2="10" stroke="#8baa94" strokeWidth="0.9" />
        <line x1="12.5" y1="10" x2="20" y2="10" stroke="#8baa94" strokeWidth="0.9" />
        <circle cx="10" cy="10" r="1.6" stroke="#8baa94" strokeWidth="0.9" />
      </svg>
      <div
        className="absolute top-6 left-4 font-mono text-[7px] leading-[1.5] whitespace-nowrap"
        style={{ color: "rgba(139,170,148,0.6)", letterSpacing: "0.05em" }}
      >
        {lat}
        <br />
        {lng}
      </div>
    </div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────

function Nav({ scrolled, lat, lng }: { scrolled: boolean; lat: string; lng: string }) {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-500"
      style={{
        borderBottom: "1px solid rgba(232,227,214,0.045)",
        background: scrolled ? "rgba(6,6,10,0.88)" : "transparent",
        backdropFilter: scrolled ? "blur(18px)" : "none",
      }}
    >
      <div className="flex items-center justify-between px-8 md:px-14 py-[18px]">
        <div className="flex items-baseline gap-3">
          <span
            className="font-fraunces text-sm tracking-[0.2em] text-foreground"
            style={{ fontVariationSettings: "'opsz' 20, 'wght' 400" }}
          >
            WEI CHEN
          </span>
          <span className="font-chinese text-[9.5px] tracking-wider" style={{ color: "rgba(232,227,214,0.26)" }}>
            陈薇
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1.5 font-mono text-[8.5px] tracking-widest" style={{ color: "rgba(232,227,214,0.18)" }}>
          {lat}
          <span style={{ color: "#8baa94", margin: "0 5px" }}>·</span>
          {lng}
        </div>

        <div className="flex items-center gap-7">
          {["WORK", "ABOUT"].map((label) => (
            <button
              key={label}
              onClick={() => go(label.toLowerCase())}
              className="font-mono text-[8.5px] tracking-widest transition-colors duration-200"
              style={{ color: "rgba(232,227,214,0.36)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#8baa94")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(232,227,214,0.36)")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

// ─── LINE REVEAL ANIMATION ────────────────────────────────────────────────────
// Each line slides up from overflow:hidden container

function LineReveal({
  children,
  visible,
  delay = 0,
  className = "",
  style: extraStyle = {},
}: {
  children: React.ReactNode;
  visible: boolean;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span className={`inline-block ${className}`} style={{ overflow: "hidden", ...extraStyle }}>
      <span
        style={{
          display: "inline-block",
          transform: visible ? "translateY(0)" : "translateY(110%)",
          transition: "transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)",
          transitionDelay: `${delay}ms`,
        }}
      >
        {children}
      </span>
    </span>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────

function Hero({ visible }: { visible: boolean }) {
  const [scrollHover, setScrollHover] = useState(false);

  const titleLines = [
    { text: "SPATIAL DATA,", delay: 180 },
    { text: "URBAN SYSTEMS,", delay: 260 },
    { text: "AND INTERACTIVE", delay: 340 },
    { text: "DIGITAL EXPERIENCES.", delay: 420 },
  ];

  return (
    <section
      className="relative min-h-screen flex flex-col px-8 md:px-14 overflow-hidden z-10"
      style={{
        background:
          "radial-gradient(ellipse 75% 55% at 50% 108%, rgba(139,170,148,0.055), transparent 68%)",
      }}
    >
      {/* Structural accent lines */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[41%] inset-x-0" style={{ height: "1px", background: "rgba(232,227,214,0.038)" }} />
        <div className="absolute bottom-[20%] inset-x-0" style={{ height: "1px", background: "rgba(232,227,214,0.025)" }} />
        <div className="absolute inset-y-0 left-[26%] hidden lg:block" style={{ width: "1px", background: "rgba(232,227,214,0.025)" }} />
        <div className="absolute inset-y-0 right-[18%] hidden xl:block" style={{ width: "1px", background: "rgba(232,227,214,0.018)" }} />
      </div>

      {/* Top-left coordinate mark */}
      <div
        className="absolute top-24 left-8 md:left-14 pt-5"
        style={{ opacity: visible ? 1 : 0, transition: "opacity 1s 0.5s" }}
      >
        <div className="flex">
          <div style={{ width: "10px", height: "1px", background: "rgba(139,170,148,0.5)", alignSelf: "flex-end" }} />
          <div style={{ width: "1px", height: "10px", background: "rgba(139,170,148,0.5)" }} />
        </div>
        <p className="font-mono mt-2 leading-[1.6]" style={{ fontSize: "7.5px", color: "rgba(232,227,214,0.22)", letterSpacing: "0.1em" }}>
          N 51°30&#39;26&#34;
          <br />
          W 000°07&#39;40&#34;
        </p>
      </div>

      {/* Top-right datum label */}
      <div
        className="absolute top-24 right-8 md:right-14 pt-5 text-right hidden md:block"
        style={{ opacity: visible ? 1 : 0, transition: "opacity 1s 0.6s" }}
      >
        <div className="flex justify-end">
          <div style={{ width: "1px", height: "10px", background: "rgba(139,170,148,0.5)" }} />
          <div style={{ width: "10px", height: "1px", background: "rgba(139,170,148,0.5)", alignSelf: "flex-end" }} />
        </div>
        <p className="font-mono mt-2 leading-[1.6]" style={{ fontSize: "7.5px", color: "rgba(232,227,214,0.22)", letterSpacing: "0.1em" }}>
          DATUM WGS84
          <br />
          EPSG:4326
        </p>
      </div>

      {/* Main text block */}
      <div className="flex-1 flex flex-col justify-center pt-36 pb-12">
        {/* Label */}
        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "none" : "translateY(8px)",
            transition: "opacity 0.8s 0.1s, transform 0.8s 0.1s",
          }}
        >
          <p className="font-mono mb-7" style={{ fontSize: "8.5px", color: "#8baa94", letterSpacing: "0.45em" }}>
            SPATIAL PRACTITIONER&nbsp;·&nbsp;空间数据实践者
          </p>
        </div>

        {/* Large headline */}
        <h1
          className="font-fraunces text-foreground"
          style={{
            fontSize: "clamp(2.9rem, 7.8vw, 9rem)",
            lineHeight: "0.9",
            fontVariationSettings: "'opsz' 144, 'wght' 400",
          }}
        >
          {titleLines.map((line, i) => (
            <div key={i} style={{ overflow: "hidden" }}>
              <div
                style={{
                  transform: visible ? "translateY(0)" : "translateY(112%)",
                  transition: "transform 0.95s cubic-bezier(0.16, 1, 0.3, 1)",
                  transitionDelay: `${line.delay}ms`,
                }}
              >
                {line.text}
              </div>
            </div>
          ))}
        </h1>

        {/* Subtitle row */}
        <div
          className="mt-10 flex flex-wrap items-center gap-5"
          style={{ opacity: visible ? 1 : 0, transition: "opacity 0.9s 780ms" }}
        >
          <p className="font-chinese text-[15px] tracking-wider leading-relaxed" style={{ color: "rgba(232,227,214,0.48)" }}>
            空间数据、城市系统与交互式数字体验
          </p>
          <div style={{ width: "32px", height: "1px", background: "rgba(139,170,148,0.45)", flexShrink: 0 }} className="hidden sm:block" />
          <p className="font-mono text-[8px] tracking-widest" style={{ color: "rgba(232,227,214,0.26)", letterSpacing: "0.2em" }}>
            URBAN PLANNING&nbsp;·&nbsp;SPATIAL SCIENCE
          </p>
        </div>
      </div>

      {/* Bottom strip */}
      <div
        className="pb-10 flex items-end justify-between"
        style={{ opacity: visible ? 1 : 0, transition: "opacity 0.9s 980ms" }}
      >
        <button
          onClick={() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" })}
          className="flex items-center gap-3"
          onMouseEnter={() => setScrollHover(true)}
          onMouseLeave={() => setScrollHover(false)}
        >
          <div
            style={{
              width: "1px",
              height: "32px",
              background: scrollHover ? "#8baa94" : "rgba(232,227,214,0.18)",
              transition: "background 0.25s",
            }}
          />
          <span
            className="font-mono text-[8.5px] tracking-widest"
            style={{
              color: scrollHover ? "#8baa94" : "rgba(232,227,214,0.32)",
              transition: "color 0.25s",
            }}
          >
            SCROLL TO WORK&nbsp;↓
          </span>
        </button>
        <span className="font-mono" style={{ fontSize: "8px", color: "rgba(232,227,214,0.1)", letterSpacing: "0.12em" }}>
          © 2024
        </span>
      </div>
    </section>
  );
}

// ─── WORK INDEX DIVIDER ───────────────────────────────────────────────────────

function WorkDivider() {
  const { ref, inView } = useInView(0.3);
  return (
    <div
      ref={ref}
      id="work"
      className="relative z-10 px-8 md:px-14 py-7 flex items-center justify-between"
      style={{
        borderTop: "1px solid rgba(232,227,214,0.055)",
        borderBottom: "1px solid rgba(232,227,214,0.055)",
        opacity: inView ? 1 : 0,
        transition: "opacity 0.8s",
      }}
    >
      <span className="font-mono text-[8px] tracking-[0.4em]" style={{ color: "rgba(232,227,214,0.22)" }}>
        SELECTED WORK
      </span>
      <span className="font-mono text-[8px] tracking-[0.4em]" style={{ color: "rgba(232,227,214,0.14)" }}>
        03 PROJECTS&nbsp;·&nbsp;2024
      </span>
      <span className="font-mono text-[8px] tracking-[0.4em]" style={{ color: "rgba(139,170,148,0.45)" }}>
        ↓&nbsp;SCROLL
      </span>
    </div>
  );
}

// ─── PROJECT VISUAL PREVIEW ───────────────────────────────────────────────────

function ProjectPreview({
  url,
  image,
  imageAlt,
  tint,
}: {
  url: string;
  image: string;
  imageAlt: string;
  tint: string;
}) {
  const [shouldLoad, setShouldLoad] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Lazy-activate iframe when section enters viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setShouldLoad(true); },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Timeout fallback — keep showing image if iframe never loads
  useEffect(() => {
    if (!shouldLoad || iframeLoaded) return;
    const t = setTimeout(() => setTimedOut(true), 12000);
    return () => clearTimeout(t);
  }, [shouldLoad, iframeLoaded]);

  const showIframe = iframeLoaded;
  const showImage = !showIframe;

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden"
      style={{
        aspectRatio: "4 / 3",
        minHeight: "280px",
        background: "#08080e",
        border: "1px solid rgba(232,227,214,0.065)",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Thematic Unsplash image — always renders as visual foundation */}
      <img
        src={image}
        alt={imageAlt}
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: showImage ? (imgLoaded ? 1 : 0) : 0,
          transform: hovered && showImage ? "scale(1.04)" : "scale(1)",
          transition: "opacity 0.8s, transform 0.9s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
          filter: "grayscale(20%) brightness(0.88)",
        }}
        onLoad={() => setImgLoaded(true)}
        loading="lazy"
      />

      {/* Per-project color tint (duotone treatment) */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: tint,
          mixBlendMode: "multiply",
          opacity: showImage ? (hovered ? 0.55 : 0.9) : 0,
        }}
      />

      {/* Dark vignette — bottom fade */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(6,6,10,0.08) 0%, rgba(6,6,10,0.5) 100%)",
          opacity: showImage ? 1 : 0,
          transition: "opacity 0.7s",
        }}
      />

      {/* Loading shimmer while image loads */}
      {!imgLoaded && !iframeLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <div
            className="w-8 h-8"
            style={{
              border: "1px solid rgba(139,170,148,0.2)",
              animation: "spin 4s linear infinite",
            }}
          />
          <span className="font-mono" style={{ fontSize: "8px", color: "rgba(232,227,214,0.2)", letterSpacing: "0.15em" }}>
            LOADING
          </span>
        </div>
      )}

      {/* Iframe — lazy loaded, fades in when ready */}
      {shouldLoad && !timedOut && (
        <iframe
          src={url}
          title="Project preview"
          className="absolute inset-0 w-full h-full"
          style={{
            border: "none",
            opacity: iframeLoaded ? 1 : 0,
            transition: "opacity 1.2s",
          }}
          onLoad={() => setIframeLoaded(true)}
          loading="lazy"
          allow="fullscreen"
        />
      )}

      {/* Scanline texture overlay */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(6,6,10,0.045) 3px, rgba(6,6,10,0.045) 4px)",
        }}
      />

      {/* Status label (top-left, only when showing image) */}
      {showImage && imgLoaded && (
        <div
          className="absolute top-4 left-4 z-20 font-mono"
          style={{ fontSize: "7px", color: "rgba(232,227,214,0.28)", letterSpacing: "0.15em", lineHeight: "1.6" }}
        >
          {timedOut ? "RESTRICTED" : shouldLoad ? "LOADING LIVE ···" : "PREVIEW"}
        </div>
      )}

      {/* Open project CTA — always visible */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-4 right-4 z-30 flex items-center gap-2 font-mono text-[8.5px] tracking-widest transition-all duration-200"
        style={{
          background: "#8baa94",
          color: "#06060a",
          padding: "8px 15px",
          letterSpacing: "0.14em",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "#e8e3d6"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "#8baa94"; }}
      >
        OPEN PROJECT
        <ArrowUpRight size={10} />
      </a>
    </div>
  );
}

// ─── PROJECT SECTION ──────────────────────────────────────────────────────────

function ProjectSection({ project, index }: { project: Project; index: number }) {
  const { ref, inView } = useInView(0.06);
  const isLeft = project.infoSide === "left";

  return (
    <article
      ref={ref}
      className="relative px-8 md:px-14 py-20 md:py-28 overflow-hidden z-10"
      style={{
        borderTop: "1px solid rgba(232,227,214,0.05)",
        opacity: inView ? 1 : 0,
        transform: inView ? "none" : "translateY(52px)",
        transition:
          "opacity 1.1s cubic-bezier(0.16, 1, 0.3, 1), transform 1.1s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Oversized ghost project number */}
      <div
        aria-hidden
        className={`absolute top-6 font-fraunces pointer-events-none select-none ${
          isLeft ? "right-8 md:right-10" : "left-8 md:left-10"
        }`}
        style={{
          fontSize: "clamp(7rem, 21vw, 21rem)",
          lineHeight: "1",
          color: "rgba(232,227,214,0.016)",
          fontVariationSettings: "'opsz' 144, 'wght' 700",
        }}
      >
        {project.id}
      </div>

      {/* Section header */}
      <div className={`relative flex flex-col mb-12 md:mb-16 ${isLeft ? "items-start" : "items-end text-right"}`}>
        <div className="flex items-center gap-3 mb-5">
          <span
            className="font-mono"
            style={{ fontSize: "8.5px", color: "#8baa94", letterSpacing: "0.35em" }}
          >
            {project.id}
          </span>
          <div style={{ width: "18px", height: "1px", background: "rgba(139,170,148,0.45)" }} />
          <span className="font-mono" style={{ fontSize: "8.5px", color: "rgba(232,227,214,0.2)", letterSpacing: "0.12em" }}>
            {project.category}
          </span>
        </div>

        <h2
          className="font-fraunces text-foreground"
          style={{
            fontSize: "clamp(2.6rem, 6.5vw, 7.8rem)",
            lineHeight: "0.88",
            whiteSpace: "pre-line",
            fontVariationSettings: "'opsz' 144, 'wght' 400",
          }}
        >
          {project.title}
        </h2>

        <p
          className="font-chinese text-sm tracking-wider mt-3"
          style={{ color: "rgba(232,227,214,0.3)" }}
        >
          {project.chinese}
        </p>
      </div>

      {/* Content: info + preview columns */}
      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Info column */}
        <div
          className={`flex flex-col gap-7 lg:col-span-4 ${
            isLeft ? "lg:col-start-1 lg:order-1" : "lg:col-start-9 lg:order-2"
          }`}
        >
          <p
            className="leading-relaxed"
            style={{ color: "rgba(232,227,214,0.54)", fontSize: "0.925rem", lineHeight: "1.78" }}
          >
            {project.description}
          </p>

          {/* Tool tags */}
          <div className="space-y-2.5">
            {project.tools.map((tool) => (
              <div key={tool} className="flex items-center gap-2.5">
                <div
                  style={{ width: "3px", height: "3px", background: "#8baa94", flexShrink: 0 }}
                />
                <span
                  className="font-mono"
                  style={{ fontSize: "8.5px", color: "rgba(232,227,214,0.3)", letterSpacing: "0.12em" }}
                >
                  {tool}
                </span>
              </div>
            ))}
          </div>

          {/* Links and coordinates */}
          <div className="space-y-4">
            <p
              className="font-mono"
              style={{ fontSize: "7.5px", color: "rgba(232,227,214,0.14)", letterSpacing: "0.12em" }}
            >
              {project.coords}
            </p>

            <div className="flex flex-wrap gap-2">
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-mono transition-all duration-200"
                style={{
                  border: "1px solid rgba(232,227,214,0.11)",
                  padding: "8px 14px",
                  fontSize: "8.5px",
                  color: "rgba(232,227,214,0.42)",
                  letterSpacing: "0.12em",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#8baa94";
                  e.currentTarget.style.color = "#8baa94";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(232,227,214,0.11)";
                  e.currentTarget.style.color = "rgba(232,227,214,0.42)";
                }}
              >
                LIVE PROJECT
                <ArrowUpRight size={10} />
              </a>

              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-mono transition-all duration-200"
                  style={{
                    border: "1px solid rgba(232,227,214,0.07)",
                    padding: "8px 12px",
                    fontSize: "8.5px",
                    color: "rgba(232,227,214,0.27)",
                    letterSpacing: "0.12em",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "rgba(232,227,214,0.2)";
                    e.currentTarget.style.color = "rgba(232,227,214,0.5)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(232,227,214,0.07)";
                    e.currentTarget.style.color = "rgba(232,227,214,0.27)";
                  }}
                >
                  <Github size={10} />
                  CODE
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Preview column */}
        <div
          className={`lg:col-span-8 ${
            isLeft ? "lg:col-start-5 lg:order-2" : "lg:col-start-1 lg:order-1"
          }`}
        >
          <ProjectPreview
            url={project.url}
            image={project.image}
            imageAlt={project.imageAlt}
            tint={project.tint}
          />
        </div>
      </div>
    </article>
  );
}

// ─── ABOUT ────────────────────────────────────────────────────────────────────

function About() {
  const { ref, inView } = useInView(0.07);

  const disciplines = [
    { en: "Urban Planning", zh: "城市规划" },
    { en: "Spatial Science", zh: "空间科学" },
    { en: "GIS Analysis", zh: "地理信息系统" },
    { en: "Environmental Analysis", zh: "环境分析" },
    { en: "Interactive Visualisation", zh: "交互可视化" },
    { en: "Remote Sensing", zh: "遥感分析" },
  ];

  return (
    <section
      id="about"
      ref={ref}
      className="relative px-8 md:px-14 py-24 md:py-32 overflow-hidden z-10"
      style={{
        borderTop: "1px solid rgba(232,227,214,0.05)",
        opacity: inView ? 1 : 0,
        transform: inView ? "none" : "translateY(45px)",
        transition:
          "opacity 1.1s cubic-bezier(0.16, 1, 0.3, 1), transform 1.1s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Right-half accent grid */}
      <div
        aria-hidden
        className="absolute right-0 top-0 bottom-0 w-[46%] pointer-events-none hidden lg:block"
        style={{
          backgroundImage:
            "linear-gradient(rgba(139,170,148,0.038) 1px, transparent 1px), linear-gradient(90deg, rgba(139,170,148,0.038) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
        }}
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        {/* Text column */}
        <div className="lg:col-span-5">
          <p
            className="font-mono mb-8"
            style={{ fontSize: "8.5px", color: "#8baa94", letterSpacing: "0.42em" }}
          >
            ABOUT&nbsp;·&nbsp;关于
          </p>

          <h2
            className="font-fraunces text-foreground mb-10"
            style={{
              fontSize: "clamp(2.4rem, 5vw, 5.6rem)",
              lineHeight: "0.87",
              fontVariationSettings: "'opsz' 144, 'wght' 400",
            }}
          >
            SPATIAL
            <br />
            PRACTITIONER
          </h2>

          <p
            className="leading-relaxed text-base mb-5"
            style={{ color: "rgba(232,227,214,0.56)", lineHeight: "1.82" }}
          >
            Wei Chen is a spatial data and urban systems practitioner with a background in
            Urban Planning and Urban Spatial Science.
          </p>

          <p
            className="font-chinese text-sm tracking-wider leading-loose mb-12"
            style={{ color: "rgba(232,227,214,0.24)" }}
          >
            专注于空间数据分析、城市系统研究
            <br />
            与交互式地理信息可视化
          </p>

          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            {disciplines.map(({ en, zh }) => (
              <div
                key={en}
                className="pl-3 py-0.5"
                style={{ borderLeft: "1px solid rgba(139,170,148,0.22)" }}
              >
                <div
                  className="font-mono"
                  style={{ fontSize: "8.5px", color: "rgba(232,227,214,0.38)", letterSpacing: "0.1em" }}
                >
                  {en}
                </div>
                <div
                  className="font-chinese mt-0.5"
                  style={{ fontSize: "9px", color: "rgba(232,227,214,0.16)" }}
                >
                  {zh}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compass / cartographic decoration */}
        <div className="lg:col-span-7 flex items-center justify-center py-10 lg:py-0">
          <div className="relative" style={{ width: "min(360px, 88vw)", aspectRatio: "1 / 1" }}>
            {/* Concentric survey rings */}
            {[100, 76, 54, 35, 17].map((pct, i) => (
              <div key={i} className="absolute inset-0 flex items-center justify-center">
                <div
                  className="rounded-full"
                  style={{
                    width: `${pct}%`,
                    height: `${pct}%`,
                    border: `1px solid rgba(139,170,148,${0.04 + i * 0.022})`,
                  }}
                />
              </div>
            ))}

            {/* Cardinal axes */}
            <div
              className="absolute inset-y-0 left-1/2"
              style={{ width: "1px", background: "rgba(139,170,148,0.1)", transform: "translateX(-50%)" }}
            />
            <div
              className="absolute inset-x-0 top-1/2"
              style={{ height: "1px", background: "rgba(139,170,148,0.1)", transform: "translateY(-50%)" }}
            />

            {/* 45° diagonals */}
            {[45, -45].map((deg) => (
              <div
                key={deg}
                className="absolute inset-[18%] flex items-center justify-center"
              >
                <div
                  style={{
                    width: "100%",
                    height: "1px",
                    background: "rgba(139,170,148,0.05)",
                    transform: `rotate(${deg}deg)`,
                  }}
                />
              </div>
            ))}

            {/* Center diamond */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                style={{
                  width: "14px",
                  height: "14px",
                  border: "1px solid rgba(139,170,148,0.65)",
                  transform: "rotate(45deg)",
                }}
              />
            </div>

            {/* Cardinal labels */}
            {[
              { l: "N", css: "top-3 left-1/2 -translate-x-1/2" },
              { l: "S", css: "bottom-3 left-1/2 -translate-x-1/2" },
              { l: "W", css: "left-3 top-1/2 -translate-y-1/2" },
              { l: "E", css: "right-3 top-1/2 -translate-y-1/2" },
            ].map(({ l, css }) => (
              <div
                key={l}
                className={`absolute ${css} font-mono`}
                style={{ fontSize: "7px", color: "rgba(139,170,148,0.36)", letterSpacing: "0.12em" }}
              >
                {l}
              </div>
            ))}

            {/* Location annotation */}
            <div
              className="absolute bottom-9 left-6 font-mono leading-[1.6]"
              style={{ fontSize: "7px", color: "rgba(232,227,214,0.14)", letterSpacing: "0.1em" }}
            >
              51.5074°N
              <br />
              0.1278°W
              <br />
              London, GB
            </div>

            {/* Scale bar */}
            <div className="absolute bottom-9 right-6 flex flex-col items-end gap-1">
              <div className="flex items-end">
                <div style={{ width: "1px", height: "7px", background: "rgba(232,227,214,0.14)" }} />
                <div style={{ width: "42px", height: "1px", background: "rgba(232,227,214,0.14)", alignSelf: "flex-end" }} />
                <div style={{ width: "1px", height: "7px", background: "rgba(232,227,214,0.14)" }} />
              </div>
              <div
                className="font-mono"
                style={{ fontSize: "6.5px", color: "rgba(232,227,214,0.12)", letterSpacing: "0.1em" }}
              >
                5 km
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer
      className="relative px-8 md:px-14 py-10 z-10"
      style={{ borderTop: "1px solid rgba(232,227,214,0.05)" }}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div>
          <div
            className="font-fraunces text-foreground tracking-[0.18em] text-base"
            style={{ fontVariationSettings: "'opsz' 20, 'wght' 400" }}
          >
            WEI CHEN
          </div>
          <div
            className="font-chinese mt-1"
            style={{ fontSize: "9.5px", color: "rgba(232,227,214,0.2)", letterSpacing: "0.12em" }}
          >
            空间数据实践者
          </div>
        </div>

        <div
          className="font-mono leading-[1.7] text-right"
          style={{ fontSize: "7.5px", color: "rgba(232,227,214,0.12)", letterSpacing: "0.1em" }}
        >
          SPATIAL DATA&nbsp;·&nbsp;URBAN SYSTEMS&nbsp;·&nbsp;GIS
          <br />
          ENVIRONMENTAL ANALYSIS&nbsp;·&nbsp;INTERACTIVE VISUALISATION
          <br />© 2024 WEI CHEN
        </div>
      </div>
    </footer>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [mouseVisible, setMouseVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroReady, setHeroReady] = useState(false);

  // Map screen coords → London-area geographic coordinates
  const W = typeof window !== "undefined" ? window.innerWidth : 1920;
  const H = typeof window !== "undefined" ? window.innerHeight : 1080;
  const lat = `${(51.5074 + (0.5 - mouse.y / H) * 0.32).toFixed(4)}°N`;
  const lng = (() => {
    const v = -0.1278 + (mouse.x / W - 0.5) * 0.42;
    return `${Math.abs(v).toFixed(4)}°${v >= 0 ? "E" : "W"}`;
  })();

  useEffect(() => {
    const t = setTimeout(() => setHeroReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setMouse({ x: e.clientX, y: e.clientY });
      setMouseVisible(true);
    };
    const onLeave = () => setMouseVisible(false);
    const onScroll = () => setScrolled(window.scrollY > 64);

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="bg-background text-foreground min-h-screen" style={{ cursor: "none" }}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { display: none; }
        * { scrollbar-width: none; }
      `}</style>

      <Grain />
      <CoordGrid />
      <Cursor x={mouse.x} y={mouse.y} visible={mouseVisible} lat={lat} lng={lng} />
      <Nav scrolled={scrolled} lat={lat} lng={lng} />

      <main>
        <Hero visible={heroReady} />
        <WorkDivider />
        <section>
          {PROJECTS.map((project, i) => (
            <ProjectSection key={project.id} project={project} index={i} />
          ))}
        </section>
        <About />
        <Footer />
      </main>
    </div>
  );
}
