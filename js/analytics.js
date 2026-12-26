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
    // Apenas itens do catálogo e dados comerciais públicos. O formulário,
    // o CEP, o texto do WhatsApp e o identificador do pedido ficam de fora.
    function shop(name, items, extra = {}) {
        const clean = items.map(item => ({
            item_id: String(item.item_id || "").slice(0, 100),
            item_name: String(item.item_name || "").slice(0, 100),
            item_category: String(item.item_category || "").slice(0, 100),
            ...(item.item_variant ? {item_variant: String(item.item_variant).slice(0, 100)} : {}),
            ...(Number.isFinite(item.price) && item.price >= 0 ? {price: item.price} : {}),
            quantity: Math.max(1, Math.floor(Number(item.quantity) || 1))
        })).filter(item => item.item_id && item.item_name).slice(0, 200);
        if (!clean.length) return;
        const amountsKnown = clean.every(item => Number.isFinite(item.price));
        track(name, {
            ...extra, items: clean,
            ...(amountsKnown ? {currency:"BRL", value:clean.reduce((sum,item)=>sum+item.price*item.quantity,0)} : {})
        });
    }
    window.siteAnalytics = Object.freeze({track,shop});
    document.addEventListener("change", event => {
        const input = event.target;
        if (!(input instanceof Element) || !input.matches(".works-toolbar input[type=checkbox][data-filter]")) return;
        track(input.checked ? "filter_apply" : "filter_remove", {
            filter_option: (input.dataset.filter + "|" + input.value).slice(0, 100)
        });
    }, {capture:true});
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
        if (url.origin === location.origin && /\.pdf$/i.test(url.pathname)) {
            track(anchor.matches(".bio-download") ? "portfolio_download" : "pdf_download", {
                language: document.documentElement.lang,
                file_name: url.pathname.slice(0, 100),
                file_extension: "pdf"
            });
        } else if (url.protocol === "mailto:") {
            track("contact_click", { contact_channel: "email" });
        } else if (["instagram.com", "www.instagram.com"].includes(url.hostname) && url.pathname.replace(/\/$/, "") === "/gupoester") {
            track("contact_click", { contact_channel: "instagram" });
        } else if (["wa.me", "api.whatsapp.com", "whatsapp.com", "www.whatsapp.com"].includes(url.hostname)) {
            track("contact_click", { contact_channel: "whatsapp" });
        }
    }, { capture: true });
})();
