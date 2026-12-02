import { useCallback, useEffect, useRef, useState } from "react";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

const ScrollToTop = () => {
  const [show, setShow] = useState(false);
  // Avoid a React render on every scroll frame; update only the progress ring's CSS value.
  const buttonRef = useRef(null);
  const progressRef = useRef(0);
  const setButtonRef = useCallback((button) => {
    buttonRef.current = button;
    button?.style.setProperty("--scroll-progress", `${progressRef.current}%`);
  }, []);

  useEffect(() => {
    let rafId = null;

    const onScroll = () => {
      // Throttle: only run once per animation frame
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const scrollTop      = window.scrollY;
        const docHeight      = document.documentElement.scrollHeight
                             - document.documentElement.clientHeight;
        const pct            = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

        progressRef.current = pct;
        buttonRef.current?.style.setProperty("--scroll-progress", `${pct}%`);
        setShow(scrollTop > 300);
        rafId = null;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  if (!show) return null;

  return (
    <button
      ref={setButtonRef}
      onClick={scrollToTop}
      aria-label="Scroll to top"
      style={{
        "--scroll-progress": "0%",
        background: "conic-gradient(black var(--scroll-progress), transparent var(--scroll-progress))",
      }}
      className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full flex items-center justify-center p-[4px] transition-all duration-300"
    >
      <span className="w-full h-full rounded-full bg-[var(--accent-primary)] flex items-center justify-center text-text-primary hover:bg-[var(--accent-hover)] transition-all duration-300">
        <KeyboardArrowUpIcon />
      </span>
    </button>
  );
};

export default ScrollToTop;
