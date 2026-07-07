/* ==========================================================================
   UML Learning — Sequence Diagram Documentation
   Vanilla JS only — no frameworks
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
   * 1. THEME TOGGLE (Dark / Light) — persists via localStorage
   * ------------------------------------------------------------------- */
  const root = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggle");

  function getStoredTheme() {
    try {
      return localStorage.getItem("uml-learning-theme");
    } catch (e) {
      return null;
    }
  }
  function storeTheme(value) {
    try {
      localStorage.setItem("uml-learning-theme", value);
    } catch (e) {
      /* storage unavailable — ignore, theme just won't persist */
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"
      );
    }
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = getStoredTheme() || (prefersDark ? "dark" : "light");
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      storeTheme(next);
    });
  }

  /* ---------------------------------------------------------------------
   * 2. MOBILE NAV TOGGLE — reuses the sidebar TOC as a fullscreen menu
   * ------------------------------------------------------------------- */
  const navToggleBtn = document.getElementById("navToggle");
  const sidebar = document.getElementById("sidebar");

  if (navToggleBtn && sidebar) {
    navToggleBtn.addEventListener("click", function () {
      sidebar.classList.toggle("mobile-open");
    });

    // Close mobile menu after a link is tapped
    sidebar.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        sidebar.classList.remove("mobile-open");
      }
    });
  }

  /* ---------------------------------------------------------------------
   * 3. SCROLL REVEAL — fade-in each content section as it enters view
   * ------------------------------------------------------------------- */
  const sections = document.querySelectorAll(".content-section");

  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );

  sections.forEach(function (section) {
    revealObserver.observe(section);
  });

  /* ---------------------------------------------------------------------
   * 4. ACTIVE TOC HIGHLIGHT — highlight sidebar link for section in view
   * ------------------------------------------------------------------- */
  const tocLinks = Array.from(document.querySelectorAll("#tocNav a"));
  const linkById = {};
  tocLinks.forEach(function (link) {
    const id = link.getAttribute("href").replace("#", "");
    linkById[id] = link;
  });

  const tocObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        const id = entry.target.id;
        const link = linkById[id];
        if (!link) return;
        if (entry.isIntersecting) {
          tocLinks.forEach(function (l) {
            l.classList.remove("active");
          });
          link.classList.add("active");
        }
      });
    },
    { threshold: 0, rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach(function (section) {
    tocObserver.observe(section);
  });

  /* ---------------------------------------------------------------------
   * 5. READER LIFELINE — signature element: a dashed rail that fills as
   *    the reader progresses through the article, echoing a UML lifeline
   *    where "time" (scroll) flows top to bottom.
   * ------------------------------------------------------------------- */
  const rlTrack = document.querySelector(".rl-track");
  const article = document.querySelector(".article");

  function updateReaderLifeline() {
    if (!rlTrack || !article) return;
    const rect = article.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
    const percent = total > 0 ? (scrolled / total) * 100 : 0;
    rlTrack.style.background =
      "linear-gradient(to bottom, var(--accent) " +
      percent +
      "%, var(--line) " +
      percent +
      "%)";
  }
  window.addEventListener("scroll", updateReaderLifeline, { passive: true });
  window.addEventListener("resize", updateReaderLifeline);
  updateReaderLifeline();

  /* ---------------------------------------------------------------------
   * 6. BACK TO TOP BUTTON
   * ------------------------------------------------------------------- */
  const backToTopBtn = document.getElementById("backToTop");

  function toggleBackToTop() {
    if (!backToTopBtn) return;
    if (window.scrollY > 500) {
      backToTopBtn.classList.add("visible");
    } else {
      backToTopBtn.classList.remove("visible");
    }
  }
  window.addEventListener("scroll", toggleBackToTop, { passive: true });
  toggleBackToTop();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------------------------------------------------------------
   * 7. HEADER SHADOW ON SCROLL (subtle depth cue once page moves)
   * ------------------------------------------------------------------- */
  const header = document.getElementById("siteHeader");
  function toggleHeaderShadow() {
    if (!header) return;
    header.style.boxShadow =
      window.scrollY > 8 ? "0 2px 12px rgba(20,23,28,0.06)" : "none";
  }
  window.addEventListener("scroll", toggleHeaderShadow, { passive: true });
  toggleHeaderShadow();

  /* ---------------------------------------------------------------------
   * 8. NOTATION GRID — built dynamically from data so markup stays clean
   * ------------------------------------------------------------------- */
  const notationData = [
    {
      name: "Actor",
      desc: "ตัวแทนผู้ใช้งานหรือระบบภายนอกที่มีปฏิสัมพันธ์กับระบบ",
      example: "เช่น ลูกค้า, ผู้ดูแลระบบ",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="6" r="3"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="7" y1="11" x2="17" y2="11"/><line x1="12" y1="15" x2="7" y2="21"/><line x1="12" y1="15" x2="17" y2="21"/></svg>',
    },
    {
      name: "Lifeline",
      desc: "เส้นประในแนวตั้งแสดงช่วงเวลาที่ Object นั้นมีอยู่ในระบบ",
      example: "แสดงเป็นเส้นประต่อจากกล่อง Object",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="3" width="12" height="6" rx="1"/><line x1="12" y1="9" x2="12" y2="21" stroke-dasharray="2 2"/></svg>',
    },
    {
      name: "Activation",
      desc: "แท่งสี่เหลี่ยมบน Lifeline แสดงช่วงเวลาที่ Object กำลังทำงาน",
      example: "หรือเรียกว่า Focus of Control",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="12" y1="3" x2="12" y2="21" stroke-dasharray="2 2"/><rect x="9.5" y="8" width="5" height="8" fill="currentColor" stroke="none"/></svg>',
    },
    {
      name: "Call Message",
      desc: "ลูกศรทึบแสดงการเรียกใช้งานจาก Object หนึ่งไปยังอีก Object",
      example: "เช่น login(), search()",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="4" y1="12" x2="18" y2="12"/><path d="M13 7l5 5-5 5"/></svg>',
    },
    {
      name: "Return Message",
      desc: "ลูกศรเส้นประแสดงผลลัพธ์ที่ส่งกลับไปยังผู้เรียก",
      example: "เช่น return: สำเร็จ",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="20" y1="12" x2="6" y2="12" stroke-dasharray="3 3"/><path d="M11 7L6 12l5 5"/></svg>',
    },
    {
      name: "Self Message",
      desc: "Message ที่ Object ส่งถึงตัวเอง แสดงเป็นลูกศรวนกลับ",
      example: "เช่น การเรียกฟังก์ชันภายในตัวเอง",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 8h8v6H6"/><path d="M9 11l-3 3 3 3"/></svg>',
    },
    {
      name: "Recursive Message",
      desc: "การเรียกใช้งานตัวเองซ้ำ แสดงเป็น Activation ซ้อนกัน",
      example: "พบใน Algorithm แบบเวียนเกิด",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="4" width="4" height="16"/><rect x="13" y="7" width="4" height="10"/></svg>',
    },
    {
      name: "Create Message",
      desc: "ลูกศรประที่ชี้ไปยังกล่อง Object แสดงการสร้าง Object ใหม่",
      example: "เช่น new Order()",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="4" y1="12" x2="15" y2="12" stroke-dasharray="3 3"/><path d="M12 8l4 4-4 4"/><rect x="15" y="6" width="6" height="12" rx="1"/></svg>',
    },
    {
      name: "Destroy Message",
      desc: "เครื่องหมาย X บน Lifeline แสดงจุดสิ้นสุดของ Object",
      example: "แสดงว่า Object ถูกทำลาย ณ จุดนั้น",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="12" y1="3" x2="12" y2="15" stroke-dasharray="2 2"/><line x1="8" y1="17" x2="16" y2="21"/><line x1="16" y1="17" x2="8" y2="21"/></svg>',
    },
    {
      name: "Duration Message",
      desc: "แสดงระยะเวลาที่ใช้ในการส่ง Message หรือประมวลผล",
      example: "มักกำกับด้วยตัวเลขเวลา",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l4 2"/></svg>',
    },
    {
      name: "Note",
      desc: "กล่องข้อความอธิบายเพิ่มเติมเกี่ยวกับ Message หรือ Object",
      example: "ใช้เพิ่มคำอธิบายที่ Diagram สื่อไม่ได้",
      icon:
        '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 4h9l3 3v13H6z"/><path d="M15 4v3h3"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="14" y2="16"/></svg>',
    },
  ];

  const notationGrid = document.getElementById("notationGrid");
  if (notationGrid) {
    const markup = notationData
      .map(function (item) {
        return (
          '<div class="notation-card">' +
          '<div class="nc-icon" aria-hidden="true">' +
          item.icon +
          "</div>" +
          "<h4>" +
          item.name +
          "</h4>" +
          "<p>" +
          item.desc +
          "<br><em>" +
          item.example +
          "</em></p>" +
          "</div>"
        );
      })
      .join("");
    notationGrid.innerHTML = markup;
  }
})();
