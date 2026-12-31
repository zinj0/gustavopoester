/* ======================================
   GUSTAVO POESTER
   SCRIPT.JS
====================================== */


/* ===========================
   MENU MOBILE
=========================== */

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const mobileLayout = window.matchMedia("(max-width: 820px)");

// Na prévia local, abrir a pasta não carrega o index.html automaticamente.
if (location.protocol === "file:") {
    sidebar.querySelectorAll(".logo, nav a").forEach(link => {
        link.href = new URL("index.html", link.href).href;
    });
} else if (location.pathname.endsWith("/index.html")) {
    history.replaceState(history.state, "", "./" + location.search + location.hash);
}

function setMenuOpen(open) {
    sidebar.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.setAttribute("aria-controls", sidebar.id);
setMenuOpen(false);
menuToggle.addEventListener("click", () => {
    setMenuOpen(!sidebar.classList.contains("open"));
});


/* Fecha o menu ao clicar fora */

document.addEventListener("click", (e) => {

    if (
        mobileLayout.matches &&
        !sidebar.contains(e.target) &&
        !menuToggle.contains(e.target)
    ) {

        setMenuOpen(false);

    }

});


/* Anima apenas o conteúdo ao navegar pelo menu. */
const pageContent = document.querySelector("main.content");
let pageExit;

function animatePageExit() {
    const timing = {duration:200, easing:"ease-in", fill:"forwards"};
    const hero = pageContent.querySelector(".hero");
    const style = hero && getComputedStyle(hero);
    const maskImage = style?.getPropertyValue("--iris-mask");

    if (maskImage) {
        // Se o clique vier durante a abertura, fechar a partir do tamanho atual.
        return hero.animate([
            {maskImage, maskSize:style.maskSize},
            {maskImage, maskSize:"0px 0px"}
        ], timing);
    }

    return pageContent.animate([{opacity:0, transform:"translateY(-7px)"}], timing);
}

document.querySelectorAll(".sidebar a").forEach(link => {

    link.addEventListener("click", event => {

        if (mobileLayout.matches) setMenuOpen(false);

        if (!link.matches(".logo, nav a") || event.defaultPrevented ||
            event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
            link.target || link.hasAttribute("download") || link.href === window.location.href ||
            !pageContent?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        event.preventDefault();
        if (pageExit) return;
        pageExit = animatePageExit();
        pageExit.onfinish = () => window.location.assign(link.href);
    });

});

// Ao voltar pelo histórico, desfazer a saída da página restaurada.
window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    pageExit?.cancel();
    pageExit = null;
});


/* No celular, as categorias da loja ficam sempre visíveis no menu. */
const shopMenu = document.querySelector(".shop-menu");
const shopButton = shopMenu.querySelector("button");

function setShopOpen(open) {
    shopButton.setAttribute("aria-expanded", String(open));
}

shopMenu.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") setShopOpen(true);
});

shopMenu.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") setShopOpen(false);
});

shopButton.addEventListener("click", () => {
    setShopOpen(shopButton.getAttribute("aria-expanded") !== "true");
});

shopMenu.addEventListener("focusout", event => {
    if (!shopMenu.contains(event.relatedTarget)) setShopOpen(false);
});

document.addEventListener("click", event => {
    if (!shopMenu.contains(event.target)) setShopOpen(false);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setShopOpen(false);
});


/* ===========================
   TROCA DE IDIOMA
=========================== */

const sharedTranslations = {

    pt: {
        works: "Obras",
        exhibitions: "Exposições",
        shop: "Loja",
        prints: "Prints",
        bio: "Bio",
        seriesCakes: "Tortas",
        seriesCandles: "Velas",
        seriesClowns: "Palhaços",
        seriesCarousels: "Carrosséis",
        seriesCathedral: "Catedráis",
        seriesBurial: "O Enterro",
        seriesBurialShort: "Enterro",
        seriesMeringues: "Merengues",
        seriesGlobe: "Globo",
        seriesGlobes: "Globos",
        seriesEntrails: "Entranhas",
        seriesAngels: "Anjos",
        exhibitionCoreomania: "Coreomania",
        exhibitionEntierro: "Entierro",
        exhibitionGoldIceBone: "Entre ouro, gelo e osso",
        exhibitionSusurros: "Susurros de Ensueño",
        marqueeSalonPalos: "Salon Palos (Palos 640, La Boca, Buenos Aires/AR) - abertura 20.11",
        filters: "Filtros",
        noWorks: "Nenhuma obra com esses filtros.",
        filterYear: "Ano:",
        filterExhibitions: "Exposições:",
        filterBackground: "Fundo:",
        filterMagenta: "Magenta",
        filterGreenBackground: "Verde",
        filterSeries: "Série:",
        filterOrientation: "Orientação:",
        filterSpatiality: "Espacialidade:",
        filterCollection: "Acervo:",
        vertical: "Vertical",
        horizontal: "Horizontal",
        painting: "Pintura",
        sculpture: "Escultura",
        publicCollectionFilter: "Artista",
        privateCollectionFilter: "Privado",
        artistCollection: "Acervo do artista",
        privateCollection: "Acervo privado",
        featuredExhibitions: "Principais exposições",
        readMore: "Ler mais",
        readLess: "Ler menos",
        exhibitionReview: "Crítica",
        collectiveExhibitions: "Exposições coletivas",
        imageCreditsPrefix: "Imagens:",
        expoGalleryLabel: "Galeria da exposição",
        workDetail: "Detalhe",
        openExhibitionGallery: "Abrir galeria da exposição",
        enlargeMedia: "Ampliar",
        openExternalArticle: "Abrir matéria externa",
        backToTop: "Voltar ao topo",
        openMenu: "Abrir menu",
        studioVideo: "Vídeo do ateliê de Gustavo Poester",
        bioImageAlt: "Retrato de Gustavo Poester em seu ateliê"
    },

    es: {
        works: "Obras",
        exhibitions: "Exposiciones",
        shop: "Tienda",
        prints: "Prints",
        bio: "Bio",
        seriesCakes: "Tortas",
        seriesCandles: "Velas",
        seriesClowns: "Payasos",
        seriesCarousels: "Carruseles",
        seriesCathedral: "Catedrales",
        seriesBurial: "El entierro",
        seriesBurialShort: "Entierro",
        seriesMeringues: "Merengues",
        seriesGlobe: "Globo",
        seriesGlobes: "Globos",
        seriesEntrails: "Entrañas",
        seriesAngels: "Ángeles",
        exhibitionCoreomania: "Coreomania",
        exhibitionEntierro: "Entierro",
        exhibitionGoldIceBone: "Entre oro, hielo y hueso",
        exhibitionSusurros: "Susurros de Ensueño",
        marqueeSalonPalos: "Salon Palos (Palos 640, La Boca, Buenos Aires/AR) - inauguración 20.11",
        filters: "Filtros",
        noWorks: "No hay obras con estos filtros.",
        filterYear: "Año:",
        filterExhibitions: "Exposiciones:",
        filterBackground: "Fondo:",
        filterMagenta: "Magenta",
        filterGreenBackground: "Verde",
        filterSeries: "Serie:",
        filterOrientation: "Orientación:",
        filterSpatiality: "Espacialidad:",
        filterCollection: "Acervo:",
        vertical: "Vertical",
        horizontal: "Horizontal",
        painting: "Pintura",
        sculpture: "Escultura",
        publicCollectionFilter: "Artista",
        privateCollectionFilter: "Privado",
        artistCollection: "Acervo del artista",
        privateCollection: "Acervo privado",
        featuredExhibitions: "Principales exposiciones",
        readMore: "Leer más",
        readLess: "Leer menos",
        exhibitionReview: "Crítica",
        reviewTranslation: "Traducción libre del portugués",
        collectiveExhibitions: "Exposiciones colectivas",
        imageCreditsPrefix: "Imágenes:",
        expoGalleryLabel: "Galería de la exposición",
        workDetail: "Detalle",
        openExhibitionGallery: "Abrir galería de la exposición",
        enlargeMedia: "Ampliar",
        openExternalArticle: "Abrir nota externa",
        backToTop: "Volver arriba",
        openMenu: "Abrir menú",
        studioVideo: "Video del taller de Gustavo Poester",
        bioImageAlt: "Retrato de Gustavo Poester en su taller"
    },

    en: {
        works: "Works",
        exhibitions: "Exhibitions",
        shop: "Shop",
        prints: "Prints",
        bio: "Bio",
        seriesCakes: "Cakes",
        seriesCandles: "Candles",
        seriesClowns: "Clowns",
        seriesCarousels: "Carousels",
        seriesCathedral: "Cathedrals",
        seriesBurial: "The Burial",
        seriesBurialShort: "Burial",
        seriesMeringues: "Meringues",
        seriesGlobe: "Globe",
        seriesGlobes: "Globes",
        seriesEntrails: "Entrails",
        seriesAngels: "Angels",
        exhibitionCoreomania: "Coreomania",
        exhibitionEntierro: "Entierro",
        exhibitionGoldIceBone: "Between gold, ice and bone",
        exhibitionSusurros: "Susurros de Ensueño",
        marqueeSalonPalos: "Salon Palos (Palos 640, La Boca, Buenos Aires/AR) - opening 20.11",
        filters: "Filters",
        noWorks: "No works match these filters.",
        filterYear: "Year:",
        filterExhibitions: "Exhibitions:",
        filterBackground: "Background:",
        filterMagenta: "Magenta",
        filterGreenBackground: "Green",
        filterSeries: "Series:",
        filterOrientation: "Orientation:",
        filterSpatiality: "Spatiality:",
        filterCollection: "Collection:",
        vertical: "Vertical",
        horizontal: "Horizontal",
        painting: "Painting",
        sculpture: "Sculpture",
        publicCollectionFilter: "Artist",
        privateCollectionFilter: "Private",
        artistCollection: "Artist collection",
        privateCollection: "Private collection",
        featuredExhibitions: "Main exhibitions",
        readMore: "Read more",
        readLess: "Read less",
        exhibitionReview: "Review",
        reviewTranslation: "Freely translated from Portuguese",
        collectiveExhibitions: "Group exhibitions",
        imageCreditsPrefix: "Images:",
        expoGalleryLabel: "Exhibition gallery",
        workDetail: "Detail",
        openExhibitionGallery: "Open exhibition gallery",
        enlargeMedia: "Enlarge",
        openExternalArticle: "Open external article",
        backToTop: "Back to top",
        openMenu: "Open menu",
        studioVideo: "Video of Gustavo Poester's studio",
        bioImageAlt: "Portrait of Gustavo Poester in his studio"
    }

};

let currentLang = "pt";

const langButtons = document.querySelectorAll("[data-lang]");

langButtons.forEach(button => {

    button.addEventListener("click", () => {

        const lang = button.dataset.lang;

        changeLanguage(lang);
        localStorage.setItem("siteLanguage", lang);

        langButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

    });

});


function changeLanguage(lang) {

    currentLang = lang;
    document.documentElement.lang = lang === "en" ? "en" : lang === "es" ? "es" : "pt-BR";

    const portfolio = document.querySelector(".bio-download");
    if (portfolio) {
        portfolio.href = `../downloads/gustavo-poester-portfolio-cv-${lang}.pdf`;
        portfolio.hreflang = document.documentElement.lang;
    }

    const pageTranslations = typeof translations !== "undefined" && translations[lang]
        ? translations[lang]
        : {};
    const langTranslations = {
        ...sharedTranslations[lang],
        ...pageTranslations
    };

    document.querySelectorAll("[data-i18n]").forEach(element => {

        const key = element.dataset.i18n;

        if (langTranslations[key]) {

            element.textContent = langTranslations[key];

        }

    });

    document.querySelectorAll("[data-i18n-html]").forEach(element => {

        const key = element.dataset.i18nHtml;

        if (langTranslations[key]) {

            element.innerHTML = langTranslations[key];

        }

    });

    document.querySelectorAll("[data-i18n-alt]").forEach(element => {

        const key = element.dataset.i18nAlt;

        if (langTranslations[key]) {

            element.alt = langTranslations[key];

        }

    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach(element => {

        const key = element.dataset.i18nAriaLabel;

        if (langTranslations[key]) {

            element.setAttribute("aria-label", langTranslations[key]);

        }

    });

    updateWorkLabels();
    updateExpoLabels();

}

const savedLanguage = localStorage.getItem("siteLanguage") || "pt";

if (sharedTranslations[savedLanguage]) {

    changeLanguage(savedLanguage);

    langButtons.forEach(button => {

        button.classList.toggle("active", button.dataset.lang === savedLanguage);

    });

}


/* ===========================
   PAUSAR VÍDEO
=========================== */

const video = document.querySelector("video");

document.addEventListener("visibilitychange", () => {

    if (!video) return;

    if (document.hidden) {

        video.pause();

    } else {

        video.play();

    }

});


/* ===========================
   REINICIAR MENU AO REDIMENSIONAR
=========================== */

mobileLayout.addEventListener("change", () => setMenuOpen(false));


/* ===========================
   MARQUEE
=========================== */

const marquee = document.getElementById("marqueeTrack");

if (marquee) {

    const originals = Array.from(marquee.children);

    function fillMarquee() {

        const gap = parseFloat(getComputedStyle(marquee).columnGap) || 0;
        const distance = originals.reduce((width, item) => width + item.getBoundingClientRect().width + gap, 0);

        if (!distance) return;

        marquee.querySelectorAll("[data-marquee-copy]").forEach(item => item.remove());

        // Keep enough copies visible throughout one complete announcement cycle.
        const copies = Math.ceil((marquee.parentElement.clientWidth + gap) / distance);
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < copies; i++) {
            originals.forEach(item => {
                const copy = item.cloneNode(true);
                copy.dataset.marqueeCopy = "";
                copy.setAttribute("aria-hidden", "true");
                copy.tabIndex = -1;
                fragment.appendChild(copy);
            });
        }

        marquee.appendChild(fragment);
        marquee.style.setProperty("--marquee-distance", `${distance}px`);
        marquee.classList.add("is-ready");

    }

    fillMarquee();

    const marqueeObserver = new ResizeObserver(fillMarquee);
    marqueeObserver.observe(marquee.parentElement);
    originals.forEach(item => marqueeObserver.observe(item));
    document.fonts.ready.then(fillMarquee);

}


/* ===========================
   LIGHTBOX OBRAS
=========================== */

const worksGrid = document.getElementById("worksGrid");
const exposGrid = document.getElementById("exposGrid");
// Stable catalog IDs in display order, independent of titles and insertion dates.
const workDiptychs = [
    {left:"2605", right:"2608", wide:true}, // O Enterro, A Banda
    {left:"2606", right:"2607"} // Merengue #7, Merengue #8
];

function encodeImagePath(path) {

    return path.split("/").map(part => encodeURIComponent(part)).join("/");

}

function localizedText(value) {

    if (!value) return "";

    if (typeof value === "string") return value;

    return value[currentLang] || value.pt || value.es || value.en || "";

}

function formatDimensions(dimensions) {

    if (!dimensions) return "";

    return `${dimensions.replaceAll("x", " x ")} cm`;

}

function workCollection(work) {
    if (!work.availability) return "";
    return work.availability.trim().toLowerCase().startsWith("disp") ? "artist" : "private";
}

function normalizeFilterValue(value) {

    let normalized = (value || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replaceAll(".", "");

    normalized = normalized.replace(/^fundo\s+/, "");

    if (normalized === "merengue") {

        return "merengues";

    }

    return normalized;

}

function translateTechnique(technique) {

    const normalized = normalizeFilterValue(technique);
    const dictionary = {
        pt: {
            "oleo sobre tela": "óleo sobre tela",
            "oleo e poliuretano sobre tela": "óleo e poliuretano sobre tela",
            "parafina pigmentada e monitor lcd": "parafina pigmentada e monitor LCD",
            "parafina e tinta de artesanato": "parafina e tinta de artesanato"
        },
        es: {
            "oleo sobre tela": "óleo sobre tela",
            "oleo e poliuretano sobre tela": "óleo y poliuretano sobre tela",
            "parafina pigmentada": "parafina pigmentada",
            "parafina pigmentada e monitor lcd": "parafina pigmentada y monitor LCD",
            "parafina e tinta de artesanato": "parafina y pintura artesanal"
        },
        en: {
            "oleo sobre tela": "oil on canvas",
            "oleo e poliuretano sobre tela": "oil and polyurethane on canvas",
            "parafina pigmentada": "pigmented paraffin",
            "parafina pigmentada e monitor lcd": "pigmented paraffin and LCD monitor",
            "parafina e tinta de artesanato": "paraffin and craft paint"
        }
    };

    return dictionary[currentLang]?.[normalized] || (technique || "").toLowerCase();

}

function workCaptionParts(work) {

    return [
        translateTechnique(work.technique),
        work.year,
        formatDimensions(work.dimensions)
    ].filter(Boolean);

}

function plainWorkCaption(work) {

    const parts = workCaptionParts(work);

    return [work.title, ...parts].filter(Boolean).join(", ");

}

function setWorkCaption(label, work) {
    const info = workCaptionParts(work);
    const title = document.createElement("strong");
    title.textContent = work.title || "";
    const medium = document.createElement("span");
    medium.textContent = info.slice(0, -2).join(", ");
    const measurements = document.createElement("span");
    measurements.textContent = info.slice(-2).join(", ");
    label.replaceChildren();
    const groups = [title, medium, measurements].filter(group => group.textContent);
    groups.forEach((group, index) => {
        group.className = "work-caption-part";
        if (index) label.append(" ");
        if (index < groups.length - 1) group.append(",");
        label.append(group);
    });
}

function buildWorkLabel(work) {
    const label = document.createElement("span");
    label.className = "work-label";
    setWorkCaption(label, work);
    return label;

}

function updateWorkLabels() {

    document.querySelectorAll(".work-card").forEach(card => {

        if (!card.workData) return;

        const oldLabel = card.querySelector(".work-label");
        const newLabel = buildWorkLabel(card.workData);
        const caption = plainWorkCaption(card.workData);
        const image = card.querySelector("img");

        card.setAttribute("aria-label", caption);

        if (image) {

            image.alt = caption;

        }

        if (oldLabel) {

            oldLabel.replaceWith(newLabel);

        } else {

            card.appendChild(newLabel);

        }

    });

}

function workGridScale(work, reference) {
    const [width, height] = (work.dimensions || "").split("x").map(Number);
    if (!(width > 0 && height > 0)) return 1;

    // One grid column represents Catedral II. Soften the area contrast below it.
    const relativeArea = (width * height) / (90 * 120);
    const smallWorkBoost = Math.min(1, relativeArea) ** -0.25;
    const media = window.worksMedia?.[work.image];
    if (reference && media && work.spatiality === "pintura") {
        const scale = height / 120 * (reference.height / reference.width);
        return scale * (media.width / media.height) * smallWorkBoost;
    }
    return width / 90 * smallWorkBoost;
}

function loadWorkPhoto(image, source, original, onError = null) {
    image.decoding = "async";
    image.onload = () => image.classList.add("is-loaded");
    image.onerror = source === original ? onError : () => {
        image.onerror = onError;
        image.src = encodeImagePath(original);
    };
    image.src = encodeImagePath(source);
}

if (worksGrid && window.worksCatalog) {
    const cathedral = window.worksCatalog.find(work => work.title === "Catedral II");
    const reference = window.worksMedia?.[cathedral?.image];
    // Limit each format as a group so wider photographs keep the same height.
    const widest = new Map();
    for (const work of window.worksCatalog) {
        if (work.hidden || !["90x120", "120x140"].includes(work.dimensions)) continue;
        widest.set(work.dimensions, Math.max(widest.get(work.dimensions) || 0, workGridScale(work, reference)));
    }

    const cardsById = new Map();
    window.worksCatalog.forEach(work => {
        if (work.hidden) return;

        const card = document.createElement("button");
        const orientationClass = work.orientation === "horizontal"
            ? "work-card-horizontal"
            : "work-card-vertical";

        card.className = `work-card ${orientationClass}`;
        card.type = "button";
        card.workData = work;
        card.setAttribute("aria-label", plainWorkCaption(work));
        card.dataset.title = work.title || "";
        card.dataset.info = workCaptionParts(work).join(", ");
        card.dataset.year = work.year || "";
        card.dataset.series = work.series || "";
        card.dataset.dimensions = work.dimensions || "";
        const scale = workGridScale(work, reference);
        card.style.setProperty("--work-scale", scale);
        if (widest.has(work.dimensions)) {
            card.style.setProperty("--width-share", scale / widest.get(work.dimensions));
        }
        card.dataset.orientation = work.orientation || "";
        card.dataset.spatiality = work.spatiality || "";
        card.dataset.collection = workCollection(work);
        card.dataset.background = work.background || "";

        if (work.image) {

            const image = document.createElement("img");
            image.alt = plainWorkCaption(work) || "Obra de Gustavo Poester";
            image.loading = "lazy";
            const media = work.tvPreview || window.worksMedia?.[work.image];
            if (media) {
                image.width = media.width;
                image.height = media.height;
                // Thumbnail rounding must not change the measured canvas height.
                if (widest.has(work.dimensions)) image.style.aspectRatio = media.width + " / " + media.height;
            }
            loadWorkPhoto(image, media?.frame || media?.thumbnail || work.image, work.image, () => {
                card.classList.add("work-card-placeholder");
                image.remove();
            });

            if (work.series === "Velas") {
                const sculpture = document.createElement("span");
                sculpture.className = "work-sculpture";
                if (work.tvPreview) {
                    const screen = galleryVideo(work.tvPreview, work.title);
                    screen.className = "work-tv";
                    screen.setAttribute("aria-hidden", "true");
                    sculpture.appendChild(screen);
                }
                sculpture.appendChild(image);
                card.appendChild(sculpture);
            } else {
                card.appendChild(image);
            }

        } else {

            card.classList.add("work-card-placeholder");

        }

        card.appendChild(buildWorkLabel(work));

        worksGrid.appendChild(card);
        cardsById.set(String(work.id), card);

    });

    for (const {left, right, wide} of workDiptychs) {
        const first = cardsById.get(left);
        const second = cardsById.get(right);
        if (!first || !second) continue;
        const pair = document.createElement("div");
        pair.className = "work-diptych";
        if (wide) pair.classList.add("work-diptych-wide");
        const anchor = first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? first : second;
        anchor.before(pair);
        pair.append(first, second);
    }

}

function expoTitle(expo) {

    return localizedText(expo.title);

}

function plainExpoCaption(expo) {

    return [
        expoTitle(expo),
        expo.year,
        expo.location
    ].filter(Boolean).join(", ");

}

function buildExpoLabel(expo) {

    const label = document.createElement("span");
    label.className = "expo-label";

    const title = document.createElement("strong");
    title.textContent = expoTitle(expo);
    label.appendChild(title);

    const info = [
        expo.year,
        expo.location
    ].filter(Boolean).join(", ");

    if (info) {

        label.append(`, ${info}`);

    }

    return label;

}

function updateExpoLabels() {

    document.querySelectorAll(".expo-feature").forEach(updateFeaturedExpo);

    document.querySelectorAll(".expo-card").forEach(card => {

        if (!card.expoData) return;

        const caption = plainExpoCaption(card.expoData);
        const oldLabel = card.querySelector(".expo-label");
        const newLabel = buildExpoLabel(card.expoData);
        const image = card.querySelector("img");

        const actionKey = card.expoData.externalUrl ? "openExternalArticle" : "openExhibitionGallery";
        card.setAttribute("aria-label", `${sharedTranslations[currentLang][actionKey]}: ${caption}`);

        if (image) {

            image.alt = caption;

        }

        if (oldLabel) {

            oldLabel.replaceWith(newLabel);

        } else {

            card.appendChild(newLabel);

        }

    });

}

function buildExpoCard(expo) {

    const card = document.createElement(expo.externalUrl ? "a" : "button");
    card.className = `expo-card${expo.galleryDisabled ? " expo-card-disabled" : ""}`;
    card.expoData = expo;

    if (expo.externalUrl) {

        card.href = expo.externalUrl;
        card.target = "_blank";
        card.rel = "noopener noreferrer";

    } else {

        card.type = "button";

    }

    card.setAttribute(
        "aria-label",
        `${sharedTranslations[currentLang][expo.externalUrl ? "openExternalArticle" : "openExhibitionGallery"]}: ${plainExpoCaption(expo)}`
    );

    const flyer = document.createElement("span");
    flyer.className = "expo-flyer";

    if (expo.flyer) {

        const image = document.createElement("img");
        image.src = encodeImagePath(expo.flyer);
        image.alt = plainExpoCaption(expo);
        image.loading = "lazy";

        image.addEventListener("error", () => {

            image.remove();
            flyer.classList.add("expo-placeholder");
            flyer.style.background = expo.flyerColor || "#ddd";

        });

        flyer.appendChild(image);

    } else {

        flyer.classList.add("expo-placeholder");
        flyer.style.background = expo.flyerColor || "#ddd";

    }

    card.appendChild(flyer);
    card.appendChild(buildExpoLabel(expo));

    return card;

}

function updateExpoToggle(toggle, expanded) {
    const t = sharedTranslations[currentLang];
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? t.readLess : t.readMore;
}

function updateFeaturedExpo(feature) {
    const expo = feature.expoData;
    const t = sharedTranslations[currentLang];
    const title = expoTitle(expo);
    feature.querySelector(".expo-title").textContent = title;
    feature.querySelector(".expo-meta").textContent = [
        localizedText(expo.artists), expo.year, localizedText(expo.location)
    ].filter(Boolean).join(" · ");
    const byline = feature.querySelector(".expo-byline");
    byline.hidden = !expo.byline;
    byline.textContent = localizedText(expo.byline);
    feature.querySelector(".expo-description").textContent = localizedText(expo.description);
    const toggle = feature.querySelector(".expo-toggle");
    updateExpoToggle(toggle, toggle.getAttribute("aria-expanded") === "true");
    if (expo.review) {
        const {url, title, author, publication, quote} = expo.review;
        const excerpt = feature.querySelector(".expo-quote");
        excerpt.hidden = false;
        excerpt.cite = url;
        excerpt.textContent = "“" + localizedText(quote) + "”";
        const link = feature.querySelector(".expo-review");
        link.hidden = false;
        link.href = url;
        link.textContent = [t.exhibitionReview + ": " + title, author, publication, t.reviewTranslation].filter(Boolean).join(" · ");
    }
    const credits = feature.querySelector(".expo-credits");
    credits.hidden = !localizedText(expo.credits);
    credits.textContent = credits.hidden ? "" : t.imageCreditsPrefix + " " + localizedText(expo.credits);
    feature.querySelector(".expo-strip").setAttribute("aria-label", t.expoGalleryLabel + ": " + title);
    feature.querySelectorAll(".expo-strip button").forEach(button => {
        const caption = localizedText(button.media.alt) || plainExpoCaption(expo);
        button.setAttribute("aria-label", t.enlargeMedia + ": " + caption);
        const image = button.querySelector("img");
        if (image) image.alt = caption;
    });
}

function animateExpoStrip(strip, direction) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const speed = 22; // pixels por segundo
    let frame, lastTime, remainder = 0;
    let lastLeft = strip.scrollLeft;
    let resumeAt = 0;

    function manualScroll() {
        resumeAt = performance.now() + 120;
        remainder = 0;
    }

    function tick(time) {
        frame = requestAnimationFrame(tick);
        const elapsed = Math.min(time - lastTime, 50);
        lastTime = time;
        if (reducedMotion.matches || time < resumeAt || expoLightbox?.classList.contains("open")) return;

        const limit = strip.scrollWidth - strip.clientWidth;
        if (limit <= 1) return;
        if (direction < 0 && strip.scrollLeft < strip.clientWidth) {
            const nextImage = strip.lastElementChild.querySelector("img");
            if (nextImage?.loading === "lazy") nextImage.loading = "eager";
        }
        remainder += speed * elapsed / 1000;
        if (remainder < 1 / window.devicePixelRatio) return;

        // Recicla a foto fora de vista e compensa sua largura para manter o enquadramento.
        let left = strip.scrollLeft + direction * remainder;
        if (left < 0) {
            const first = strip.firstElementChild;
            const previous = strip.lastElementChild;
            const image = previous.querySelector("img");
            if (image && !image.complete) {
                remainder = 0;
                return;
            }
            strip.prepend(previous);
            left += first.offsetLeft;
        } else if (left > limit) {
            left -= strip.children[1].offsetLeft;
            strip.append(strip.firstElementChild);
        }
        strip.scrollLeft = left;
        lastLeft = strip.scrollLeft;
        remainder = (left - lastLeft) * direction;
    }

    // Só a rolagem horizontal externa à animação precisa de prioridade.
    strip.addEventListener("focusin", manualScroll);
    strip.addEventListener("scroll", () => {
        if (strip.scrollLeft !== lastLeft) {
            lastLeft = strip.scrollLeft;
            manualScroll();
        }
    }, {passive:true});
    new IntersectionObserver(entries => {
        cancelAnimationFrame(frame);
        if (entries[entries.length - 1].isIntersecting) {
            lastTime = performance.now();
            frame = requestAnimationFrame(tick);
        }
    }).observe(strip);
}

function buildFeaturedExpo(expo) {
    const feature = document.getElementById("featuredExpo").content.firstElementChild.cloneNode(true);
    feature.expoData = expo;
    const header = feature.querySelector(".expo-feature-header");
    const toggle = header.querySelector(".expo-toggle");
    const text = header.querySelector(".expo-text");
    text.id = "expo-text-" + expo.id;
    toggle.setAttribute("aria-controls", text.id);

    function setExpanded(expanded) {
        updateExpoToggle(toggle, expanded);
        const viewport = header.closest(".expos-page");
        if (!expanded && header.getBoundingClientRect().top < viewport.getBoundingClientRect().top) {
            header.scrollIntoView({
                block:"start",
                behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
            });
        }
    }

    toggle.addEventListener("click", () => setExpanded(toggle.getAttribute("aria-expanded") !== "true"));
    toggle.addEventListener("keydown", event => {
        if (event.key === "Escape") setExpanded(false);
    });

    const strip = feature.querySelector(".expo-strip");
    const media = [{type:"image", src:expo.flyer}, ...expo.media].filter(item => item.src);

    media.forEach(entry => {
        const button = buildExpoMediaItem(entry, expo, true);
        button.type = "button";
        button.media = entry;
        button.expoData = expo;
        strip.appendChild(button);
    });
    animateExpoStrip(strip, expo.id === "el-entierro" ? -1 : 1);
    updateFeaturedExpo(feature);
    return feature;
}

function appendExpoGroup(groupKey, items, buildItem) {

    if (!items.length) return;

    const title = document.createElement("h2");
    title.className = "expo-section-title";
    title.dataset.i18n = groupKey;
    title.textContent = sharedTranslations[currentLang][groupKey];
    const group = document.createElement("section");
    group.className = groupKey === "featuredExhibitions" ? "expo-main" : "expo-collective";
    group.appendChild(title);
    exposGrid.appendChild(group);

    items
        .slice()
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
        .forEach(expo => {

            group.appendChild(buildItem(expo));

        });

}

if (exposGrid && window.exposCatalog) {

    const featuredExpos = window.exposCatalog.filter(expo => expo.category !== "collective");
    const collectiveExpos = window.exposCatalog.filter(expo => expo.category === "collective");

    appendExpoGroup("featuredExhibitions", featuredExpos, buildFeaturedExpo);
    appendExpoGroup("collectiveExhibitions", collectiveExpos, buildExpoCard);

}

const filterInputs = document.querySelectorAll(".works-toolbar input[data-filter]");
const extraFilters = document.querySelector(".works-filters");
const emptyWorks = document.querySelector(".works-empty");

if (extraFilters) {
    const button = extraFilters.querySelector(".filters-button");
    const setOpen = open => {
        if (open && button.getAttribute("aria-expanded") !== "true") {
            window.siteAnalytics?.track("filter_panel_open");
        }
        button.setAttribute("aria-expanded", String(open));
    };
    const series = document.querySelector(".works-series");
    const orientation = extraFilters.querySelector('[data-filter="orientation"]').closest("fieldset");

    function positionSeries() {
        setOpen(false);
        if (mobileLayout.matches) orientation.before(series);
        else extraFilters.before(series);
    }
    positionSeries();
    mobileLayout.addEventListener("change", positionSeries);

    extraFilters.addEventListener("pointerenter", event => {
        if (!mobileLayout.matches && event.pointerType === "mouse") setOpen(true);
    });
    extraFilters.addEventListener("pointerleave", event => {
        if (!mobileLayout.matches && event.pointerType === "mouse") setOpen(false);
    });
    button.addEventListener("click", event => {
        if (!mobileLayout.matches && event.pointerType === "mouse" && button.matches(":hover")) return;
        setOpen(button.getAttribute("aria-expanded") !== "true");
    });
    extraFilters.addEventListener("focusout", event => {
        if (event.relatedTarget && !extraFilters.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener("click", event => {
        if (!extraFilters.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", event => {
        if (event.key !== "Escape" || button.getAttribute("aria-expanded") !== "true") return;
        if (extraFilters.contains(document.activeElement)) button.focus();
        setOpen(false);
    });
}

function selectedFilters() {

    const filters = {};

    filterInputs.forEach(input => {

        if (!input.checked) return;

        const filterName = input.dataset.filter;

        if (!filters[filterName]) {

            filters[filterName] = [];

        }

        filters[filterName].push(normalizeFilterValue(input.value));

    });

    return filters;

}

function alignWorkCards() {
    // Dense placement can move a work to an earlier row or span two columns.
    // Measure the centers of the grid slots before aligning their contents.
    const cards = [...workCards].filter(card => !card.classList.contains("is-hidden"));
    cards.forEach(card => {
        card.style.removeProperty("justify-self");
        card.style.removeProperty("--nudge");
        const sculpture = card.querySelector(".work-sculpture");
        sculpture?.style.removeProperty("--available");
        sculpture?.style.removeProperty("--shift");
    });
    const grid = worksGrid.getBoundingClientRect();
    const center = grid.left + grid.width / 2;
    const alignments = cards.map(card => {
        const rect = card.getBoundingClientRect();
        const offset = rect.left + rect.width / 2 - center;
        return Math.abs(offset) < 1 ? "center" : offset < 0 ? "start" : "end";
    });
    cards.forEach((card, index) => {
        card.style.justifySelf = alignments[index];
        if (card.dataset.series === "Velas") {
            card.style.setProperty("--caption-align", alignments[index]);
        }
    });

    const rows = new Map();
    for (const card of cards) {
        const rect = card.getBoundingClientRect();
        const sculpture = card.querySelector(".work-sculpture");
        if (!rows.has(rect.top)) rows.set(rect.top, []);
        rows.get(rect.top).push({card, rect, sculpture, photo:sculpture?.getBoundingClientRect()});
    }
    for (const row of rows.values()) {
        row.sort((a, b) => a.rect.left - b.rect.left);
        positionWorkRow(row, grid);
    }
    const items = [...rows.values()].flat();
    if (!mobileLayout.matches) {
        const anchor = items.find(({card}) => card.matches(".work-diptych:not(.work-diptych-wide):not(:has(.is-hidden)) > :first-child"));
        const pair = items.filter(({card}) => card.parentElement.classList.contains("work-diptych-wide"));
        if (anchor && pair.length === 2) {
            const [enterro, banda] = pair;
            const right = grid.right - parseFloat(getComputedStyle(worksGrid).paddingRight);
            const shift = Math.min(anchor.x - enterro.x, right - banda.x - banda.width);
            enterro.x += shift;
            banda.x += shift;
        }
    }
    applyWorkPositions(items);

    // A filtered grid can start in any year, and dense placement can reorder cards.
    const firstByYear = new Map();
    for (const [, row] of [...rows].sort(([a], [b]) => a - b)) {
        for (const {card} of row) {
            const year = card.dataset.year;
            if (year && !firstByYear.has(year)) firstByYear.set(year, card);
        }
    }
    yearMarkers = [...firstByYear.values()];
    updateWorksYear();
}

function positionWorkRow(row, grid) {
    const gap = 16;
    const first = row[0];
    const last = row[row.length - 1];
    const inset = 12;
    const sculptures = row.filter(item => item.sculpture);
    const edgeCount = Number(!!first.sculpture) + Number(!!last.sculpture);
    const total = row.reduce((sum, item) => sum + (item.photo || item.rect).width, 0);
    const required = total + (row.length - 1) * gap;
    let left = first.sculpture ? grid.left + inset : first.rect.left;
    let right = last.sculpture ? grid.right - inset : last.rect.right;
    let excess = Math.max(0, required - (right - left));

    // Keep the outer paintings anchored. Allow only the sculptural tips to bleed.
    if (excess && row.length > 1) {
        if (edgeCount) {
            const bleed = Math.min(excess / edgeCount, inset + grid.width * .04);
            if (first.sculpture) left -= bleed;
            if (last.sculpture) right += bleed;
            excess -= bleed * edgeCount;
        } else if (!sculptures.length) {
            left -= excess / 2;
            right += excess / 2;
        }
    }
    const sculptureWidth = sculptures.reduce((sum, item) => sum + item.photo.width, 0);
    const scale = sculptureWidth ? 1 - excess / sculptureWidth : 1;
    for (const item of row) {
        item.width = item.photo ? item.photo.width * scale : item.rect.width;
        item.x = item.rect.left;
    }

    if (row.length === 1) {
        if (first.sculpture) {
            const centered = first.photo.left + (first.photo.width - first.width) / 2;
            first.x = Math.max(left, Math.min(centered, right - first.width));
        }
    } else {
        first.x = left;
        last.x = right - last.width;
        // Ignore the outer tips for optical centering, but keep the real images apart.
        if (row.length === 3) {
            const middle = row[1];
            const min = first.x + first.width + gap;
            const max = last.x - middle.width - gap;
            const insetLeft = first.sculpture ? first.width * .12 : 0;
            const insetRight = last.sculpture ? last.width * .12 : 0;
            const target = (min + max - insetLeft + insetRight) / 2;
            middle.x = Math.max(min, Math.min(target, max));
        }
    }

    // The diptych closes symmetrically around its original midpoint.
    const index = row.findIndex(({card}, i) =>
        card.parentElement.classList.contains("work-diptych") &&
        card.parentElement === row[i + 1]?.card.parentElement
    );
    if (index >= 0) {
        const a = row[index], b = row[index + 1];
        const pairGap = Math.max(gap, Math.min(32, a.width * .1));
        const start = index ? first.x + first.width + gap : left;
        const end = b === last ? right : last.x - gap;
        const space = Math.min(pairGap, end - start - a.width - b.width);
        const midpoint = (a.rect.left + b.rect.right) / 2;
        const width = a.width + space + b.width;
        a.x = Math.max(start, Math.min(midpoint - width / 2, end - width));
        b.x = a.x + a.width + space;
    }

}

function applyWorkPositions(items) {
    for (const {card, rect, sculpture, photo, x, width} of items) {
        if (sculpture) {
            const centered = photo.left + (photo.width - width) / 2;
            sculpture.style.setProperty("--shift", (x - centered) + "px");
            if (width < photo.width) sculpture.style.setProperty("--available", width + "px");
        } else {
            card.style.setProperty("--nudge", (x - rect.left) + "px");
        }
    }
}

function renderWorkFilters() {
    const filters = Object.entries(selectedFilters());
    let hasMatches = false;

    workCards.forEach(card => {
        const matches = filters.every(([name, values]) => {
            if (name === "exhibitions") {
                return card.workData.exhibitions?.some(exhibition => values.includes(exhibition));
            }
            return values.includes(normalizeFilterValue(card.dataset[name]));
        });
        card.classList.toggle("is-hidden", !matches);
        if (matches) hasMatches = true;
    });

    emptyWorks.hidden = hasMatches;
    worksPage.scrollTop = 0;
    alignWorkCards();
}

let filterExit;

function applyWorkFilters() {
    // Cliques durante a saída serão incluídos na mesma atualização da grade.
    if (filterExit) return;
    if (!worksGrid.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        renderWorkFilters();
        return;
    }

    const hidden = {opacity:0, transform:"translateY(-7px)"};
    worksGrid.inert = true;
    filterExit = worksGrid.animate([hidden], {duration:200, easing:"ease-in", fill:"forwards"});
    filterExit.onfinish = () => {
        renderWorkFilters();
        filterExit.cancel();
        filterExit = null;
        worksGrid.inert = false;
        worksGrid.animate([hidden, {opacity:1, transform:"none"}], {duration:350, easing:"ease-out"});
    };
}

filterInputs.forEach(input => {

    input.addEventListener("change", () => {
        if (input.dataset.filter === "series" && input.checked) {
            filterInputs.forEach(other => {
                if (other.dataset.filter === "series" && other !== input) other.checked = false;
            });
        }
        applyWorkFilters();
    });

});

const backToTopButton = document.getElementById("backToTop");
const worksPage = document.querySelector(".works-page");

if (backToTopButton && worksPage) {

    function updateBackToTopVisibility() {

        backToTopButton.classList.toggle("visible", worksPage.scrollTop > 360);

    }

    worksPage.addEventListener("scroll", updateBackToTopVisibility);

    backToTopButton.addEventListener("click", () => {

        worksPage.scrollTo({
            top:0,
            behavior:"smooth"
        });

    });

    updateBackToTopVisibility();

}

function enableGalleryScroll(lightbox, gallery) {
    lightbox.addEventListener("wheel", event => {
        if (event.ctrlKey || gallery.scrollWidth <= gallery.clientWidth) return;
        const delta = Math.abs(event.deltaX) >= Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
        event.preventDefault();
        gallery.scrollLeft += delta * (event.deltaMode === 1 ? 16 : 1);
    }, {passive:false});

    let startX, startScroll;
    gallery.addEventListener("pointerdown", event => {
        if (event.pointerType !== "mouse" || event.button !== 0 || gallery.scrollWidth <= gallery.clientWidth) return;
        startX = event.clientX;
        startScroll = gallery.scrollLeft;
        gallery.setPointerCapture(event.pointerId);
        gallery.classList.add("is-dragging");
    });
    gallery.addEventListener("pointermove", event => {
        if (gallery.classList.contains("is-dragging")) {
            gallery.scrollLeft = startScroll + startX - event.clientX;
        }
    });
    gallery.addEventListener("lostpointercapture", () => gallery.classList.remove("is-dragging"));
}

const workCards = document.querySelectorAll(".work-card");
const worksYear = document.getElementById("worksYear");
let yearMarkers = [];

function updateWorksYear() {
    const page = worksPage.getBoundingClientRect();
    const threshold = page.top + page.height * .45;
    const atEnd = worksPage.scrollTop > 0 &&
        worksPage.scrollTop + worksPage.clientHeight >= worksPage.scrollHeight - 1;
    let year = yearMarkers[0]?.dataset.year || "";
    for (const marker of yearMarkers) {
        if (atEnd || (worksPage.scrollTop > 0 && marker.getBoundingClientRect().top <= threshold)) {
            year = marker.dataset.year;
        }
    }
    if (worksYear.textContent !== year) worksYear.textContent = year;
}

if (worksGrid) {
    alignWorkCards();
    worksPage.addEventListener("scroll", updateWorksYear, {passive:true});
    window.addEventListener("resize", alignWorkCards);
}

const workLightbox = document.getElementById("workLightbox");
const workLightboxArt = document.getElementById("workLightboxArt");
const workLightboxImage = document.getElementById("workLightboxImage");
const workLightboxInfo = document.getElementById("workLightboxInfo");
const workLightboxCollection = document.getElementById("workLightboxCollection");

function galleryVideo(media, label, lazy = false) {
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.draggable = false;
    video.preload = "none";
    const source = lazy ? video.dataset : video;
    if (media.poster) source.poster = encodeImagePath(media.poster);
    source.src = encodeImagePath(media.src);
    video.setAttribute("aria-label", localizedText(media.alt) || label);
    return video;
}

if (workCards.length && workLightbox) {
    const gallery = document.getElementById("workGallery");
    enableGalleryScroll(workLightbox, gallery);
    const visibleScreens = new Set();
    function updateScreens() {
        const paused = document.hidden || workLightbox.classList.contains("open");
        for (const screen of visibleScreens) {
            if (paused) screen.pause();
            else screen.play().catch(() => {});
        }
    }
    const screenObserver = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
            if (isIntersecting) visibleScreens.add(target);
            else {
                visibleScreens.delete(target);
                target.pause();
            }
        }
        updateScreens();
    });
    worksGrid.querySelectorAll(".work-tv").forEach(screen => screenObserver.observe(screen));
    document.addEventListener("visibilitychange", updateScreens);

    // Fetch in parallel, but reveal visible slides in their gallery order.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let revealTimer;
    function revealNext() {
        if (revealTimer || !workLightbox.classList.contains("open")) return;
        const left = gallery.getBoundingClientRect().left;
        for (const slide of gallery.children) {
            if (slide.classList.contains("is-revealed")) continue;
            // A fast swipe can skip a slide that hasn't been requested yet.
            if (slide.getBoundingClientRect().right <= left) continue;
            if (!slide.classList.contains("is-ready")) return;
            slide.classList.add("is-revealed");
            if (!reducedMotion.matches && slide.nextElementSibling) {
                revealTimer = setTimeout(() => {
                    revealTimer = null;
                    revealNext();
                }, 150);
                return;
            }
        }
    }
    function readySlide(media) {
        if (!gallery.contains(media)) return;
        media.closest(".work-lightbox-image").classList.add("is-ready");
        revealNext();
    }
    gallery.addEventListener("scroll", revealNext, {passive:true});

    const photoObserver = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
            if (!isIntersecting || !gallery.contains(target)) continue;
            photoObserver.unobserve(target);
            const path = target.dataset.photo;
            loadWorkPhoto(target, window.worksMedia?.[path]?.full || path, path, () => readySlide(target));
        }
    }, {root:gallery, rootMargin:"0px 5%"});

    function galleryPhoto(image, path, preview) {
        const media = window.worksMedia?.[path];
        const ready = () => readySlide(image);
        image.addEventListener("load", ready, {once:true});
        if (media) {
            image.width = media.width;
            image.height = media.height;
        }
        if (preview) {
            image.fetchPriority = "high";
            if (preview.naturalWidth && media?.thumbnail && preview.getAttribute("src") === encodeImagePath(media.thumbnail)) {
                // Reuse the decoded grid image until the larger photo is ready.
                image.src = preview.currentSrc;
                requestAnimationFrame(() => {
                    if (gallery.contains(image) && workLightbox.classList.contains("open")) {
                        loadWorkPhoto(image, media.full || path, path, ready);
                    }
                });
                return;
            }
            loadWorkPhoto(image, media?.full || path, path, ready);
        } else if (media) {
            image.fetchPriority = "low";
            image.dataset.photo = path;
            photoObserver.observe(image);
        } else {
            loadWorkPhoto(image, path, path, ready);
        }
    }

    const videoObserver = new IntersectionObserver(entries => {
        for (const {target, isIntersecting, intersectionRatio} of entries) {
            if (isIntersecting && workLightbox.classList.contains("open") && gallery.contains(target)) {
                if (target.dataset.poster && !target.poster) {
                    const poster = new Image();
                    poster.onload = poster.onerror = () => readySlide(target);
                    target.poster = poster.src = target.dataset.poster;
                }
                // A sliver of the next slide should only load its poster.
                if (intersectionRatio >= .15) {
                    if (!target.hasAttribute("src")) target.src = target.dataset.src;
                    target.play().catch(() => {});
                    continue;
                }
            }
            target.pause();
        }
    }, {root:gallery, threshold:[0, .15]});
    let opener;

    workCards.forEach(card => {

        // These covers are different from the grid image and aren't cached yet.
        const {galleryImage, tvPreview, image} = card.workData;
        if (galleryImage || tvPreview) {
            const path = galleryImage || image;
            const warmCover = () => {
                const photo = new Image();
                photo.src = encodeImagePath(window.worksMedia?.[path]?.full || path);
            };
            card.addEventListener("pointerenter", warmCover, {once:true});
            card.addEventListener("focus", warmCover, {once:true});
        }

        card.addEventListener("click", () => {

            const cardImage = card.querySelector("img");
            const work = card.workData || {};
            const details = work.details || [];
            opener = card;
            gallery.replaceChildren();
            gallery.dataset.title = work.title;
            gallery.classList.toggle("has-details", details.length > 0);
            gallery.hidden = !cardImage;

            workLightboxArt.className = "work-lightbox-art";
            workLightboxArt.style.backgroundImage = "";
            if (cardImage) {
                if (work.showCoverInGallery !== false || !details.length) {
                    const cover = workLightboxImage.cloneNode(false);
                    cover.alt = cardImage.alt || plainWorkCaption(work) || "Obra de Gustavo Poester";
                    galleryPhoto(cover, work.galleryImage || work.image, cardImage);
                    gallery.appendChild(cover);
                }
                details.forEach((detail, index) => {
                    if (detail.type === "video") {
                        const video = galleryVideo(detail, work.title, true);
                        video.className = "work-lightbox-image";
                        video.addEventListener("loadeddata", () => readySlide(video), {once:true});
                        video.addEventListener("error", () => readySlide(video), {once:true});
                        if (detail.aspectRatio) video.style.aspectRatio = detail.aspectRatio;
                        gallery.appendChild(video);
                        // Let the opening photo paint before starting visible videos.
                        requestAnimationFrame(() => requestAnimationFrame(() => {
                            if (gallery.contains(video) && workLightbox.classList.contains("open")) {
                                videoObserver.observe(video);
                            }
                        }));
                        return;
                    }
                    const image = new Image();
                    image.draggable = false;
                    image.alt = localizedText(detail.alt) ||
                        work.title + ": " + sharedTranslations[currentLang].workDetail + " " + (index + 1);
                    galleryPhoto(image, detail.src || detail);
                    const frame = detail.aspectRatio ? document.createElement("div") : image;
                    frame.className = "work-lightbox-image";
                    if (detail.aspectRatio) {
                        frame.style.aspectRatio = detail.aspectRatio;
                        frame.style.overflow = "hidden";
                        image.style.transform = `scale(${detail.zoom || 1})`;
                        frame.appendChild(image);
                    }
                    gallery.appendChild(frame);
                });

            } else {

                workLightboxArt.classList.add("visible");

                Array.from(card.classList).forEach(className => {

                    if (className.startsWith("color-")) {

                        workLightboxArt.classList.add(className);

                    }

                });

            }

            setWorkCaption(workLightboxInfo, work);

            if (work.credit) {
                workLightboxInfo.append(document.createElement("br"), localizedText(work.credit));
            }

            const collection = card.dataset.collection;
            workLightboxCollection.textContent = collection ? sharedTranslations[currentLang][collection + "Collection"] : "";

            workLightbox.classList.add("open");
            updateScreens();
            workLightbox.setAttribute("aria-hidden", "false");
            gallery.scrollLeft = 0;
            gallery.focus({preventScroll:true});

        });

    });

    function closeWork() {
        clearTimeout(revealTimer);
        revealTimer = null;
        photoObserver.disconnect();
        videoObserver.disconnect();
        gallery.querySelectorAll("video").forEach(video => video.pause());
        workLightbox.classList.remove("open");
        updateScreens();
        opener?.focus({preventScroll:true});
        workLightbox.setAttribute("aria-hidden", "true");
        Promise.allSettled(workLightbox.getAnimations().map(animation => animation.finished)).then(() => {
            if (!workLightbox.classList.contains("open")) gallery.replaceChildren();
        });
    }

    workLightbox.addEventListener("click", event => {
        if (event.target === workLightbox) closeWork();
    });

    workLightbox.addEventListener("keydown", event => {
        if (event.key === "Escape") closeWork();
        if (event.key === "Tab") event.preventDefault();
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        if (gallery.childElementCount < 2) return;
        const step = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
        gallery.scrollLeft += event.key === "ArrowRight" ? step : -step;
    });

}

const expoCards = document.querySelectorAll(".expo-card, .expo-strip button");
const expoLightbox = document.getElementById("expoLightbox");
const expoLightboxTitle = document.getElementById("expoLightboxTitle");
const expoLightboxMeta = document.getElementById("expoLightboxMeta");
const expoLightboxCredits = document.getElementById("expoLightboxCredits");
const expoGallery = document.getElementById("expoGallery");

function closeExpoLightbox() {

    if (!expoLightbox) return;

    expoLightbox.classList.remove("open");
    expoLightbox.setAttribute("aria-hidden", "true");

    expoLightbox.querySelectorAll("video").forEach(item => {

        item.pause();

    });

}

function buildExpoMediaItem(media, expo, inline = false) {

    const item = document.createElement(inline ? "button" : "div");
    item.className = "expo-gallery-item";
    item.setAttribute("aria-label", localizedText(media.alt) || plainExpoCaption(expo));

    if (media.type === "video" && media.src) {

        const videoItem = galleryVideo(media, plainExpoCaption(expo));
        videoItem.autoplay = true;
        item.appendChild(videoItem);

    } else if (media.type !== "video" && media.src) {

        const image = document.createElement("img");
        image.src = encodeImagePath(media.src);
        image.alt = localizedText(media.alt) || plainExpoCaption(expo);
        image.loading = "lazy";
        image.draggable = false;
        item.appendChild(image);

    }

    if (!item.children.length) {

        item.classList.add("expo-gallery-placeholder");
        item.style.background = media.color || expo.flyerColor || "#ddd";

    }

    return item;

}

if (expoCards.length && expoLightbox && expoGallery) {

    enableGalleryScroll(expoLightbox, expoGallery);
    expoCards.forEach(card => {

        card.addEventListener("click", () => {

            const expo = card.expoData || {};

            if (expo.galleryDisabled) return;

            if (expo.externalUrl) {

                return;

            }

            const mediaItems = card.media ? [card.media] : (Array.isArray(expo.media) && expo.media.length
                ? expo.media
                : [{ type: "image", src: "", color: expo.flyerColor }]);

            expoLightboxTitle.textContent = expoTitle(expo);
            expoLightboxMeta.textContent = [
                expo.year,
                expo.location
            ].filter(Boolean).join(", ");

            if (expoLightboxCredits) {

                const credits = localizedText(expo.credits) || "";
                expoLightboxCredits.textContent = credits
                    ? `${sharedTranslations[currentLang].imageCreditsPrefix} ${credits}`
                    : "";
                expoLightboxCredits.hidden = !credits;

            }

            expoGallery.innerHTML = "";
            expoGallery.classList.toggle("is-single", mediaItems.length === 1);

            mediaItems.forEach(media => {

                expoGallery.appendChild(buildExpoMediaItem(media, expo));

            });

            expoLightbox.classList.add("open");
            expoLightbox.setAttribute("aria-hidden", "false");
            expoGallery.scrollLeft = 0;

            expoLightbox.querySelectorAll("video").forEach(item => {

                item.play().catch(() => {});

            });

        });

    });

    expoLightbox.addEventListener("click", (e) => {

        if (e.target.closest(".expo-gallery-item img, .expo-gallery-item video")) return;

        closeExpoLightbox();

    });

    document.addEventListener("keydown", (e) => {

        if (e.key !== "Escape") return;

        closeExpoLightbox();

    });

}
