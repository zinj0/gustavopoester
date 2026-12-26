/* GA4: estatísticas sem armazenamento de cookies analíticos/publicitários. */
(() => {
    "use strict";
    const id = "G-QTNCH4R693";
    if (!["www.gustavopoester.com", "gustavopoester.com"].includes(location.hostname)) return;
    function optedOut() {
        try { return localStorage.getItem("siteAnalyticsDisabled") === "true"; }
        catch { return false; }
    }
    if (optedOut()) return;
    const disableKey = "ga-disable-" + id;
    function synchronizeOptOut() {
        if (optedOut()) window[disableKey] = true;
    }
    window.addEventListener("storage", synchronizeOptOut);
    window.addEventListener("pageshow", synchronizeOptOut);
    // Os sinais sem cookies do GA4 podem produzir relatórios incompletos.
    // Nenhum consentimento afirmativo é presumido.
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
    });
    window.gtag("set", "allow_google_signals", false);
    window.gtag("set", "allow_ad_personalization_signals", false);
    window.gtag("set", "ads_data_redaction", true);
    window.gtag("js", new Date());
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(id);
    document.head.appendChild(tag);

    function track(name, params = {}) {
        if (!optedOut() && !window[disableKey]) window.gtag("event", name, params);
    }
    // Rótulos públicos das obras e categorias de interação; nunca envia
    // caixas de texto, endereços de e-mail ou números de telefone como parâmetros.
    document.addEventListener("click", event => {
        if (!(event.target instanceof Element)) return;
        const card = event.target.closest(".work-card");
        if (card && card.dataset.title) {
            track("view_work", {
                work_title: card.dataset.title.slice(0, 100),
                work_id: String(card.workData?.id || "").slice(0, 100)
            });
        }
        const anchor = event.target.closest("a[href]");
        if (!anchor) return;
        let url;
        try { url = new URL(anchor.href, location.href); } catch { return; }
        if (anchor.matches(".bio-download")) {
            track("portfolio_download", { language: document.documentElement.lang });
        } else if (url.protocol === "mailto:") {
            track("contact_click", { contact_channel: "email" });
        } else if (["instagram.com", "www.instagram.com"].includes(url.hostname) && url.pathname.replace(/\/$/, "") === "/gupoester") {
            track("contact_click", { contact_channel: "instagram" });
        } else if (["wa.me", "api.whatsapp.com", "whatsapp.com", "www.whatsapp.com"].includes(url.hostname)) {
            track("contact_click", { contact_channel: "whatsapp" });
        }
    }, { capture: true });
})();
