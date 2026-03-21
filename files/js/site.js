const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".top-nav");
const themeToggle = document.querySelector(".theme-toggle");
const headerActions = document.querySelector(".header-actions");
let themeIndicator = null;

if (themeToggle && headerActions) {
  themeIndicator = document.createElement("span");
  themeIndicator.className = "theme-indicator";
  themeIndicator.setAttribute("aria-live", "polite");
  headerActions.insertBefore(themeIndicator, themeToggle);
}

const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeIndicator) {
    themeIndicator.textContent =
      theme === "dark" ? "Theme: Dark" : "Theme: Light";
  }
  if (themeToggle) {
    const dark = theme === "dark";
    themeToggle.textContent = dark ? "Light" : "Dark";
    themeToggle.setAttribute("aria-pressed", String(dark));
  }
};

const savedTheme = localStorage.getItem("site-theme");
if (savedTheme) {
  applyTheme(savedTheme);
} else {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current =
      document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("site-theme", next);
  });
}

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const open = nav.dataset.open === "true";
    nav.dataset.open = String(!open);
    menuToggle.setAttribute("aria-expanded", String(!open));
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
  },
);

document.querySelectorAll(".reveal, .reveal-delay").forEach((item) => {
  observer.observe(item);
});

const filterTabs = document.querySelectorAll(".filter-tab");
const projectCards = document.querySelectorAll(".project-card[data-category]");

if (filterTabs.length && projectCards.length) {
  const validFilters = new Set(["all", "ai", "mobile", "web"]);

  const normalizedFromHash = () => {
    const value = window.location.hash.replace("#", "").toLowerCase();
    return validFilters.has(value) ? value : "all";
  };

  const updateHash = (value) => {
    if (value === "all") {
      history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
      return;
    }

    if (window.location.hash !== `#${value}`) {
      history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#${value}`,
      );
    }
  };

  const setFilter = (value) => {
    filterTabs.forEach((tab) => {
      const active = tab.dataset.filter === value;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-pressed", String(active));
    });

    projectCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(/\s+/);
      const show = value === "all" || categories.includes(value);
      card.classList.toggle("is-hidden", !show);
    });
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const next = tab.dataset.filter || "all";
      setFilter(next);
      updateHash(next);
    });
  });

  window.addEventListener("hashchange", () => {
    setFilter(normalizedFromHash());
  });

  setFilter(normalizedFromHash());
}
