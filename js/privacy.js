(() => {
    "use strict";
    const texts = {
        pt: ["Privacidade","Voltar à bio","Estatísticas de navegação","Este portfólio usa o Google Analytics 4 para entender sua audiência, incluindo visualizações de páginas e obras, tempo de interação, filtros utilizados, downloads e cliques de contato. Na loja, também são medidas interações com produtos, carrinho e intenção de pedido; os eventos personalizados não incluem os dados do formulário de entrega. O armazenamento de cookies analíticos e publicitários está desativado. Sinais sem cookies ainda podem ser enviados ao Google, que processa dados técnicos para gerar estatísticas.","Usamos essas métricas para melhorar o conteúdo e a navegação do portfólio. A coleta não foi configurada para publicidade personalizada, remarketing ou identificação nominal de visitantes.","Como o Google usa informações de sites e aplicativos","Sua preferência","Você pode impedir o envio de sinais de audiência do site neste navegador. Sua escolha será armazenada localmente, sem afetar o acesso às obras.","Desativar estatísticas de navegação neste navegador","Dúvidas ou solicitações de privacidade:","Preferência salva neste navegador.","Não foi possível salvar a preferência neste navegador."],
        es: ["Privacidad","Volver a la bio","Estadísticas de navegación","Este portafolio utiliza Google Analytics 4 para conocer su audiencia, incluidas las visitas a páginas y obras, el tiempo de interacción, los filtros utilizados, las descargas y los clics de contacto. En la tienda también se miden las interacciones con productos, el carrito y la intención de pedido; los eventos personalizados no incluyen datos del formulario de entrega. El almacenamiento de cookies analíticas y publicitarias está desactivado. Aun así, pueden enviarse señales sin cookies a Google, que procesa datos técnicos para generar estadísticas.","Usamos estas métricas para mejorar el contenido y la navegación del portafolio. La medición no se configuró para publicidad personalizada, remarketing ni identificación nominal de visitantes.","Cómo usa Google la información de sitios y aplicaciones","Tu preferencia","Puedes impedir el envío de señales de audiencia del sitio en este navegador. Tu elección se guardará localmente sin afectar el acceso a las obras.","Desactivar las estadísticas de navegación en este navegador","Consultas o solicitudes de privacidad:","Preferencia guardada en este navegador.","No se pudo guardar la preferencia en este navegador."],
        en: ["Privacy","Back to bio","Website analytics","This portfolio uses Google Analytics 4 to understand its audience, including page and artwork views, engagement time, filter use, downloads and contact clicks. The shop also measures product interactions, cart activity and order intent; custom events do not include delivery form data. Analytics and advertising cookie storage is disabled. Cookieless signals may still be sent to Google, which processes technical data to produce statistics.","We use these metrics to improve the portfolio's content and navigation. Measurement is not configured for personalized advertising, remarketing or identifying visitors by name.","How Google uses information from sites and apps","Your preference","You can prevent this site's audience signals from being sent in this browser. Your choice is stored locally and does not affect access to the artworks.","Disable website analytics in this browser","Privacy questions or requests:","Preference saved in this browser.","Unable to save your preference in this browser."]
    };
    const ids = ["privacy-title","back","privacy-subtitle","privacy-data","privacy-purpose","google-privacy","preference-title","preference-copy","opt-out-label","privacy-contact"];
    const checkbox = document.getElementById("opt-out");
    let lang = "pt";
    try {
        const stored = localStorage.getItem("siteLanguage");
        if (texts[stored]) lang = stored;
        checkbox.checked = localStorage.getItem("siteAnalyticsDisabled") === "true";
    } catch {}
    function translate() {
        document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
        document.title = texts[lang][0] + " | Gustavo Poester";
        ids.forEach((id,i)=>document.getElementById(id).textContent=texts[lang][i]);
        document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));
        document.getElementById("privacy-status").textContent = "";
    }
    document.querySelectorAll("[data-lang]").forEach(button=>button.addEventListener("click",()=>{lang=button.dataset.lang;translate();}));
    checkbox.addEventListener("change",()=>{
        try {
            localStorage.setItem("siteAnalyticsDisabled",String(checkbox.checked));
            document.getElementById("privacy-status").textContent = texts[lang][10];
        } catch {
            checkbox.checked = !checkbox.checked;
            document.getElementById("privacy-status").textContent = texts[lang][11];
        }
    });
    translate();
})();
