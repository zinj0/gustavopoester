const translations = {
    pt: {
        film: "Vela escultural acesa",
        material: "Parafina e cera pigmentada",
        delivery: "Entrega apenas em <strong>Buenos Aires</strong>.<br>No Brasil, retirada somente em <strong>Porto Alegre</strong>, a combinar com o artista.",
        pricing: "Preços por encomenda",
        custom: "Formato especial",
        quote: "Sob consulta",
        models: "Modelos disponíveis", silver: "Vela prateada",
        contact: "Pedir pelo WhatsApp", zoom: "Ampliar", close: "Fechar",
        modelOrder: "Olá, Gustavo! Gostaria de comprar esta vela. Ela ainda está disponível?",
        order: "Olá, Gustavo! Gostaria de encomendar uma vela. Qual é o prazo?",
        inquiry: "Olá, Gustavo! Gostaria de saber o preço e o prazo para encomendar uma vela."
    },
    es: {
        film: "Vela escultórica encendida",
        material: "Parafina y cera pigmentada",
        delivery: "Entrega solo en <strong>Buenos Aires</strong>.<br>En Brasil, retiro únicamente en <strong>Porto Alegre</strong>, a coordinar con el artista.",
        pricing: "Precios por encargo",
        custom: "Formato especial",
        quote: "Consultar precio",
        models: "Modelos disponibles", silver: "Vela plateada",
        contact: "Pedir por WhatsApp", zoom: "Ampliar", close: "Cerrar",
        modelOrder: "¡Hola, Gustavo! Quisiera comprar esta vela. ¿Sigue disponible?",
        order: "¡Hola, Gustavo! Quisiera encargar una vela. ¿Cuál es el plazo de entrega?",
        inquiry: "¡Hola, Gustavo! Quisiera saber el precio y el plazo de entrega para encargar una vela."
    },
    en: {
        film: "Lit sculptural candle",
        material: "Paraffin and pigmented wax",
        delivery: "Delivery only in <strong>Buenos Aires</strong>.<br>In Brazil, pickup is available only in <strong>Porto Alegre</strong> by arrangement with the artist.",
        pricing: "Commission prices",
        custom: "Custom shape",
        quote: "Price on request",
        models: "Available designs", silver: "Silver candle",
        contact: "Order on WhatsApp", zoom: "Enlarge", close: "Close",
        modelOrder: "Hi Gustavo! I'd like to buy this candle. Is it still available?",
        order: "Hi Gustavo! I'd like to order a candle. What is the lead time?",
        inquiry: "Hi Gustavo! Could you tell me the price and lead time for a custom candle?"
    }
};

document.addEventListener("DOMContentLoaded", () => {
    const preview = document.getElementById("modelPreview");
    const models = document.querySelectorAll(".candle-model");
    const products = [...document.querySelectorAll("[data-shop-id]")];
    function candleItem(element) {
        const price = Number(element.dataset.shopPrice);
        return {item_id:element.dataset.shopId,item_name:element.dataset.shopName,item_category:"Velas",
            ...(element.dataset.shopPrice && Number.isFinite(price) ? {price} : {}),quantity:1};
    }
    window.siteAnalytics?.shop("view_item_list",products.map(candleItem),{item_list_id:"velas",item_list_name:"Velas"});
    products.forEach(element=>{
        element.querySelector("a")?.addEventListener("click",()=>{
            const item = candleItem(element);
            window.siteAnalytics?.shop("select_item",[item],{item_list_id:"velas",item_list_name:"Velas"});
            window.siteAnalytics?.track("shop_order_click",{shop_type:"Velas"});
            window.siteAnalytics?.track("shop_product_inquiry",{shop_item:"Velas · "+item.item_name});
        });
    });
    models.forEach(model => {
        model.querySelector(".model-preview").addEventListener("click", () => {
            preview.querySelector("img").src = model.querySelector("img").src;
            preview.querySelector("figcaption").textContent = model.querySelector("h3").textContent;
            preview.showModal();
            window.siteAnalytics?.shop("view_item",[candleItem(model)]);
        });
    });

    function setMessage(link, message) {
        const url = new URL(link.href);
        url.searchParams.set("text", message);
        link.href = url.href;
    }

    function updateInquiries() {
        const t = translations[currentLang];
        document.querySelectorAll(".candles-prices a").forEach(link => {
            const item = link.closest("div");
            const format = item.querySelector("dt").textContent.trim();
            const price = link.textContent.trim();
            const message = item.classList.contains("candle-custom")
                ? t.inquiry + "\n" + format
                : t.order + "\n" + format + " · " + price;
            setMessage(link, message);
            link.setAttribute("aria-label", format + " · " + price + " (WhatsApp)");
        });
        models.forEach(model => {
            const name = model.querySelector("h3").textContent;
            const price = model.querySelector(".model-price").textContent;
            model.querySelector(".model-preview").setAttribute("aria-label", t.zoom + " · " + name);
            setMessage(model.querySelector("a"), t.modelOrder + "\n" + name + " · " + price);
        });
    }

    langButtons.forEach(button => button.addEventListener("click", updateInquiries));
    updateInquiries();
});
