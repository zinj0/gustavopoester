/* Painel GA4: OAuth 2.0 no navegador, sem credenciais secretas no repositório. */
(() => {
    "use strict";
    const byId = id => document.getElementById(id);
    const scope = "https://www.googleapis.com/auth/analytics.readonly";
    const endpoint = "https://analyticsdata.googleapis.com/v1beta/properties/";
    const formatter = new Intl.NumberFormat("pt-BR");
    const ui = Object.fromEntries(["property","client-id","connect-form","connect","connection","toolbar","period","refresh","disconnect","status","dashboard","summary","timeline","period-summary","pages","countries","sources","devices","events","works","contacts","filters","downloads","contact-pages","shop-events","shop-products","shop-formats","shop-orders","shop-cart","shop-checkout"].map(id => [id,byId(id)]));
    let token = "";
    let expiresAt = 0;
    let property = "";
    let pending = null;

    function status(message, error = false) {
        ui.status.textContent = message;
        ui.status.classList.toggle("error", error);
    }
    function el(tag, text, className) {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    }
    function format(value) {
        return value === undefined || value === null || value === "" || !Number.isFinite(Number(value))
            ? "—" : formatter.format(Number(value));
    }
    function duration(value) {
        if (value === undefined || value === null || value === "" || !Number.isFinite(Number(value))) return "—";
        const total = Math.max(0,Math.round(Number(value)));
        const hours = Math.floor(total/3600), minutes = Math.floor((total%3600)/60), seconds = total%60;
        return (hours ? hours+"h " : "")+(minutes ? minutes+"m " : "")+seconds+"s";
    }
    function percentage(value) {
        return value === undefined || value === null || value === "" || !Number.isFinite(Number(value))
            ? "—" : new Intl.NumberFormat("pt-BR",{style:"percent",maximumFractionDigits:1}).format(Number(value));
    }
    function dateLabel(value) {
        return /^\d{8}$/.test(value) ? value.slice(6,8)+"/"+value.slice(4,6) : value;
    }
    function clearReport() {
        for (const id of ["summary","timeline","pages","countries","sources","devices","events","works","contacts","filters","downloads","contact-pages","shop-events","shop-products","shop-formats","shop-orders","shop-cart","shop-checkout"]) ui[id].replaceChildren();
        ui["period-summary"].textContent = "";
    }
    function disconnect(message = "Sessão encerrada.") {
        pending?.abort();
        pending = null;
        token = "";
        expiresAt = 0;
        property = "";
        clearReport();
        ui.dashboard.hidden = true;
        ui.toolbar.hidden = true;
        ui.connection.hidden = false;
        ui.connect.disabled = false;
        ui.refresh.disabled = false;
        ui.period.disabled = false;
        status(message);
    }
    function loadConfig() {
        try {
            ui.property.value = localStorage.getItem("ga4AdminProperty") || "";
            ui["client-id"].value = localStorage.getItem("ga4AdminOAuthClient") || "";
        } catch { /* Navegador pode bloquear armazenamento local. */ }
    }
    function saveConfig() {
        try {
            localStorage.setItem("ga4AdminProperty", ui.property.value.trim());
            localStorage.setItem("ga4AdminOAuthClient", ui["client-id"].value.trim());
        } catch { /* Apenas identificadores públicos; nenhum token é persistido. */ }
    }
    function tokenIsValid() {
        return Boolean(token && Date.now() < expiresAt);
    }
    function errorText(error) {
        if (error?.status === 401) return "Sessão expirada. Conecte novamente.";
        if (error?.status === 403) return "Acesso não autorizado. Verifique as permissões da propriedade e a ativação da Data API.";
        if (error?.status === 429) return "Limite de consultas atingido. Tente novamente mais tarde.";
        return error?.message || "Não foi possível consultar o Google Analytics.";
    }
    function request(dimensions, metrics, options = {}) {
        const days = Number(ui.period.value);
        return {
            dateRanges: [{ startDate: (days - 1) + "daysAgo", endDate: "today" }],
            dimensions: dimensions.map(name => ({name})),
            metrics: metrics.map(name => ({name})),
            ...options
        };
    }
    async function runReport(body, signal) {
        if (!tokenIsValid()) throw Object.assign(new Error("Sessão expirada."), { status: 401 });
        const response = await fetch(endpoint + property + ":runReport", {
            method: "POST",
            headers: {"Authorization":"Bearer " + token, "Content-Type":"application/json"},
            body: JSON.stringify(body),
            signal,
            cache: "no-store"
        });
        let data;
        try { data = await response.json(); } catch { data = {}; }
        if (!response.ok) throw Object.assign(new Error(data.error?.message || "Erro na consulta à Data API."), {status:response.status});
        return data;
    }
    function rows(report) {
        return (report.rows || []).map(row => ({
            dimensions: (row.dimensionValues || []).map(v => v.value),
            metrics: (row.metricValues || []).map(v => v.value)
        }));
    }
    function summary(report) {
        const values = rows(report)[0]?.metrics || [];
        const labels = ["Visualizações", "Usuários ativos", "Sessões", "Eventos", "Duração média da sessão", "Taxa de engajamento"];
        ui.summary.replaceChildren(...labels.map((label,i) => {
            const item = el("div",undefined,"metric");
            const value = i===4 ? duration(values[i]) : i===5 ? percentage(values[i]) : format(values[i]);
            item.append(el("span",label),el("strong",value));
            return item;
        }));
    }
    function showEmpty(container,text, isError = false) {
        container.replaceChildren(el("p",text,isError ? "empty error-text" : "empty"));
    }
    function reportTable(container,report,columns) {
        const list = rows(report);
        if (!list.length) return showEmpty(container,"Nenhum dado no período.");
        const tbl = el("table");
        const head = el("thead"), hr = el("tr");
        for (const col of columns) {
            const th = el("th",col.title,col.numeric ? "number" : undefined);
            th.scope = "col";
            hr.append(th);
        }
        head.append(hr);
        const body = el("tbody");
        for (const row of list) {
            const tr = el("tr");
            for (const col of columns) tr.append(el("td",col.value(row),col.numeric ? "number" : undefined));
            body.append(tr);
        }
        tbl.append(head,body);
        container.replaceChildren(tbl);
    }
    const dim = (title,index=0,translate=v=>v) => ({title,value:r=>translate(r.dimensions[index]||"—")});
    const metric = (title,index=0,fn=format) => ({title,numeric:true,value:r=>fn(r.metrics[index])});
    function table(container,report,dimensionTitle,metricTitle,translate=v=>v) {
        reportTable(container,report,[dim(dimensionTitle,0,translate),metric(metricTitle)]);
    }
    function chart(report) {
        const items = rows(report);
        if (!items.length) return showEmpty(ui.timeline,"Nenhuma visualização disponível no período.");
        const max = Math.max(1,...items.map(r => Number(r.metrics[0]) || 0));
        const graph = el("div",undefined,"chart");
        graph.setAttribute("role","img");
        graph.setAttribute("aria-label","Visualizações por dia: " + items.map(r => dateLabel(r.dimensions[0])+": "+format(r.metrics[0])).join("; "));
        for (const row of items) {
            const day = dateLabel(row.dimensions[0]);
            const bar = el("div",undefined,"bar");
            bar.title = day + ": " + format(row.metrics[0]) + " visualizações";
            const fill = el("span");
            fill.style.height = (100 * (Number(row.metrics[0]) || 0) / max) + "%";
            bar.append(fill);
            graph.append(bar);
        }
        const labels = el("div",undefined,"chart-labels");
        labels.append(el("span",dateLabel(items[0].dimensions[0])),el("span",dateLabel(items[items.length-1].dimensions[0])));
        ui.timeline.replaceChildren(graph,labels);
        ui["period-summary"].textContent = "Últimos " + ui.period.value + " dias";
    }
    const order = metricName => [{metric:{metricName},desc:true}];
    const fieldFilter = (fieldName,value) => ({filter:{fieldName,stringFilter:{matchType:"EXACT",value}}});
    const eventFilter = value => Array.isArray(value)
        ? {filter:{fieldName:"eventName",inListFilter:{values:value}}}
        : fieldFilter("eventName",value);
    const eventNames = {
        view_work:"Abertura de obra", portfolio_download:"Download do portfólio", pdf_download:"Download de PDF",
        contact_click:"Clique em contato", filter_apply:"Filtro aplicado", filter_remove:"Filtro removido",
        filter_panel_open:"Abertura de filtros", view_item_list:"Exibição da lista de produtos", view_item:"Abertura de produto",
        select_item:"Seleção de produto", add_to_cart:"Adição ao carrinho",remove_from_cart:"Remoção do carrinho",
        begin_checkout:"Revisão do pedido",shop_order_click:"Pedido encaminhado ao WhatsApp",
        shop_product_inquiry:"Produto consultado",page_view:"Visualização de página", user_engagement:"Engajamento",
        session_start:"Início de sessão",first_visit:"Primeira visita", click:"Clique externo", scroll:"Rolagem", file_download:"Download automático de arquivo"
    };
    const channels = { instagram:"Instagram",email:"E-mail",whatsapp:"WhatsApp" };
    const filterNames = {series:"Série",year:"Ano",background:"Fundo",orientation:"Orientação",collection:"Acervo",spatiality:"Tipo"};
    const filterValues = {artist:"Artista",private:"Privado",vertical:"Vertical",horizontal:"Horizontal",magenta:"Magenta",verde:"Verde"};
    const filterLabel = value => {
        const [type,...parts] = value.split("|"), choice = parts.join("|");
        return choice ? (filterNames[type]||type)+": "+(filterValues[choice]||choice) : value;
    };
    const pdfLabel = value => {
        if(value === "(not set)") return "PDF não identificado";
        try{return decodeURIComponent(value.split("/").pop())||value;}catch{return value;}
    };
    const shopPath = {filter:{fieldName:"pagePath",stringFilter:{matchType:"FULL_REGEXP",value:"^/(prints|velas)(/.*)?$"}}};
    const shopPageName = value => value.startsWith("/prints")?"Prints":value.startsWith("/velas")?"Velas":value;
    const deviceName = value => ({desktop:"Computador",mobile:"Celular",tablet:"Tablet"})[value]||value;

    async function refresh() {
        if (!tokenIsValid()) return disconnect("Sessão expirada. Conecte-se novamente.");
        pending?.abort();
        const controller = new AbortController();
        pending = controller;
        ui.refresh.disabled = true;
        ui.period.disabled = true;
        status("Consultando dados do Google Analytics…");
        try {
            // Confirma a autorização da propriedade antes de mostrar qualquer relatório.
            const totals = await runReport(request([],["screenPageViews","activeUsers","sessions","eventCount","averageSessionDuration","engagementRate"]),controller.signal);
            if (controller.signal.aborted) return;
            ui.connection.hidden = true;
            ui.toolbar.hidden = false;
            ui.dashboard.hidden = false;
            clearReport();
            summary(totals);
            const tasks = [
                {id:"timeline", body:request(["date"],["screenPageViews"],{orderBys:[{dimension:{dimensionName:"date"}}],limit:"100",keepEmptyRows:true}), render:chart},
                {id:"pages", body:request(["pagePath"],["screenPageViews","userEngagementDuration"],{orderBys:order("screenPageViews"),limit:"12"}), render:r=>reportTable(ui.pages,r,[
                    dim("Página"),metric("Visualizações"),{title:"Tempo ativo / vis.",numeric:true,value:row=>Number(row.metrics[0])>0 && row.metrics[1]!==undefined && row.metrics[1]!=="" ? duration(Number(row.metrics[1])/Number(row.metrics[0])) : "—"}
                ])},
                {id:"countries", body:request(["country"],["activeUsers"],{orderBys:order("activeUsers"),limit:"12"}), render:r=>table(ui.countries,r,"País","Usuários")},
                {id:"sources", body:request(["sessionSourceMedium"],["sessions"],{orderBys:order("sessions"),limit:"12"}), render:r=>table(ui.sources,r,"Origem / meio","Sessões")},
                {id:"devices", body:request(["deviceCategory"],["activeUsers"],{orderBys:order("activeUsers"),limit:"10"}), render:r=>table(ui.devices,r,"Dispositivo","Usuários",deviceName)},
                {id:"events", body:request(["eventName"],["eventCount"],{orderBys:order("eventCount"),limit:"40"}), render:r=>table(ui.events,r,"Evento","Ocorrências",v=>eventNames[v]||v)},
                {id:"works", body:request(["customEvent:work_title"],["eventCount"],{dimensionFilter:eventFilter("view_work"),orderBys:order("eventCount"),limit:"40"}), render:r=>table(ui.works,r,"Obra","Aberturas"), setup:"Registre a dimensão personalizada work_title no GA4 (escopo: evento)."},
                {id:"contacts", body:request(["customEvent:contact_channel"],["eventCount"],{dimensionFilter:eventFilter("contact_click"),orderBys:order("eventCount"),limit:"10"}), render:r=>table(ui.contacts,r,"Canal","Cliques",v=>channels[v]||v), setup:"Registre a dimensão personalizada contact_channel no GA4 (escopo: evento)."},
                {id:"contact-pages",body:request(["pagePath"],["eventCount"],{dimensionFilter:eventFilter("contact_click"),orderBys:order("eventCount"),limit:"12"}),render:r=>table(ui["contact-pages"],r,"Página","Cliques")},
                {id:"filters",body:request(["customEvent:filter_option"],["eventCount"],{dimensionFilter:eventFilter("filter_apply"),orderBys:order("eventCount"),limit:"30"}),render:r=>table(ui.filters,r,"Filtro ativado","Aplicações",filterLabel),setup:"Registre a dimensão personalizada filter_option no GA4 (escopo: evento)."},
                {id:"downloads",body:request(["fileName"],["eventCount"],{dimensionFilter:eventFilter(["portfolio_download","pdf_download"]),orderBys:order("eventCount"),limit:"20"}),render:r=>table(ui.downloads,r,"Arquivo","Cliques",pdfLabel)},
                {id:"shop-events",body:request(["pagePath","eventName"],["eventCount"],{dimensionFilter:{andGroup:{expressions:[shopPath,eventFilter(["view_item_list","view_item","select_item","add_to_cart","remove_from_cart","begin_checkout","shop_order_click"])]}},orderBys:order("eventCount"),limit:"30"}),render:r=>reportTable(ui["shop-events"],r,[dim("Seção",0,shopPageName),dim("Interação",1,v=>eventNames[v]||v),metric("Ocorrências")])},
                {id:"shop-products",body:request(["itemName","itemCategory"],["itemsViewed"],{orderBys:order("itemsViewed"),limit:"25"}),render:r=>reportTable(ui["shop-products"],r,[dim("Produto"),dim("Seção",1),metric("Aberturas")])},
                {id:"shop-formats",body:request(["itemVariant"],["itemsAddedToCart"],{dimensionFilter:fieldFilter("itemCategory","Prints"),orderBys:order("itemsAddedToCart"),limit:"12"}),render:r=>table(ui["shop-formats"],r,"Formato","Unidades")},
                {id:"shop-orders",body:request(["customEvent:shop_item"],["eventCount"],{dimensionFilter:eventFilter("shop_product_inquiry"),orderBys:order("eventCount"),limit:"25"}),render:r=>table(ui["shop-orders"],r,"Produto","Consultas"),setup:"Registre a dimensão personalizada shop_item no GA4 (escopo: evento)."},
                {id:"shop-cart",body:request(["itemName","itemCategory"],["itemsAddedToCart"],{orderBys:order("itemsAddedToCart"),limit:"25"}),render:r=>reportTable(ui["shop-cart"],r,[dim("Produto"),dim("Seção",1),metric("Unidades")])},
                {id:"shop-checkout",body:request(["itemName","itemCategory"],["itemsCheckedOut"],{orderBys:order("itemsCheckedOut"),limit:"25"}),render:r=>reportTable(ui["shop-checkout"],r,[dim("Produto"),dim("Seção",1),metric("Unidades")])}
            ];
            for(const task of tasks) showEmpty(ui[task.id],"Carregando…");
            const results = [];
            // A propriedade padrão admite até dez consultas simultâneas.
            // Limita a cinco, deixando margem para outras abas do Analytics.
            for(let i=0;i<tasks.length && !controller.signal.aborted;i+=5) {
                const batch = await Promise.allSettled(tasks.slice(i,i+5).map(async task => {
                    try {
                        const report = await runReport(task.body,controller.signal);
                        if (!controller.signal.aborted) task.render(report);
                        return report;
                    } catch(error) {
                        if (!controller.signal.aborted) {
                            if (error.status === 401) disconnect("Sessão expirada. Conecte-se novamente.");
                            else showEmpty(ui[task.id],error.status === 400 && task.setup ? task.setup : errorText(error),true);
                        }
                        throw error;
                    }
                }));
                results.push(...batch);
            }
            if (controller.signal.aborted) return;
            const partial = results.some(r=>r.status==="rejected");
            const thresholded = totals.metadata?.subjectToThresholding || results.some(r=>r.status==="fulfilled" && r.value.metadata?.subjectToThresholding);
            status("Atualizado às " + new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}) +
                (partial ? " · Alguns relatórios estão indisponíveis." : "") +
                (thresholded ? " · O GA4 aplicou limites de privacidade." : ""));
        } catch(error) {
            if (!controller.signal.aborted) {
                disconnect(errorText(error));
                status(errorText(error),true);
            }
        } finally {
            if (pending === controller) {
                pending = null;
                ui.refresh.disabled = false;
                ui.period.disabled = false;
                ui.connect.disabled = false;
            }
        }
    }
    ui["connect-form"].addEventListener("submit", event => {
        event.preventDefault();
        const chosenProperty = ui.property.value.trim();
        const clientId = ui["client-id"].value.trim();
        if (!/^\d+$/.test(chosenProperty) || !/^[a-zA-Z0-9_.-]+\.apps\.googleusercontent\.com$/.test(clientId)) {
            return status("Preencha um ID de propriedade numérico e um ID de cliente OAuth válido.",true);
        }
        if (!window.google?.accounts?.oauth2) return status("O serviço de login do Google ainda não carregou. Tente novamente.",true);
        saveConfig();
        ui.connect.disabled = true;
        status("Aguardando autorização do Google…");
        try {
            const client = google.accounts.oauth2.initTokenClient({
                client_id:clientId, scope, include_granted_scopes:false,
                callback:response=>{
                    ui.connect.disabled = false;
                    if (response.error || !response.access_token) return status(response.error_description || "Autorização não concluída.",true);
                    if (!google.accounts.oauth2.hasGrantedAllScopes(response,scope)) return status("Permita a leitura dos dados do Analytics para continuar.",true);
                    token = response.access_token;
                    expiresAt = Date.now()+ Math.max(0,Number(response.expires_in)-30)*1000;
                    property = chosenProperty;
                    refresh();
                },
                error_callback:error=>{
                    ui.connect.disabled = false;
                    status(error.type==="popup_closed" ? "A janela de login foi fechada." : "Não foi possível abrir o login do Google.",true);
                }
            });
            client.requestAccessToken({prompt:"select_account"});
        } catch(error) {
            ui.connect.disabled = false;
            status(errorText(error),true);
        }
    });
    ui.refresh.addEventListener("click",refresh);
    ui.period.addEventListener("change",refresh);
    ui.disconnect.addEventListener("click",()=>disconnect());
    loadConfig();
})();
