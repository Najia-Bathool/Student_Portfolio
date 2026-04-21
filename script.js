const menuToggle = document.querySelector(".menu-toggle");
const themeToggle = document.querySelector("#theme-toggle");
const navLinks = document.querySelector(".nav-links");
const navItems = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id], header.hero[id]");
const filters = document.querySelectorAll(".filter");
const projectCards = document.querySelectorAll(".project-card");
const projectSummary = document.querySelector("#project-summary");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const formReset = document.querySelector("#form-reset");
const submitMessageButton = document.querySelector("#submit-message");
const currentYear = document.querySelector("#current-year");
const copyEmailButton = document.querySelector("#copy-email");
const scrollTopButton = document.querySelector("#scroll-top");
const profileEmail = document.querySelector("#profile-email");
const contactEmailLink = document.querySelector("#contact-email-link");
const themeStorageKey = "student-portfolio-theme";
const statusEndpoint = document.body.dataset.statusEndpoint || "/api/health";
const portfolioConfig = {
  email: "najiabathool@gmail.com"
};

const updateProjectSummary = () => {
  if (!projectSummary) {
    return;
  }

  const visibleCount = Array.from(projectCards).filter(
    (card) => !card.classList.contains("is-hidden")
  ).length;

  projectSummary.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? "" : "s"}`;
};

if (themeToggle) {
  const savedTheme = localStorage.getItem(themeStorageKey);
  if (savedTheme === "dark") {
    document.body.classList.add("theme-dark");
  }

  const syncThemeLabel = () => {
    const isDark = document.body.classList.contains("theme-dark");
    themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
    themeToggle.setAttribute("aria-label", isDark ? "Activate light mode" : "Activate dark mode");
  };

  syncThemeLabel();

  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("theme-dark");
    localStorage.setItem(themeStorageKey, isDark ? "dark" : "light");
    syncThemeLabel();
  });
}
const fadeTargets = document.querySelectorAll(
  ".about-story, .focus-card, .skill-panel, .spotlight-panel, .project-card, .project-highlight, .achievement-card, .education-card, .timeline-list article, .testimonial-grid blockquote, .contact-panel, .contact-form"
);

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navLinks.classList.toggle("is-open");
  });
}

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    if (menuToggle && navLinks.classList.contains("is-open")) {
      navLinks.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
});

filters.forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    const selectedCategory = filterButton.dataset.filter;

    filters.forEach((button) => {
      button.classList.remove("is-active");
      button.setAttribute("aria-pressed", "false");
    });
    filterButton.classList.add("is-active");
    filterButton.setAttribute("aria-pressed", "true");

    projectCards.forEach((card) => {
      const cardCategory = card.dataset.category;
      const shouldShow = selectedCategory === "all" || selectedCategory === cardCategory;
      card.classList.toggle("is-hidden", !shouldShow);
    });

    updateProjectSummary();
  });
});

updateProjectSummary();

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      message: String(formData.get("message") || "").trim()
    };

    if (submitMessageButton) {
      submitMessageButton.disabled = true;
      submitMessageButton.textContent = "Sending...";
    }

    formStatus.textContent = "Saving your message...";

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save your message right now.");
      }

      formStatus.textContent = result.message;
      contactForm.reset();
    } catch (error) {
      formStatus.textContent = error.message.includes("Failed to fetch")
        ? "Start the Node server to enable backend contact storage."
        : error.message;
    } finally {
      if (submitMessageButton) {
        submitMessageButton.disabled = false;
        submitMessageButton.textContent = "Send Message";
      }
    }
  });
}

if (formReset && formStatus) {
  formReset.addEventListener("click", () => {
    formStatus.textContent = "";
  });
}

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

if (copyEmailButton && formStatus) {
  copyEmailButton.addEventListener("click", async () => {
    const email = portfolioConfig.email;

    try {
      await navigator.clipboard.writeText(email);
      formStatus.textContent = "Email copied to clipboard.";
    } catch {
      formStatus.textContent = `Copy this email: ${email}`;
    }
  });
}

if (copyEmailButton && profileEmail && contactEmailLink) {
  const email = portfolioConfig.email;
  copyEmailButton.dataset.email = email;
  profileEmail.textContent = email;
  contactEmailLink.textContent = email;
  contactEmailLink.setAttribute("href", `mailto:${email}`);
}

if (scrollTopButton) {
  window.addEventListener("scroll", () => {
    scrollTopButton.classList.toggle("is-visible", window.scrollY > 320);
  });

  scrollTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if (formStatus) {
  fetch(statusEndpoint)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Offline");
      }

      return response.json();
    })
    .then((result) => {
      if (result.status === "ok") {
        formStatus.textContent = "Backend connected. Contact messages will be saved locally.";
      }
    })
    .catch(() => {
      formStatus.textContent = "Frontend preview mode detected. Start the Node server for backend features.";
    });
}

if (sections.length && navItems.length) {
  const updateActiveNav = () => {
    let currentId = "home";

    sections.forEach((section) => {
      const top = section.offsetTop - 140;
      if (window.scrollY >= top) {
        currentId = section.id;
      }
    });

    navItems.forEach((item) => {
      const isCurrent = item.getAttribute("href") === `#${currentId}`;
      item.classList.toggle("is-current", isCurrent);
    });
  };

  updateActiveNav();
  window.addEventListener("scroll", updateActiveNav);
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  fadeTargets.forEach((element) => {
    element.classList.add("fade-in");
    observer.observe(element);
  });
}
