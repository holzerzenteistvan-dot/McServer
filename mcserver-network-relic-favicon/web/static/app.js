(() => {
  window.__mcPartnerAppStarted = false;
  const BUILD_VERSION = "20261130-ratefix-11";
  const CATEGORY_ROUTES = {
    kitpvp: "/kitpvp",
    kingdoms: "/kingdoms",
    smp: "/smp",
    minigames: "/minigames",
    oneblock: "/oneblock",
    skypvp: "/skypvp",
    duels: "/duels",
    other: "/egyeb",
  };

  const PAGE_THEMES = {
    home: {
      key: "home", theme: "home", code: "MC / HU", visual: "A KÖZÖSSÉG JELKÉPE",
      kicker: "MCSERVER NETWORK┃HU / MAGYAR MINECRAFT KÖZÖSSÉG", top: "A magyar szerverek", bottom: "közös köteléke.",
      description: "Magyar Minecraft-szervereket keresel? Fedezd fel a kisebb és nagyobb közösségeket, csatlakozz a Discordhoz, vagy mutasd be saját szerveredet az MCSERVER NETWORK┃HU közösségében.",
      listingKicker: "MCSERVER NETWORK┃HU / SZERVERKERESŐ", listingTitle: "A hálózat", listingTail: "világai",
      listingDescription: "Válassz játékmódot, és fedezd fel a partnerközösségeket.", empty: "Még nincs megjeleníthető partner.",
    },
    kitpvp: {
      key: "kitpvp", theme: "kitpvp", code: "MC / 001", visual: "ARÉNA KIVÁLASZTVA",
      kicker: "MCSERVER NETWORK┃HU / KITPVP ARÉNA", top: "A harc itt", bottom: "kezdődik.",
      description: "Találd meg a következő arénádat. Fedezd fel a közösség KitPvP szervereit, ismerd meg a játékosokat, és csatlakozz a harchoz.",
      listingKicker: "PARTNEREK / KITPVP", listingTitle: "KitPvP", listingTail: "szerverek",
      listingDescription: "Válogatott közösségek, készen a következő harcra.", empty: "Most még nincs KitPvP partner a listában.",
    },
    kingdoms: {
      key: "kingdoms", theme: "kingdoms", code: "MC / 002", visual: "BIRODALOM FELFEDEZVE",
      kicker: "MCSERVER NETWORK┃HU / KIRÁLYSÁGOK", top: "Építs egy", bottom: "birodalmat.",
      description: "Alapíts királyságot, köss szövetségeket, és írd át a térkép történetét. Fedezd fel a Kingdoms közösségeket.",
      listingKicker: "PARTNEREK / KINGDOMS", listingTitle: "Kingdoms", listingTail: "birodalmak", listingDescription: "Klánok, szövetségek és új meghódítandó világok.", empty: "Most még nincs Kingdoms partner a listában.",
    },
    smp: {
      key: "smp", theme: "smp", code: "MC / 003", visual: "TÚLÉLŐVILÁG", kicker: "MCSERVER NETWORK┃HU / SMP KÖZÖSSÉGEK",
      top: "Együtt épül", bottom: "a világ.", description: "Kezdd újra a túlélést egy aktív közösségben. Építkezz, fedezz fel, kereskedj, és alkoss maradandót más játékosokkal.",
      listingKicker: "PARTNEREK / SMP", listingTitle: "SMP", listingTail: "közösségek", listingDescription: "Túlélővilágok, építők és barátságos közösségek.", empty: "Most még nincs SMP partner a listában.",
    },
    minigames: {
      key: "minigames", theme: "minigames", code: "MC / 004", visual: "MINIJÁTÉKOK", kicker: "MCSERVER NETWORK┃HU / MINIGAMES",
      top: "Egy világ,", bottom: "végtelen játék.", description: "Rövid körök, nagy kihívások és rengeteg közös élmény. Találd meg a kedvenc minijáték-szerveredet.",
      listingKicker: "PARTNEREK / MINIGAMES", listingTitle: "Minigames", listingTail: "szerverek", listingDescription: "Változatos játékmódok és pörgős közösségek.", empty: "Most még nincs Minigames partner a listában.",
    },
    oneblock: {
      key: "oneblock", theme: "oneblock", code: "MC / 005", visual: "EGY BLOKKBÓL INDULVA", kicker: "MCSERVER NETWORK┃HU / ONEBLOCK",
      top: "Egyetlen blokk.", bottom: "Új kaland.", description: "A semmiből építs saját világot. Fedezd fel az OneBlock szervereket, fejlődj lépésről lépésre, és alkoss valami különlegeset.",
      listingKicker: "PARTNEREK / ONEBLOCK", listingTitle: "OneBlock", listingTail: "világok", listingDescription: "Kreatív fejlődés egyetlen blokkból indulva.", empty: "Most még nincs OneBlock partner a listában.",
    },
    skypvp: {
      key: "skypvp", theme: "skypvp", code: "MC / 006", visual: "ÉGI SZIGETEK", kicker: "MCSERVER NETWORK┃HU / SKY PVP",
      top: "A csata", bottom: "az égben vár.", description: "Harcolj lebegő szigeteken, szerezz felszerelést, és bizonyíts a magasban. Fedezd fel a SkyPvP közösségeket.",
      listingKicker: "PARTNEREK / SKY PVP", listingTitle: "SkyPvP", listingTail: "szerverek", listingDescription: "Lebegő szigetek, izgalmas harcok és ritka loot.", empty: "Most még nincs SkyPvP partner a listában.",
    },
    duels: {
      key: "duels", theme: "duels", code: "MC / 007", visual: "PÁRBAJRA KÉSZ", kicker: "MCSERVER NETWORK┃HU / PÁRBAJ ARÉNA",
      top: "Ketten léptek be.", bottom: "Egy győztes lesz.", description: "Állj ki más játékosok ellen, finomítsd a technikád, és találd meg a következő párbajodat a Duels szervereken.",
      listingKicker: "PARTNEREK / DUELS", listingTitle: "Duels", listingTail: "arénák", listingDescription: "Párbajok, kompetitív játékmenet és skillalapú kihívások.", empty: "Most még nincs Duels partner a listában.",
    },
    other: {
      key: "other", theme: "other", code: "MC / 008", visual: "ÚJ KALANDOK", kicker: "MCSERVER NETWORK┃HU / TOVÁBBI VILÁGOK",
      top: "A következő", bottom: "kalandod vár.", description: "Egyedi játékmódok és különleges közösségek, amelyek nem férnek bele egyetlen kategóriába sem. Fedezd fel őket.",
      listingKicker: "PARTNEREK / EGYÉB JÁTÉKMÓDOK", listingTitle: "Egyéb", listingTail: "közösségek", listingDescription: "Különleges szerverek és új élmények.", empty: "Most még nincs további partner a listában.",
    },
    all: {
      key: "all", theme: "all", code: "MC / 000", visual: "KÖZÖSSÉGEK FELFEDEZÉSE", kicker: "MCSERVER NETWORK┃HU / SZERVERLISTA",
      top: "Találd meg a", bottom: "következő világod.", description: "Fedezd fel a teljes Minecraft partnerhálózatot. Keress játékmód, szervernév vagy címke alapján, és csatlakozz a neked való közösséghez.",
      listingKicker: "MCSERVER NETWORK┃HU / ÖSSZES SZERVER", listingTitle: "Összes", listingTail: "partner", listingDescription: "Minden közösség egy helyen, kategóriák szerint rendezve.", empty: "Még nincs megjeleníthető partner.",
    },
  };

  const bootstrapElement = document.getElementById("initial-page-data");
  let bootstrap = {};
  try { bootstrap = bootstrapElement ? JSON.parse(bootstrapElement.textContent || "{}") : {}; } catch (error) { console.error("Szerveroldali kezdőadat hibás JSON:", error); }
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  const pathSlug = path === "/partnerek" ? "all" : path === "/" ? "home" : path === "/egyeb" ? "other" : path.slice(1);
  const slug = document.body.dataset.page || bootstrap.page || pathSlug;
  const page = PAGE_THEMES[slug] || PAGE_THEMES.home;
  const CAT_COLORS = { kitpvp: "#e2a932", kingdoms: "#b983ea", smp: "#7cc25b", minigames: "#6a8fee", oneblock: "#4fd0b0", skypvp: "#8cc6f4", duels: "#e2514a", other: "#dc8e62" };
  const DEFAULT_CATEGORIES = [
    { key: "kitpvp", name: "KitPvP", emoji: "⚡", color: CAT_COLORS.kitpvp, count: 0 },
    { key: "kingdoms", name: "Kingdoms", emoji: "👑", color: CAT_COLORS.kingdoms, count: 0 },
    { key: "smp", name: "SMP", emoji: "👥", color: CAT_COLORS.smp, count: 0 },
    { key: "minigames", name: "Minigames", emoji: "🎮", color: CAT_COLORS.minigames, count: 0 },
    { key: "oneblock", name: "OneBlock", emoji: "🌍", color: CAT_COLORS.oneblock, count: 0 },
    { key: "skypvp", name: "SkyPvP", emoji: "☁️", color: CAT_COLORS.skypvp, count: 0 },
    { key: "duels", name: "Duels", emoji: "⚔️", color: CAT_COLORS.duels, count: 0 },
    { key: "other", name: "Egyéb", emoji: "🪽", color: CAT_COLORS.other, count: 0 },
  ];
  const state = {
    partners: Array.isArray(bootstrap.partners) ? bootstrap.partners : [],
    categories: Array.isArray(bootstrap.categories) && bootstrap.categories.length ? bootstrap.categories : DEFAULT_CATEGORIES.map((item) => ({ ...item })),
    query: "", sort: "newest", loading: false, requestInFlight: false,
  };

  const $ = (id) => document.getElementById(id);
  const contentArea = $("content-area");
  const searchInput = $("search-input");
  const sortSelect = $("sort-select");
  const statusMessage = $("status-message");

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }

  function partnerCategories(partner) {
    if (Array.isArray(partner.categories) && partner.categories.length) return partner.categories;
    return partner.category ? [partner.category] : ["other"];
  }

  function categoryFor(key) {
    const found = state.categories.find((category) => category.key === key) || { key, name: key, emoji: "✧", color: "#cfb594" };
    return { ...found, color: CAT_COLORS[key] || found.color };
  }

  function safeInviteUrl(value) {
    if (typeof value !== "string") return null;
    try {
      const url = new URL(value);
      if (url.protocol !== "https:" || !["discord.gg", "www.discord.gg", "discord.com", "www.discord.com"].includes(url.hostname.toLowerCase())) return null;
      if (!/^\/(?:invite\/)?[A-Za-z0-9-]+\/?$/.test(url.pathname)) return null;
      return url.href;
    } catch (_error) { return null; }
  }

  function safeIconUrl(value) {
    if (typeof value !== "string") return null;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === "cdn.discordapp.com" && url.pathname.startsWith("/icons/") ? url.href : null;
    } catch (_error) { return null; }
  }

  function showToast(message) {
    statusMessage.textContent = message;
    statusMessage.hidden = false;
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => { statusMessage.hidden = true; }, 2800);
  }

  async function fetchJson(url, timeoutMs = 18000) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error(`${url} – HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (error.name === "AbortError") throw new Error(`${url} – a kérés időtúllépés miatt leállt (${timeoutMs / 1000} mp).`);
      throw error;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function setupPage() {
    const isHome = page.key === "home";
    document.body.dataset.page = page.key;
    $("home-landing").hidden = !isHome;
    $("hero-section").hidden = isHome;
    document.querySelector(".metrics-strip").hidden = isHome;
    document.querySelector(".mode-explorer").hidden = isHome;
    $("servers").hidden = isHome;
    document.querySelector(".network-cta").hidden = isHome;
    const hero = $("hero-section");
    hero.dataset.theme = page.theme;
    $("hero-kicker").textContent = page.kicker;
    const title = $("hero-title");
    title.replaceChildren(document.createTextNode(page.top));
    title.append(document.createElement("br"));
    const accent = node("em", "", page.bottom);
    title.append(accent);
    $("hero-description").textContent = page.description;
    $("visual-label-text").textContent = page.visual;
    $("hero-page-code").textContent = page.code;
    $("listing-kicker").textContent = page.listingKicker;
    $("listing-title").replaceChildren(document.createTextNode(page.listingTitle + " "));
    $("listing-title").append(node("span", "", page.listingTail));
    $("listing-description").textContent = page.listingDescription;
    document.title = page.key === "home"
      ? "MCSERVER NETWORK┃HU – Magyar Minecraft közösség"
      : `${page.listingTitle} ${page.listingTail} – MCSERVER NETWORK┃HU`;
    document.querySelector('meta[name="description"]').setAttribute("content", page.description);
    document.querySelector('meta[property="og:title"]').setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]').setAttribute("content", page.description);
    document.querySelectorAll("[data-nav]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === page.key);
    });
    if (page.key === "all") $("hero-primary-action").setAttribute("href", "#servers");
    $("year-now").textContent = String(new Date().getFullYear());
  }

  function visiblePartners() {
    const needle = state.query.trim().toLocaleLowerCase("hu");
    const selected = state.partners.filter((partner) => {
      if (!needle) return true;
      return [partner.name, partner.description, ...(partner.tags || []), ...partnerCategories(partner).map((key) => categoryFor(key).name)]
        .join(" ").toLocaleLowerCase("hu").includes(needle);
    });
    if (state.sort === "name") selected.sort((a, b) => a.name.localeCompare(b.name, "hu"));
    else if (state.sort === "members") selected.sort((a, b) => (b.member_count || 0) - (a.member_count || 0));
    else selected.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
    return selected;
  }

  function createPartnerCard(partner) {
    const card = node("article", "server-card");
    card.dataset.cat = partnerCategories(partner)[0];
    const top = node("div", "server-card-top");
    const logo = node("div", "server-logo");
    const iconUrl = safeIconUrl(partner.icon_url);
    if (iconUrl) {
      const image = node("img");
      image.src = iconUrl;
      image.alt = `${partner.name} szerverikonja`;
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.addEventListener("error", () => { logo.replaceChildren(node("span", "", (partner.name || "?").slice(0, 1).toUpperCase())); });
      logo.append(image);
    } else logo.append(node("span", "", (partner.name || "?").slice(0, 1).toUpperCase()));

    const nameGroup = node("div", "server-name-group");
    nameGroup.append(node("h3", "server-name", partner.name || "Ismeretlen közösség"));
    nameGroup.append(node("span", "server-type", "DISCORD COMMUNITY"));
    top.append(logo, nameGroup);
    const verified = node("span", "server-mark", "✦");
    verified.title = "Partnerközösség";
    top.append(verified);
    card.append(top);

    card.append(node("p", "server-description", partner.description || "Ehhez a szerverhez még nem tartozik leírás."));

    const categories = node("div", "server-categories");
    partnerCategories(partner).forEach((key) => {
      const category = categoryFor(key);
      const tag = node("span", "server-category-tag", `${category.emoji} ${category.name}`);
      tag.style.setProperty("--tag-color", category.color || "#8993a4");
      categories.append(tag);
    });
    card.append(categories);

    const tags = node("div", "server-keywords");
    (partner.tags || []).slice(0, 4).forEach((tag) => tags.append(node("span", "server-keyword", tag)));
    if (tags.childElementCount) card.append(tags);

    if (partner.status === "expired_link") card.append(node("div", "server-warning", "⚠ A meghívó jelenleg nem érvényes."));

    const footer = node("div", "server-card-footer");
    const playerInfo = node("div", "player-metrics");
    playerInfo.append(node("span", "player-count", `♟ ${formatNumber(partner.member_count)}`));
    const online = node("span", "online-count");
    online.append(node("i", "online-indicator"));
    online.append(document.createTextNode(formatNumber(partner.online_count)));
    playerInfo.append(online);
    footer.append(playerInfo);
    const invite = safeInviteUrl(partner.invite_url);
    if (invite) {
      const join = node("a", "join-server-button", "Csatlakozás");
      join.href = invite;
      join.target = "_blank";
      join.rel = "noopener noreferrer";
      join.append(node("span", "", "↗"));
      join.setAttribute("aria-label", `${partner.name} Discord-szerveréhez csatlakozás`);
      footer.append(join);
    } else footer.append(node("span", "invite-unavailable", "Meghívó nem elérhető"));
    card.append(footer);
    return card;
  }

  function formatNumber(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
    return new Intl.NumberFormat("hu-HU", { maximumFractionDigits: 0 }).format(Number(value));
  }

  function renderPartners() {
    contentArea.replaceChildren();
    const partners = visiblePartners();
    $("result-count").textContent = `${formatNumber(partners.length)} ${partners.length === 1 ? "partner szerver" : "partner szerver"}`;
    if (!partners.length) {
      const empty = node("div", "empty-directory");
      empty.append(node("div", "empty-glyph", "✧"));
      empty.append(node("h3", "", page.empty));
      empty.append(node("p", "", state.query ? "Próbálj más keresőkifejezést vagy töröld a szűrőt." : "Amint új partnerhirdetés érkezik, itt fog megjelenni."));
      contentArea.append(empty);
      return;
    }

    if (page.key === "all") {
      const visibleIds = new Set(partners.map((partner) => partner.id));
      state.categories.forEach((category) => {
        const group = partners.filter((partner) => partnerCategories(partner).includes(category.key));
        if (!group.length) return;
        const section = node("section", "directory-category-group");
        section.dataset.cat = category.key;
        const heading = node("div", "directory-category-heading");
        const badge = node("span", "category-heading-emoji", category.emoji);
        badge.style.setProperty("--category-color", category.color || "#8993a4");
        const titleWrap = node("div", "");
        titleWrap.append(node("h3", "", category.name));
        titleWrap.append(node("p", "", `${group.length} megjelenés ebben a kategóriában`));
        heading.append(badge, titleWrap);
        section.append(heading);
        const grid = node("div", "partner-grid");
        group.forEach((partner) => grid.append(createPartnerCard(partner)));
        section.append(grid);
        contentArea.append(section);
      });
      // Keep any partner with an unrecognized category visible instead of silently omitting it.
      const knownKeys = new Set(state.categories.map((category) => category.key));
      const unmatched = partners.filter((partner) => !partnerCategories(partner).some((key) => knownKeys.has(key)));
      if (unmatched.length) {
        const grid = node("div", "partner-grid");
        unmatched.forEach((partner) => grid.append(createPartnerCard(partner)));
        contentArea.append(grid);
      }
      if (!visibleIds.size) contentArea.append(node("p", "empty-directory", page.empty));
    } else {
      const grid = node("div", "partner-grid");
      partners.forEach((partner) => grid.append(createPartnerCard(partner)));
      contentArea.append(grid);
    }
  }

  function renderModeCounts() {
    state.categories.forEach((category) => {
      const route = CATEGORY_ROUTES[category.key] || "/egyeb";
      const links = document.querySelectorAll(`.mode-card[href="${route}"]`);
      links.forEach((link) => {
        const count = node("span", "mode-count", `${formatNumber(category.count || 0)} szerver`);
        const existing = link.querySelector(".mode-count");
        if (existing) existing.replaceWith(count);
        else link.querySelector(".mode-arrow")?.before(count);
      });
    });
  }

  async function loadData({ silent = false } = {}) {
    if (state.requestInFlight) return;
    state.requestInFlight = true;
    if (!silent && !state.partners.length && page.key !== "home" && !bootstrapElement) {
      contentArea.setAttribute("aria-busy", "true");
      contentArea.replaceChildren(node("div", "skeleton-card"), node("div", "skeleton-card"), node("div", "skeleton-card"));
      $("result-count").textContent = "Partnerek betöltése…";
    }

    try {
      const params = new URLSearchParams({ sort: state.sort });
      if (page.key !== "all" && page.key !== "home") params.set("category", page.key);

      // Render server cards as soon as the essential partner endpoint responds.
      // A slow statistics or site-config request must never keep the page skeleton visible.
      const partnerData = page.key === "home"
        ? []
        : await fetchJson(`/api/partners?${params}`, 9000);
      state.partners = Array.isArray(partnerData) ? partnerData : [];
      if (!state.categories.length) state.categories = DEFAULT_CATEGORIES.map((item) => ({ ...item }));
      if (page.key !== "home") renderPartners();
      contentArea.setAttribute("aria-busy", "false");

      const [categoryResult, statsResult, siteResult] = await Promise.allSettled([
        fetchJson("/api/categories", 5000),
        fetchJson("/api/stats", 5000),
        fetchJson("/api/site", 5000),
      ]);
      const categoryData = categoryResult.status === "fulfilled" && Array.isArray(categoryResult.value)
        ? categoryResult.value : DEFAULT_CATEGORIES.map((item) => ({ ...item }));
      const stats = statsResult.status === "fulfilled"
        ? statsResult.value : { total: state.partners.length, categories: categoryData };
      const site = siteResult.status === "fulfilled" ? siteResult.value : {};

      state.categories = categoryData;
      const communityName = site.community_name || "MCSERVER NETWORK┃HU";
      $("brand-title").textContent = communityName;
      $("footer-community-name").textContent = communityName;
      $("metric-total").textContent = formatNumber(page.key === "all" ? stats.total : state.partners.length);
      $("metric-categories").textContent = String(state.categories.length).padStart(2, "0");
      if ($("home-total-partners")) $("home-total-partners").textContent = formatNumber(stats.total);
      if ($("home-total-categories")) $("home-total-categories").textContent = String(state.categories.length).padStart(2, "0");
      document.querySelector('meta[property="og:site_name"]').setAttribute("content", communityName);
      renderModeCounts();
      if (page.key !== "home") renderPartners();

      const auxiliaryFailed = [categoryResult, statsResult, siteResult].some((item) => item.status !== "fulfilled");
      if (auxiliaryFailed && !silent) showToast("A szerverlista betöltődött. Egy kiegészítő adat most nem érhető el.");
      else if (silent && !auxiliaryFailed) showToast("A partnerlista frissült.");
    } catch (error) {
      contentArea.setAttribute("aria-busy", "false");
      if (state.partners.length) { showToast("A frissítés nem sikerült, a korábbi adatok láthatók."); return; }
      const panel = node("div", "empty-directory error-directory");
      panel.append(node("div", "empty-glyph", "!"));
      panel.append(node("h3", "", "Nem sikerült betölteni a szervereket"));
      panel.append(node("p", "", error.message || "Ellenőrizd a kapcsolatot, majd próbáld újra."));
      const retry = node("button", "button button-primary", "Újrapróbálás");
      retry.type = "button";
      retry.addEventListener("click", () => loadData());
      panel.append(retry);
      contentArea.replaceChildren(panel);
      $("result-count").textContent = "A partnerlista nem érhető el";
    } finally {
      state.loading = false;
      state.requestInFlight = false;
      window.__mcPartnerAppReady = true;
    }
  }

  searchInput.addEventListener("input", () => { state.query = searchInput.value; if (page.key !== "home") renderPartners(); });
  sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; if (page.key !== "home") loadData(); });
  $("refresh-button").addEventListener("click", () => loadData({ silent: true }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      if (page.key !== "home") { event.preventDefault(); searchInput.focus(); }
    }
  });
  const mobileToggle = $("mobile-menu-toggle");
  mobileToggle.addEventListener("click", () => {
    const opened = document.body.classList.toggle("mobile-nav-open");
    mobileToggle.setAttribute("aria-expanded", String(opened));
  });
  document.querySelectorAll(".primary-nav a").forEach((link) => link.addEventListener("click", () => {
    document.body.classList.remove("mobile-nav-open");
    mobileToggle.setAttribute("aria-expanded", "false");
  }));

  try {
    setupPage();
    window.__mcPartnerAppStarted = true;
    if (page.key !== "home") {
      if (state.partners.length || bootstrapElement) renderPartners();
      contentArea.setAttribute("aria-busy", "false");
    }
    if (bootstrap.stats) {
      $("metric-total").textContent = formatNumber(page.key === "all" ? bootstrap.stats.total : state.partners.length);
      $("metric-categories").textContent = String(state.categories.length).padStart(2, "0");
      if ($("home-total-partners")) $("home-total-partners").textContent = formatNumber(bootstrap.stats.total);
      if ($("home-total-categories")) $("home-total-categories").textContent = String(state.categories.length).padStart(2, "0");
      renderModeCounts();
    }
    window.__mcPartnerAppReady = Boolean(bootstrapElement);
    loadData();
    window.setInterval(() => loadData({ silent: true }), 60_000);
  } catch (error) {
    console.error("MCSERVER frontend inicializálási hiba:", error);
    contentArea.setAttribute("aria-busy", "false");
    contentArea.replaceChildren();
    const panel = node("div", "empty-directory error-directory");
    panel.append(node("div", "empty-glyph", "!"));
    panel.append(node("h3", "", "Nem sikerült elindítani a megjelenítőt"));
    panel.append(node("p", "", String(error && error.message ? error.message : error)));
    contentArea.append(panel);
    $("result-count").textContent = "Megjelenítési hiba";
    window.__mcPartnerAppStarted = true;
    window.__mcPartnerAppReady = false;
  }
})();
