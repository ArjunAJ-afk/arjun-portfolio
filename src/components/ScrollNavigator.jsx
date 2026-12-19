import { useEffect, useState } from "react";
import "./ScrollNavigator.css";

export default function ScrollNavigator({ sections = [], visible = true }) {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState(sections[0]?.id || "");
  const [isVisible, setIsVisible] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const [locationVisible, setLocationVisible] = useState(false);
  const [locationHiding, setLocationHiding] = useState(false);

  const activeSection =
    sections.find((section) => section.id === activeId) || sections[0];
  const activeIndex = Math.max(
    0,
    sections.findIndex((section) => section.id === activeId)
  );
  const sectionKey = sections
    .map((section) => `${section.id}:${section.label}`)
    .join("|");

  useEffect(() => {
    if (!visible || sections.length === 0) return;

    let frame = 0;
    let locationHideTimer;
    let navigatorHideTimer;
    let finishHideTimer;

    const reveal = () => {
      window.clearTimeout(locationHideTimer);
      window.clearTimeout(navigatorHideTimer);
      window.clearTimeout(finishHideTimer);

      // Cancel any exit animation before showing the navigator again.
      setIsHiding(false);
      setLocationHiding(false);
      setIsVisible(true);
      setLocationVisible(true);

      locationHideTimer = window.setTimeout(() => {
        // First fade away the current-section information.
        setLocationHiding(true);
        window.setTimeout(() => {
          setLocationVisible(false);
          setLocationHiding(false);
        }, 420);

        navigatorHideTimer = window.setTimeout(() => {
          // Then explicitly run the navigator's exit animation.
          setIsHiding(true);

          finishHideTimer = window.setTimeout(() => {
            setIsVisible(false);
            setIsHiding(false);
          }, 650);
        }, 480);
      }, 1100);
    };

    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollableHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const nextProgress =
          scrollableHeight > 0
            ? Math.min(
                100,
                Math.max(0, (window.scrollY / scrollableHeight) * 100)
              )
            : 0;
        setProgress(nextProgress);
      });

      reveal();
    };

    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    setProgress(
      scrollableHeight > 0
        ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
        : 0
    );

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleEntries[0]) {
          setActiveId(visibleEntries[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    targets.forEach((target) => observer.observe(target));

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(locationHideTimer);
      window.clearTimeout(navigatorHideTimer);
      window.clearTimeout(finishHideTimer);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      observer.disconnect();
    };
  }, [sectionKey, visible]);

  const scrollToProgress = (clientY, railElement) => {
    const rect = railElement.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * Math.max(0, scrollableHeight), behavior: "auto" });
  };

  const handleRailPointerDown = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    scrollToProgress(event.clientY, event.currentTarget);
    setIsVisible(true);
    setIsHiding(false);
  };

  const handleRailPointerMove = (event) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.preventDefault();
    scrollToProgress(event.clientY, event.currentTarget);
  };

  const handleRailKeyDown = (event) => {
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const step = Math.max(120, window.innerHeight * 0.12);
    let nextTop = window.scrollY;

    if (event.key === "ArrowDown" || event.key === "PageDown") nextTop += step;
    else if (event.key === "ArrowUp" || event.key === "PageUp") nextTop -= step;
    else if (event.key === "Home") nextTop = 0;
    else if (event.key === "End") nextTop = scrollableHeight;
    else return;

    event.preventDefault();
    window.scrollTo({ top: Math.min(scrollableHeight, Math.max(0, nextTop)), behavior: "smooth" });
  };

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  if (!visible || sections.length === 0) return null;

  return (
    <>
      <div
        className={`energy-current-location${locationVisible ? " is-visible" : ""}${locationHiding ? " is-hiding" : ""}`}
        aria-live="polite"
        aria-hidden={!locationVisible}
      >
        <span className="energy-current-number">
          {String(activeIndex + 1).padStart(2, "0")}
        </span>
        <span className="energy-current-name">
          {activeSection?.label || ""}
        </span>
        <span className="energy-current-divider" />
        <span className="energy-current-progress">{Math.round(progress)}%</span>
      </div>

      <div
        className={`energy-mobile-current${locationVisible ? " is-visible" : ""}${locationHiding ? " is-hiding" : ""}`}
        aria-live="polite"
        aria-hidden={!locationVisible}
      >
        {activeSection?.label || ""}
      </div>

      <aside
        className={[
          "energy-navigator",
          isVisible ? "is-visible" : "",
          isHiding ? "is-hiding" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label="Page section navigator"
        aria-hidden={!isVisible}
        style={{ "--energy-progress": `${progress}%` }}
      >
        <div
          className="energy-rail"
          role="slider"
          tabIndex={isVisible ? 0 : -1}
          aria-label="Drag to navigate the page"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          onPointerDown={handleRailPointerDown}
          onPointerMove={handleRailPointerMove}
          onKeyDown={handleRailKeyDown}
          title="Click or drag to move through the page"
        >
          <span className="energy-rail-fill" />
          <span className="energy-particle" />
        </div>

        <div className="energy-markers">
          {sections.map((section, index) => {
            const active = activeId === section.id;

            return (
              <button
                key={section.id}
                type="button"
                className={`energy-marker${active ? " is-active" : ""}`}
                onClick={() => scrollToSection(section.id)}
                aria-label={`Go to ${section.label}`}
                aria-current={active ? "location" : undefined}
                title={`${String(index + 1).padStart(2, "0")} — ${section.label}`}
                tabIndex={isVisible ? 0 : -1}
              >
                <span className="energy-marker-dot" />
                <span className="energy-marker-label">
                  <span className="energy-marker-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.label}
                </span>
              </button>
            );
          })}
        </div>

        <span className="energy-percentage">{Math.round(progress)}%</span>
      </aside>

      <nav
        className={[
          "energy-mobile-navigator",
          isVisible ? "is-visible" : "",
          isHiding ? "is-hiding" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label="Page sections"
        aria-hidden={!isVisible}
      >
        {sections.map((section, index) => (
          <button
            key={section.id}
            type="button"
            className={`energy-mobile-dot${
              activeId === section.id ? " is-active" : ""
            }`}
            onClick={() => scrollToSection(section.id)}
            aria-label={`Go to ${section.label}`}
            aria-current={activeId === section.id ? "location" : undefined}
            title={`${index + 1}. ${section.label}`}
            tabIndex={isVisible ? 0 : -1}
          />
        ))}
      </nav>
    </>
  );
}
