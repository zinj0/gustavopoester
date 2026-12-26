/* Painel GA4: OAuth 2.0 no navegador, sem credenciais secretas no repositório. */
(() => {
    "use strict";
    const byId = id => document.getElementById(id);
    const scope = "https://www.googleapis.com/auth/analytics.readonly";
    const endpoint = "https://analyticsdata.googleapis.com/v1beta/properties/";
    const formatter = new Intl.NumberFormat("pt-BR");
    const ui = Object.fromEntries(["property","client-id","connect-form","connect","connection","toolbar","period","refresh","disconnect","status","dashboard","summary","timeline","period-summary","pages","countries","sources","events","works","contacts"].map(id => [id,byId(id)]));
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
    function dateLabel(value) {
        return /^\d{8}$/.test(value) ? value.slice(6,8)+"/"+value.slice(4,6) : value;
    }
    function clearReport() {
        for (const id of ["summary","timeline","pages","countries","sources","events","works","contacts"]) ui[id].replaceChildren();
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
        const labels = ["Visualizações", "Usuários ativos", "Sessões", "Eventos"];
        ui.summary.replaceChildren(...labels.map((label,i) => {
            const item = el("div",undefined,"metric");
            item.append(el("span",label),el("strong",format(values[i])));
            return item;
        }));
    }
    function showEmpty(container,text, isError = false) {
        container.replaceChildren(el("p",text,isError ? "empty error-text" : "empty"));
    }
    function table(container, report, dimensionTitle, metricTitle, translate = v => v) {
        const list = rows(report);
        if (!list.length) return showEmpty(container,"Nenhum dado no período.");
        const tbl = el("table");
        const head = el("thead");
        const hr = el("tr");
        hr.append(el("th",dimensionTitle),el("th",metricTitle));
        head.append(hr);
        const body = el("tbody");
        for(const row of list) {
            const tr = el("tr");
            tr.append(el("td",translate(row.dimensions[0] || "—")),el("td",format(row.metrics[0])));
            body.append(tr);
        }
        tbl.append(head,body);
        container.replaceChildren(tbl);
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
    const eventFilter = value => ({filter:{fieldName:"eventName",stringFilter:{matchType:"EXACT",value}}});
    const eventNames = {
        view_work:"Abertura de obra", portfolio_download:"Download do portfólio", contact_click:"Clique em contato",
        page_view:"Visualização de página", user_engagement:"Engajamento", session_start:"Início de sessão",
        first_visit:"Primeira visita", click:"Clique externo", scroll:"Rolagem", file_download:"Download de arquivo"
    };
    const channels = { instagram:"Instagram",email:"E-mail",whatsapp:"WhatsApp" };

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
            const totals = await runReport(request([],["screenPageViews","activeUsers","sessions","eventCount"]),controller.signal);
            if (controller.signal.aborted) return;
            ui.connection.hidden = true;
            ui.toolbar.hidden = false;
            ui.dashboard.hidden = false;
            clearReport();
            summary(totals);
            const tasks = [
                {id:"timeline", body:request(["date"],["screenPageViews"],{orderBys:[{dimension:{dimensionName:"date"}}],limit:"100",keepEmptyRows:true}), render:chart},
                {id:"pages", body:request(["pagePath"],["screenPageViews"],{orderBys:order("screenPageViews"),limit:"12"}), render:r=>table(ui.pages,r,"Página","Visualizações")},
                {id:"countries", body:request(["country"],["activeUsers"],{orderBys:order("activeUsers"),limit:"12"}), render:r=>table(ui.countries,r,"País","Usuários")},
                {id:"sources", body:request(["sessionSourceMedium"],["sessions"],{orderBys:order("sessions"),limit:"12"}), render:r=>table(ui.sources,r,"Origem / meio","Sessões")},
                {id:"events", body:request(["eventName"],["eventCount"],{orderBys:order("eventCount"),limit:"20"}), render:r=>table(ui.events,r,"Evento","Ocorrências",v=>eventNames[v]||v)},
                {id:"works", body:request(["customEvent:work_title"],["eventCount"],{dimensionFilter:eventFilter("view_work"),orderBys:order("eventCount"),limit:"15"}), render:r=>table(ui.works,r,"Obra","Aberturas"), setup:"Registre a dimensão personalizada work_title no GA4 (escopo: evento)."},
                {id:"contacts", body:request(["customEvent:contact_channel"],["eventCount"],{dimensionFilter:eventFilter("contact_click"),orderBys:order("eventCount"),limit:"10"}), render:r=>table(ui.contacts,r,"Canal","Cliques",v=>channels[v]||v), setup:"Registre a dimensão personalizada contact_channel no GA4 (escopo: evento)."}
            ];
            for(const task of tasks) showEmpty(ui[task.id],"Carregando…");
            const results = await Promise.allSettled(tasks.map(async task => {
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
