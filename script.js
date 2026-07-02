const UI_ANIMATION_DURATION_MS = 250;

// Cookie Banner
const COOKIE_CONSENT_STORAGE_KEY = "cookie_consent";
const METRIKA_COUNTER_ID = 110334260;
const cookieBanner = document.querySelector(".cookie-banner");
const cookieAcceptButton = cookieBanner.querySelector(".cookie-banner__accept");
const cookieNecessaryButton = cookieBanner.querySelector(".cookie-banner__necessary");
let analyticsLoaded = false;
let cookieBannerTimer = null;

function loadAnalytics() {
  if (analyticsLoaded) return;

  analyticsLoaded = true;

  (function(m,e,t,r,i,k,a){
      m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
      m[i].l=1*new Date();
      for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
  })(window, document,'script',`https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_COUNTER_ID}`, 'ym');

  window.ym(METRIKA_COUNTER_ID, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
}

function showCookieBanner() {
  cookieBanner.hidden = false;
  requestAnimationFrame(() => cookieBanner.classList.add("cookie-banner--visible"));
}

function hideCookieBanner() {
  clearTimeout(cookieBannerTimer);
  cookieBanner.classList.remove("cookie-banner--visible");
  cookieBannerTimer = setTimeout(() => {
    cookieBanner.hidden = true;
  }, UI_ANIMATION_DURATION_MS);
}

function saveCookieConsent(value) {
  localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, value);
  if (value === "accepted") loadAnalytics();
  hideCookieBanner();
}

const savedCookieConsent = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);

if (savedCookieConsent === "accepted") {
  loadAnalytics();
} else if (savedCookieConsent !== "necessary") {
  showCookieBanner();
}

cookieAcceptButton.addEventListener("click", () => saveCookieConsent("accepted"));
cookieNecessaryButton.addEventListener("click", () => saveCookieConsent("necessary"));

// Theme
const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const THEME_PREFERENCE_COOKIE_KEY = "theme_preference";
const THEME_PREFERENCE_MAX_AGE_SECONDS = 31536000;
const THEME_CHECK_INTERVAL_MS = 60000;
const validThemes = new Set(["light", "dark"]);

function getCookie(name) {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : null;
}

function saveThemePreference(theme) {
  const secure = location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${THEME_PREFERENCE_COOKIE_KEY}=${encodeURIComponent(theme)}; Max-Age=${THEME_PREFERENCE_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure}`;
}

function getScheduledTheme(date = new Date()) {
  const hour = date.getHours();

  return hour >= 18 || hour < 8 ? "dark" : "light";
}

const cookieTheme = getCookie(THEME_PREFERENCE_COOKIE_KEY);
const savedTheme = validThemes.has(cookieTheme)
  ? cookieTheme
  : null;
let hasManualThemePreference = Boolean(savedTheme);

function setTheme(theme) {
  const isDark = theme === "dark";

  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Включить светлую тему" : "Включить тёмную тему"
  );
}

setTheme(savedTheme || getScheduledTheme());

setInterval(() => {
  if (!hasManualThemePreference) {
    setTheme(getScheduledTheme());
  }
}, THEME_CHECK_INTERVAL_MS);

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";

  hasManualThemePreference = true;
  setTheme(nextTheme);
  saveThemePreference(nextTheme);
});

// Resume Modal
const resumeModal = document.querySelector(".resume-modal");
const resumeDialog = resumeModal.querySelector(".resume-modal__dialog");
const resumeFormView = resumeModal.querySelector(".resume-modal__form-view");
const resumeForm = resumeModal.querySelector(".resume-modal__form");
const resumeSuccess = resumeModal.querySelector(".resume-modal__success");
const resumeOpenButtons = document.querySelectorAll(".js-resume-modal-open");
const resumeCloseButtons = resumeModal.querySelectorAll("[data-resume-modal-close]");
const resumeName = resumeForm.elements.name;
const resumeCompany = resumeForm.elements.company;
const resumeEmail = resumeForm.elements.email;
const personalEmailDomains = new Set([
  "gmail.com",
  "mail.ru",
  "yandex.ru",
  "ya.ru",
  "bk.ru",
  "inbox.ru",
  "list.ru",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "rambler.ru",
]);

let resumeModalTrigger = null;

function setResumeFieldError(field, message = "") {
  const error = document.getElementById(`${field.id}-error`);

  field.setAttribute("aria-invalid", String(Boolean(message)));
  error.textContent = message;
}

function resetResumeModal() {
  resumeForm.reset();
  [resumeName, resumeCompany, resumeEmail].forEach((field) => setResumeFieldError(field));
  resumeFormView.hidden = false;
  resumeSuccess.hidden = true;
  resumeDialog.setAttribute("aria-labelledby", "resume-modal-title");
}

function openResumeModal(trigger) {
  resumeModalTrigger = trigger;
  resetResumeModal();
  resumeModal.hidden = false;
  document.body.classList.add("resume-modal-open");
  requestAnimationFrame(() => resumeName.focus());
}

function closeResumeModal() {
  resumeModal.hidden = true;
  document.body.classList.remove("resume-modal-open");
  resetResumeModal();
  resumeModalTrigger?.focus();
}

resumeOpenButtons.forEach((button) => {
  button.addEventListener("click", () => openResumeModal(button));
});

resumeCloseButtons.forEach((button) => {
  button.addEventListener("click", closeResumeModal);
});

resumeForm.addEventListener("input", (event) => {
  if (event.target.matches("input")) {
    setResumeFieldError(event.target);
  }
});

resumeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = resumeName.value.trim();
  const company = resumeCompany.value.trim();
  const email = resumeEmail.value.trim().toLowerCase();
  const emailDomain = email.includes("@") ? email.split("@").pop() : "";
  let isValid = true;

  if (!name) {
    setResumeFieldError(resumeName, "Пожалуйста, укажите имя.");
    isValid = false;
  }

  if (!company) {
    setResumeFieldError(resumeCompany, "Пожалуйста, укажите компанию.");
    isValid = false;
  }

  if (!email) {
    setResumeFieldError(resumeEmail, "Пожалуйста, укажите корпоративную почту.");
    isValid = false;
  } else if (!resumeEmail.validity.valid) {
    setResumeFieldError(resumeEmail, "Введите корректный адрес электронной почты.");
    isValid = false;
  } else if (
    [...personalEmailDomains].some(
      (domain) => emailDomain === domain || emailDomain.endsWith(`.${domain}`)
    )
  ) {
    setResumeFieldError(resumeEmail, "Пожалуйста, укажите корпоративную почту.");
    isValid = false;
  }

  if (!isValid) {
    resumeForm.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  resumeFormView.hidden = true;
  resumeSuccess.hidden = false;
  resumeDialog.setAttribute("aria-labelledby", "resume-modal-success-title");
  resumeSuccess.querySelector("button").focus();
});

document.addEventListener("keydown", (event) => {
  if (resumeModal.hidden) return;

  if (event.key === "Escape") {
    closeResumeModal();
    return;
  }

  if (event.key === "Tab") {
    const focusableElements = [...resumeDialog.querySelectorAll(
      'button:not([hidden]), input:not([hidden]), [href]:not([hidden]), [tabindex]:not([tabindex="-1"])'
    )].filter((element) => element.offsetParent !== null);
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }
});

// Mipo Animation
const mipoCat = document.querySelector(".mipo-cat-wrap");
const mipoHitSources = [
  "assets/images/mipo.png",
  "assets/images/mipo-fill.png",
  "assets/images/mipo-tail-fill.png",
];
let mipoHitMap = null;
let mipoHitWidth = 0;
let mipoHitHeight = 0;

Promise.all(
  mipoHitSources.map((source) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  }))
).then((images) => {
  mipoHitWidth = images[0].naturalWidth;
  mipoHitHeight = images[0].naturalHeight;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });

  canvas.width = mipoHitWidth;
  canvas.height = mipoHitHeight;
  images.forEach((image) => context.drawImage(image, 0, 0));
  mipoHitMap = context.getImageData(0, 0, mipoHitWidth, mipoHitHeight).data;
});

function isPointerNearMipo(event) {
  if (!mipoHitMap) return false;

  const bounds = mipoCat.getBoundingClientRect();
  const relativeX = (event.clientX - bounds.left) / bounds.width;
  const relativeY = (event.clientY - bounds.top) / bounds.height;
  const imageX = Math.round((1 - relativeX) * (mipoHitWidth - 1));
  const imageY = Math.round(relativeY * (mipoHitHeight - 1));
  const radiusX = Math.ceil(5 * mipoHitWidth / bounds.width);
  const radiusY = Math.ceil(5 * mipoHitHeight / bounds.height);

  for (let y = imageY - radiusY; y <= imageY + radiusY; y += 1) {
    if (y < 0 || y >= mipoHitHeight) continue;
    for (let x = imageX - radiusX; x <= imageX + radiusX; x += 1) {
      if (x < 0 || x >= mipoHitWidth) continue;
      const normalizedX = (x - imageX) / radiusX;
      const normalizedY = (y - imageY) / radiusY;
      if (normalizedX * normalizedX + normalizedY * normalizedY > 1) continue;
      if (mipoHitMap[(y * mipoHitWidth + x) * 4 + 3] > 24) return true;
    }
  }
  return false;
}

mipoCat.addEventListener("pointermove", (event) => {
  mipoCat.classList.toggle("is-hovered", isPointerNearMipo(event));
});

mipoCat.addEventListener("pointerleave", () => {
  mipoCat.classList.remove("is-hovered");
});

// Email Copy Toast
const EMAIL_TOAST_DISPLAY_DURATION_MS = 2000;
const contactEmail = document.querySelector(".contact-email");
const contactEmailValue = contactEmail.querySelector(".contact-email__value");
const emailToast = document.querySelector(".email-toast");
const emailToastClose = emailToast.querySelector(".email-toast__close");
const fullContactEmail = "kfv232@gmail.com";
let emailToastTimer = null;
let emailToastAnimationTimer = null;

function hideEmailToast() {
  clearTimeout(emailToastTimer);
  clearTimeout(emailToastAnimationTimer);
  emailToast.classList.remove("email-toast--visible");
  emailToast.classList.add("email-toast--hiding");
  emailToastAnimationTimer = setTimeout(() => {
    emailToast.hidden = true;
    emailToast.classList.remove("email-toast--hiding");
  }, UI_ANIMATION_DURATION_MS);
}

function showEmailToast() {
  clearTimeout(emailToastTimer);
  clearTimeout(emailToastAnimationTimer);
  emailToast.hidden = false;
  emailToast.classList.remove("email-toast--hiding");
  void emailToast.offsetWidth;
  emailToast.classList.add("email-toast--visible");
  emailToastTimer = setTimeout(hideEmailToast, EMAIL_TOAST_DISPLAY_DURATION_MS);
}

contactEmail.addEventListener("click", () => {
  contactEmailValue.textContent = fullContactEmail;

  if (!navigator.clipboard?.writeText) return;

  navigator.clipboard.writeText(fullContactEmail).then(() => {
    showEmailToast();
  }).catch(() => {});
});

emailToastClose.addEventListener("click", hideEmailToast);

// Experience
const experienceData = {
  rwb: {
    company: "RWB",
    role: "Руководитель проектов",
    description: "Развитие портфеля внутренних цифровых продуктов. Управление тремя проектами с совокупным бюджетом более 55 млн ₽.",
    team: "Кросс-функциональная\n10+ человек",
    sphere: "Внутренние цифровые продукты",
    direction: "Разработка",
    period: "2026 — настоящее время",
    logo: "assets/experience/rwb.svg",
    logoClass: "experience-panel__logo--darken",
  },
  severstal: {
    company: "Северсталь",
    role: "Руководитель проектов",
    description: "Управление портфелем внутренних цифровых продуктов. Полный цикл реализации — от идеи до запуска в промышленную эксплуатацию.",
    team: "Кросс-функциональная\n10+ человек",
    sphere: "Внутренние цифровые продукты",
    direction: "Разработка",
    period: "2025 — 2026",
    logo: "assets/experience/severstal.png",
    logoClass: "experience-panel__logo--severstal",
  },
  merusoft: {
    company: "Мерусофт",
    role: "Руководитель проекта",
    description: "Внедрение корпоративного программного обеспечения. Управление аналитикой, разработкой, тестированием и запуском проектов.",
    team: "5+ человек",
    sphere: "Корпоративное ПО",
    direction: "Внедрение",
    period: "2024",
    logo: "assets/experience/merusoft.png",
  },
  digitalstrategy: {
    company: "Digital Strategy",
    role: "Менеджер проектов",
    description: "Управление портфелем digital-проектов: веб-разработка, SEO, дизайн и развитие внутренних продуктов агентства.",
    team: "Кросс-функциональная\n10+ человек",
    sphere: "Digital-агентство",
    direction: "SEO · Дизайн ·\nWeb-разработка",
    period: "2022 — 2024",
    logo: "assets/experience/digitalstrategy.svg",
    logoClass: "experience-panel__logo--darken",
  },
  kite: {
    company: "kite.",
    role: "Менеджер проектов",
    description: "Управление SEO-проектами для крупных клиентов. Планирование, аналитика и развитие цифровых продуктов.",
    team: "Проектная\n5+ человек",
    sphere: "Digital-агентство",
    direction: "SEO",
    period: "2021 — 2022",
    logo: "assets/experience/kite.jpg",
  },
  toproi: {
    company: "Toproi",
    role: "Менеджер проектов",
    description: "Управление клиентскими digital-проектами: от коммерческого предложения до запуска и сопровождения проектов.",
    team: "Проектная\n4 человека",
    sphere: "Digital-агентство",
    direction: "SEO · Web-разработка · Performance · Дизайн",
    period: "2018 — 2021",
    logo: "assets/experience/toproi.svg",
  },
  "2gis": {
    company: "2ГИС",
    role: "Менеджер по продажам",
    description: "Продажа digital-продуктов и сопровождение клиентов. Лучший менеджер по digital-продукту в 2017 году.",
    team: "—",
    sphere: "Digital-продукты",
    direction: "Продажи",
    period: "2017 — 2018",
    logo: "assets/experience/2gis.svg",
    logoClass: "experience-panel__logo--2gis",
  },
};

const experienceFolders = document.querySelectorAll(".experience-folder");
const experiencePanel = document.querySelector(".experience-panel");
const experiencePanelLogo = experiencePanel.querySelector(".experience-panel__logo");
const experiencePanelImage = experiencePanelLogo.querySelector("img");

function selectExperience(key) {
  const data = experienceData[key];

  if (!data) return;

  experienceFolders.forEach((folder) => {
    const isActive = folder.dataset.experience === key;
    folder.classList.toggle("experience-folder--active", isActive);
    folder.setAttribute("aria-pressed", String(isActive));
  });

  experiencePanelLogo.className = "experience-panel__logo";
  if (data.logoClass) experiencePanelLogo.classList.add(data.logoClass);
  experiencePanelImage.src = data.logo;
  experiencePanelImage.alt = data.company;
  experiencePanel.querySelector(".experience-panel__company").textContent = data.company;
  experiencePanel.querySelector(".experience-panel__role").textContent = data.role;
  experiencePanel.querySelector(".experience-panel__description").textContent = data.description;
  experiencePanel.querySelector(".experience-panel__team").textContent = data.team;
  experiencePanel.querySelector(".experience-panel__sphere").textContent = data.sphere;
  experiencePanel.querySelector(".experience-panel__direction").textContent = data.direction;
  experiencePanel.querySelector(".experience-panel__period").textContent = data.period;
}

experienceFolders.forEach((folder) => {
  folder.addEventListener("click", () => selectExperience(folder.dataset.experience));
});

// Footer Copyright
const SITE_START_YEAR = 2026;
const copyrightYear = document.getElementById("copyright-year");

if (copyrightYear) {
  const currentYear = new Date().getFullYear();
  const displayedYear = currentYear > SITE_START_YEAR
    ? `${SITE_START_YEAR} – ${currentYear}`
    : SITE_START_YEAR;

  copyrightYear.textContent = `© ${displayedYear} Кирилл Фролов`;
}
