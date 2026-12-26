const translations = {
    pt: {
        paper: "Hahnemühle Photo Rag® 308 g/m² · 100% algodão · Sem moldura",
        prices: "Preços por tamanho",
        sizes: "Tamanhos", subtotal: "Subtotal", checkout: "Finalizar compra", close: "Fechar",
        format: "Formato", quantity: "Quantidade", qty: "Qtd.", addSize: "Adicionar outro formato",
        order: "Seu pedido", shipping: "Frete para todo o Brasil", total: "Total",
        deadline: "Entrega em até 12 dias úteis após a confirmação do pagamento.",
        delivery: "Dados de entrega", recipient: "Nome completo", postcode: "CEP", state: "UF",
        street: "Endereço", number: "Número", extra: "Complemento (opcional)", district: "Bairro", city: "Cidade",
        searching: "Consultando CEP…", manual: "Não foi possível consultar o CEP. Preencha o endereço manualmente.",
        invalid: "CEP não encontrado. Confira os oito dígitos.",
        payment: "Você faz o pedido diretamente com o artista. O pagamento via Pix só acontece após a confirmação do pedido pelo WhatsApp.",
        send: "Finalizar pedido pelo WhatsApp",
        zoom: "Ampliar", remove: "Remover", less: "Diminuir quantidade", more: "Aumentar quantidade",
        subject: "Pedido de prints", greeting: "Olá, Gustavo! Gostaria de encomendar os seguintes prints.",
        request: "Pode confirmar o pedido e me passar os dados para o Pix?"
    },
    es: {
        paper: "Hahnemühle Photo Rag® 308 g/m² · 100% algodón · Sin marco",
        prices: "Precios por tamaño en reales brasileños",
        sizes: "Tamaños", subtotal: "Subtotal", checkout: "Finalizar compra", close: "Cerrar",
        format: "Formato", quantity: "Cantidad", qty: "Cant.", addSize: "Agregar otro formato",
        order: "Tu pedido", shipping: "Envío a todo Brasil", total: "Total",
        deadline: "Entrega en un máximo de 12 días hábiles tras la confirmación del pago.",
        delivery: "Datos de entrega", recipient: "Nombre completo", postcode: "Código postal (CEP)", state: "Estado",
        street: "Dirección", number: "Número", extra: "Piso, departamento (opcional)", district: "Barrio", city: "Ciudad",
        searching: "Consultando el CEP…", manual: "No pudimos consultar el CEP. Completá la dirección manualmente.",
        invalid: "No encontramos el CEP. Revisá los ocho dígitos.",
        payment: "Hacés el pedido directamente al artista. El pago por Pix se realiza después de que el artista confirme el pedido por WhatsApp.",
        send: "Finalizar pedido por WhatsApp",
        zoom: "Ampliar", remove: "Quitar", less: "Reducir cantidad", more: "Aumentar cantidad",
        subject: "Pedido de prints", greeting: "¡Hola, Gustavo! Quisiera pedir los siguientes prints.",
        request: "¿Podrías confirmar el pedido y pasarme los datos para pagar por Pix?"
    },
    en: {
        paper: "Hahnemühle Photo Rag® 308 g/m² · 100% cotton · Unframed",
        prices: "Prices by size in Brazilian reais",
        sizes: "Sizes", subtotal: "Subtotal", checkout: "Checkout", close: "Close",
        format: "Size", quantity: "Quantity", qty: "Qty.", addSize: "Add another size",
        order: "Your order", shipping: "Shipping within Brazil", total: "Total",
        deadline: "Delivery within 12 business days of payment confirmation.",
        delivery: "Delivery details", recipient: "Full name", postcode: "Postal code (CEP)", state: "State",
        street: "Street address", number: "Number", extra: "Apartment, suite, etc. (optional)", district: "Neighborhood", city: "City",
        searching: "Looking up postal code…", manual: "Postal code lookup unavailable. Please enter your address manually.",
        invalid: "Postal code not found. Check all eight digits.",
        payment: "You order directly from the artist. Pay via Pix only after the artist confirms your order on WhatsApp.",
        send: "Complete order on WhatsApp",
        zoom: "Enlarge", remove: "Remove", less: "Decrease quantity", more: "Increase quantity",
        subject: "Print order", greeting: "Hi Gustavo, I would like to order the following prints.",
        request: "Could you confirm my order and send me the Pix payment details?"
    }
};

function setupDelivery(form, labels) {
    const {cep, uf} = form.elements;
    const status = document.getElementById("cepStatus");
    const states = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO";
    for (const state of states.split(" ")) uf.add(new Option(state, state));
    form.querySelectorAll("input[required]:not([name=cep])").forEach(input => {
        input.pattern = ".*\\S.*";
    });

    const autofilled = new Map();
    let lookup;
    cep.addEventListener("input", async () => {
        lookup?.abort();
        const digits = cep.value.replace(/\D/g, "").slice(0, 8);
        cep.value = digits.replace(/^(\d{5})(\d+)$/, "$1-$2");
        cep.setCustomValidity("");
        status.textContent = "";
        for (const [input, value] of autofilled) {
            if (input.value === value) input.value = "";
        }
        autofilled.clear();
        if (digits.length !== 8) return;

        const request = new AbortController();
        lookup = request;
        const {signal} = request;
        const timeout = setTimeout(() => request.abort(), 6000);
        status.textContent = labels().searching;
        try {
            const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
                signal, referrerPolicy: "no-referrer"
            });
            if (!response.ok) throw new Error("CEP lookup failed");
            const result = await response.json();
            if (signal.aborted) return;
            if (result.erro) {
                status.textContent = labels().invalid;
                cep.setCustomValidity(labels().invalid);
                return;
            }
            for (const key of ["logradouro", "bairro", "localidade", "uf"]) {
                const input = form.elements[key];
                if (!input.value && result[key]) {
                    input.value = result[key];
                    autofilled.set(input, input.value);
                }
            }
            status.textContent = "";
        } catch {
            if (lookup === request && cep.value.replace(/\D/g, "") === digits) status.textContent = labels().manual;
        } finally {
            clearTimeout(timeout);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const printIds = ["2614", "2611", "2522"];
    const formats = [
        ["A4", "21 × 29,7", 280],
        ["A3", "29,7 × 42", 390],
        ["A2", "42 × 59,4", 690],
        ["A1", "59,4 × 84,1", 1290]
    ];
    const grid = document.getElementById("printsGrid");
    const prices = document.getElementById("printPrices");
    const preview = document.getElementById("artPreview");
    const review = document.getElementById("orderReview");
    const reviewButton = document.getElementById("reviewOrder");
    const lines = document.getElementById("orderLines");
    const delivery = document.getElementById("deliveryForm");
    const whatsapp = "5491128011723";
    const shippingCost = 20;
    const maxQuantity = 5;
    const options = [];
    const money = value => "R$ " + value.toLocaleString("pt-BR");
    const labels = () => translations[currentLang];
    let orderCode;

    function printItem(work, size, price, quantity = 1) {
        return {item_id:"print-" + work.id, item_name:work.title, item_category:"Prints",
            ...(size ? {item_variant:size} : {}), ...(Number.isFinite(price) ? {price} : {}), quantity};
    }
    function cartSnapshot(option) {
        return option.size && option.quantity > 0
            ? printItem(option.work, option.size, option.price, option.quantity) : null;
    }
    function measureCartDelta(before, after) {
        const same = before && after && before.item_id === after.item_id && before.item_variant === after.item_variant;
        const removed = before ? Math.max(0,before.quantity - (same ? after.quantity : 0)) : 0;
        const added = after ? Math.max(0,after.quantity - (same ? before.quantity : 0)) : 0;
        if (removed) window.siteAnalytics?.shop("remove_from_cart",[{...before,quantity:removed}]);
        if (added) window.siteAnalytics?.shop("add_to_cart",[{...after,quantity:added}]);
    }

    function fromTemplate(id) {
        return document.getElementById(id).content.firstElementChild.cloneNode(true);
    }

    function dimensionsLabel(dimensions) {
        return (currentLang === "en" ? dimensions.replaceAll(",", ".") : dimensions) + " cm";
    }

    function renderPrices() {
        prices.replaceChildren();
        for (const [size, dimensions, price] of formats) {
            const entry = document.createElement("div");
            entry.innerHTML = "<dt></dt><dd></dd><dd></dd>";
            const [format, measure, amount] = entry.children;
            format.textContent = size;
            measure.textContent = dimensionsLabel(dimensions);
            amount.textContent = money(price);
            prices.appendChild(entry);
        }
    }

    function quantityControl(option) {
        const control = fromTemplate("quantityControl");
        control.querySelectorAll("button").forEach(button => {
            button.addEventListener("click", () => {
                setQuantity(option, option.quantity + Number(button.dataset.delta));
            });
        });
        return control;
    }

    function refreshControl(control, option) {
        const name = " " + option.work.title + " " + option.size;
        const minus = control.querySelector('[data-delta="-1"]');
        const plus = control.querySelector('[data-delta="1"]');
        minus.disabled = option.quantity === 0;
        plus.disabled = option.quantity >= maxQuantity;
        minus.setAttribute("aria-label", (option.quantity === 1 ? labels().remove : labels().less) + name);
        plus.setAttribute("aria-label", labels().more + name);
        control.querySelector("span").textContent = option.quantity;
    }

    function refreshOptions(work) {
        const rows = options.filter(option => option.work === work);
        const t = labels();
        rows.forEach(({size, format, amount, action}, index) => {
            const name = " · " + work.title;
            format.options[0].textContent = t.format;
            format.setAttribute("aria-label", t.format + name);
            for (const choice of format.options) {
                choice.disabled = !!choice.value && choice.value !== size &&
                    rows.some(row => row.size === choice.value);
            }
            amount.options[0].textContent = size ? "0" : t.qty;
            amount.disabled = !size;
            amount.setAttribute("aria-label", t.quantity + name + " " + size);
            action.disabled = index === 0 && rows.length === formats.length;
            action.title = (index === 0 ? t.addSize : t.remove + " " + (size || t.format)) + name;
            action.setAttribute("aria-label", action.title);
        });
    }

    function addOption(work, fieldset) {
        const row = fromTemplate("printOption");
        const format = row.querySelector(".print-format");
        const amount = row.querySelector(".print-quantity");
        const action = row.querySelector("button");
        const first = !fieldset.querySelector(".print-option");
        const option = {work, row, format, amount, action, first, size:"", quantity:0};
        for (const [size] of formats) format.add(new Option(size, size));
        for (let n = 1; n <= maxQuantity; n++) amount.add(new Option(n, n));

        format.addEventListener("change", () => {
            const before = cartSnapshot(option);
            const selected = formats.find(([size]) => size === format.value);
            if (selected) [option.size, option.dimensions, option.price] = selected;
            setQuantity(option, selected ? option.quantity || 1 : 0, before);
        });
        amount.addEventListener("change", () => setQuantity(option, Number(amount.value)));
        action.addEventListener("click", () => {
            if (first) {
                addOption(work, fieldset).focus();
            } else {
                setQuantity(option, 0);
                fieldset.querySelector("button").focus();
            }
        });
        options.push(option);
        fieldset.appendChild(row);
        refreshOptions(work);
        return format;
    }

    function setQuantity(option, quantity, before = cartSnapshot(option)) {
        orderCode = null;
        option.quantity = Math.min(maxQuantity, Math.max(0, quantity));
        const fieldset = option.row.closest("fieldset");
        if (!option.quantity) {
            option.size = "";
            option.format.value = "";
            if (!option.first) {
                options.splice(options.indexOf(option), 1);
                option.row.remove();
            }
        }
        option.amount.value = String(option.quantity);
        refreshOptions(option.work);
        if (review.open) {
            const line = option.line;
            if (option.quantity) {
                refreshControl(line.querySelector(".order-quantity"), option);
                line.querySelector(".line-total").textContent = money(option.price * option.quantity);
            } else {
                const next = line.nextElementSibling || line.previousElementSibling;
                line.remove();
                if (next) {
                    next.querySelector('[data-delta="-1"]').focus();
                } else {
                    review.close();
                    fieldset.querySelector("select").focus();
                }
            }
        }
        updateOrder();
        measureCartDelta(before,cartSnapshot(option));
    }

    const listedItems = [];
    for (const id of printIds) {
        const work = window.worksCatalog.find(item => item.id === id);
        const item = fromTemplate("printItem");
        const image = item.querySelector("img");
        image.src = encodeImagePath(work.image);
        image.alt = work.title;
        item.querySelector("h2 span").textContent = work.title;
        item.querySelector("h2 small").textContent = work.year;
        item.querySelector(".print-preview").addEventListener("click", () => {
            preview.querySelector("img").src = image.src;
            preview.querySelector("figcaption").textContent = work.title + ", " + work.year;
            preview.showModal();
            window.siteAnalytics?.shop("view_item",[printItem(work)]);
        });

        listedItems.push(printItem(work));
        addOption(work, item.querySelector("fieldset"));
        grid.appendChild(item);
    }
    window.siteAnalytics?.shop("view_item_list",listedItems,{item_list_id:"prints",item_list_name:"Prints"});

    function orderSummary() {
        const selected = options.filter(option => option.quantity);
        const subtotal = selected.reduce((sum, option) => sum + option.price * option.quantity, 0);
        return {selected, subtotal, total: subtotal ? subtotal + shippingCost : 0};
    }

    function updateOrder() {
        const {selected, subtotal, total} = orderSummary();
        reviewButton.hidden = selected.length === 0;
        document.getElementById("orderSubtotal").textContent = money(subtotal);
        document.getElementById("reviewSubtotal").textContent = money(subtotal);
        document.getElementById("shippingCost").textContent = money(shippingCost);
        document.getElementById("reviewTotal").textContent = money(total);
    }

    delivery.addEventListener("submit", event => {
        event.preventDefault();
        const {selected, subtotal, total} = orderSummary();
        if (!selected.length) return;
        const t = labels();
        const address = new FormData(delivery);
        const field = name => address.get(name).trim();
        orderCode ??= "GP-" + crypto.randomUUID().slice(0, 8).toUpperCase();
        const entries = selected.map(({quantity, work, size, dimensions, price}) =>
            `${quantity} × ${work.title} (${work.year}), ${size} (${dimensionsLabel(dimensions)}) · ${money(price * quantity)}`
        );
        const message = [
            t.greeting, "",
            `*${t.subject} ${orderCode}*`, t.paper, ...entries, "",
            `${t.subtotal}: ${money(subtotal)}`,
            `${t.shipping}: ${money(shippingCost)}`,
            `*${t.total}: ${money(total)}*`, "",
            `*${t.delivery}*`, field("recipient"),
            [field("logradouro"), field("houseNumber"), field("extra")].filter(Boolean).join(", "),
            `${field("bairro")} · ${field("localidade")}/${field("uf")}`,
            `CEP ${field("cep")} · Brasil`, "", t.request
        ].join("\n");
        const url = `https://api.whatsapp.com/send?phone=${whatsapp}&text=${encodeURIComponent(message)}`;
        // Intenção de pedido: não é venda. Nunca envia endereço, CEP, nome,
        // texto da mensagem ou código individual do pedido ao Analytics.
        window.siteAnalytics?.track("contact_click",{contact_channel:"whatsapp"});
        window.siteAnalytics?.track("shop_order_click",{shop_type:"Prints"});
        for (const option of selected) {
            window.siteAnalytics?.track("shop_product_inquiry",{shop_item:("Prints · " + option.work.title + " · " + option.size).slice(0,100)});
        }
        window.open(url, "_blank", "noopener,noreferrer");
    });

    function showOrder() {
        lines.replaceChildren();
        for (const option of options.filter(option => option.quantity)) {
            const {work, price, size} = option;
            const line = fromTemplate("orderLine");
            line.querySelector("img").src = encodeImagePath(work.image);
            line.querySelector("strong").textContent = work.title;
            line.querySelector("small").textContent = size + " · " + money(price);

            const control = quantityControl(option);
            refreshControl(control, option);
            const total = line.querySelector(".line-total");
            total.before(control);
            total.textContent = money(price * option.quantity);
            option.line = line;
            lines.appendChild(line);
        }
        review.showModal();
        review.scrollTop = 0;
        window.siteAnalytics?.shop("begin_checkout",orderSummary().selected.map(cartSnapshot).filter(Boolean));
    }

    function updateLabels() {
        renderPrices();
        grid.querySelectorAll(".print-item").forEach(item => {
            const title = item.querySelector("img").alt;
            item.querySelector("legend").textContent = labels().sizes + " · " + title;
            item.querySelector("button").setAttribute("aria-label", labels().zoom + " " + title);
        });
        for (const option of options) {
            if (option.first) refreshOptions(option.work);
        }
        updateOrder();
    }

    reviewButton.addEventListener("click", showOrder);
    setupDelivery(delivery, labels);

    for (const dialog of [preview, review]) {
        dialog.addEventListener("click", event => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
        });
    }
    langButtons.forEach(button => button.addEventListener("click", updateLabels));
    updateLabels();
});
