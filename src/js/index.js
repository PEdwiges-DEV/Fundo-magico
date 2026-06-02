document.addEventListener('DOMContentLoaded', function (){
// Objetivo:
// Enviar um texto de um formulário para uma API do n8n e exibir o resultado o código html, css e colocar a animação no fundo da tela do site.

// Passos:
// 1. No JavaScript, pegar o evento de submit do formulário para evitar o recarregamento da página.
// 2. Obter o valor digitado pelo usuário no campo de texto.
// 3. Exibir um indicador de carregamento enquanto a requisição está sendo processada.
// 4. Fazer uma requisição HTTP (POST) para a API do n8n, enviando o texto do formulário no corpo da requisição em formato JSON.
// 5. Receber a resposta da API do n8n (esperando um JSON com o código HTML/CSS do background).
// 6. Se a resposta for válida, exibir o código HTML/CSS retornado na tela:
//    - Mostrar o HTML e CSS gerado em uma área de preview.
//    - Inserir o CSS retornado dinamicamente na página para aplicar o background.
// 7. Remover o indicador de carregamento após o recebimento da resposta.

// 1. No JavaScript, pegar o evento de submit do formulário para evitar o recarregamento da página.
let form = document.querySelector('form');
// 2. Obter o valor digitado pelo usuário no campo de texto.
    const description = document.getElementById('description');
    const htmlCode = document.getElementById("html-code");
    const cssCode = document.getElementById("css-code");
    const preview = document.getElementById("preview-section");

// fallback se o form tiver uma classe diferente
if(!form){
    form = document.querySelector('.form-group') || document.querySelector('[data-form]');
}

if(!form){
    console.error('Form não encontrado. Verifique se existe <form> na página.');
}
if(!description) console.error('Elemento #description não encontrado.');
if(!htmlCode) console.error('Elemento #html-code não encontrado.');
if(!cssCode) console.error('Elemento #css-code não encontrado.');
if(!preview) console.error('Elemento #preview-section não encontrado.');
    
    function setLoading(isLoading){
        console.log('setLoading:', isLoading)
        const button = document.getElementById('generate-btn');
       if(!button) return; // evita erro se botão não existir
       if(isLoading){
        button.innerHTML = 'Gerando Background...';
       }else{
        button.innerHTML = "Gerar Background";
       }
    }
    function applyGeneratePreview(html, css){
        htmlCode.textContent = html;
        cssCode.textContent = css;

        // limpar o conteudo anterior
        preview.innerHTML = html;

        // inserir ou atualizar uma tag <style> dedicada
        let style = document.getElementById('generated-bg-style');
        if(!style){
            style = document.createElement('style');
            style.id = 'generated-bg-style';
            document.head.appendChild(style);
        }
        style.textContent = css;
    }

    function getColorsFromDescription(desc){
        const inputColor = (desc||'').toLowerCase();
        const colorMap = {
            'azul escuro': ['#0b3d91','#2563eb','#93c5fd'],
            'azul royal': ['#1e40af','#3b82f6','#93c5fd'],
            'azul marinho': ['#0f172a','#1e3a8a','#60a5fa'],
            'azul celeste': ['#60a5fa','#93c5fd','#bfdbfe'],
            'azul claro': ['#7dd3fc','#93c5fd','#bfdbfe'],
            'azul': ['#0ea5e9','#60a5fa','#93c5fd'],
            'verde escuro': ['#064e3b','#16a34a','#86efac'],
            'verde claro': ['#22c55e','#6ee7b7','#d9f99d'],
            'verde': ['#10b981','#34d399','#a7f3d0'],
            'vermelho escuro': ['#991b1b','#dd0e0e','#fca5a5'],
            'vermelho claro': ['#f43f5e','#fb7185','#fecdd3'],
            'vermelho': ['#ef4444','#f87171','#fca5a5'],
            'rosa choque': ['#be185d','#ec4899','#f9a8d4'],
            'rosa claro': ['#f472b6','#fb7185','#fbcfe8'],
            'rosa': ['#fb7185','#f9a8d4','#fda4af'],
            'roxo escuro': ['#581c87','#7c3aed','#c4b5fd'],
            'roxo claro': ['#8b5cf6','#c4b5fd','#ddd6fe'],
            'roxo': ['#4f12b2','#a78bfa','#c4b5fd'],
            'violeta': ['#7c3aed','#8b5cf6','#c4b5fd'],
            'amarelo escuro': ['#b45309','#f59e0b','#fde68a'],
            'amarelo claro': ['#fde047','#fef08a','#fef9c3'],
            'amarelo': ['#f59e0b','#fbbf24','#fde68a'],
            'laranja escuro': ['#c2410c','#f97316','#fdba74'],
            'laranja claro': ['#fb923c','#fdba74','#fed7aa'],
            'laranja': ['#fb923c','#fdba74','#fed7aa'],
            'preto': ['#000000','#374151','#6b7280'],
            'grafite': ['#1f2937','#4b5563','#9ca3af'],
            'cinza escuro': ['#374151','#6b7280','#9ca3af'],
            'cinza claro': ['#9ca3af','#d1d5db','#e5e7eb'],
            'cinza': ['#6b7280','#9ca3af','#d1d5db'],
            'branco': ['#ffffff','#f3f4f6','#e5e7eb'],
            'bege': ['#f5e0b7','#f8d9a8','#fde9c8'],
            'creme': ['#fdf2e9','#fbedd7','#f7e3c5'],
            'marrom': ['#5d4037','#8b5e3c','#d1bfa7'],
            'castanho': ['#4b2e2b','#7c4d4b','#d7ccc8'],
            'dourado': ['#b45309','#f59e0b','#fbbf24'],
            'turquesa': ['#0ea5e9','#2dd4bf','#99f6e4'],
            'ciano': ['#06b6d4','#22d3ee','#7dd3fc'],
            'magenta': ['#d946ef','#f472b6','#f9a8d4']
        };
        const hexMatch = inputColor.match(/#([0-9a-f]{3,6})/ig);
        function lightenHex(hex, percent){
            hex = hex.replace('#','');
            if(hex.length === 3) hex = hex.split('').map(c=>c+c).join('');
            const num = parseInt(hex,16);
            let r = (num >> 16) & 0xFF;
            let g = (num >> 8) & 0xFF;
            let b = num & 0xFF;
            r = Math.round(r + (255 - r) * percent);
            g = Math.round(g + (255 - g) * percent);
            b = Math.round(b + (255 - b) * percent);
            return '#'+((1<<24) + (r<<16) + (g<<8) + b).toString(16).slice(1);
        }
        if(hexMatch && hexMatch.length > 0){
            if(hexMatch.length === 1){
                const hex = '#'+hexMatch[0].replace('#','');
                return [hex, lightenHex(hex,0.35)];
            }
            const first = '#'+hexMatch[0].replace('#','');
            const second = '#'+hexMatch[1].replace('#','');
            return [first, second];
        }
        const foundKeys = Object.keys(colorMap)
            .filter(k => inputColor.includes(k))
            .sort((a,b) => {
                if (a.length !== b.length) return b.length - a.length;
                return inputColor.indexOf(a) - inputColor.indexOf(b);
            });
        if(foundKeys.length >= 2){
            return [colorMap[foundKeys[0]][0], colorMap[foundKeys[foundKeys.length-1]][2]];
        }
        if(foundKeys.length === 1) return [colorMap[foundKeys[0]][0], colorMap[foundKeys[0]][2]];
        return ['#0ea5e9','#93c5fd'];
    }

    function ensureGradientCss(css, desc){
        if(!css) return null;
        const hasBg = /background\s*:|gradient\(|background-image\s*:/i.test(css);
        if(hasBg) return css;
        const colors = getColorsFromDescription(desc);
        return `html,body{height:100%;margin:0;overflow-x:hidden} body{position:relative;min-height:100vh;background:linear-gradient(135deg,${colors[0]} 0%,${colors[1]} 100%);background-size:200% 200%;animation:bgMove 4s ease infinite alternate;} body::before{content:'';position:fixed;inset:0;background:linear-gradient(135deg,rgba(255,255,255,0.18) 0%,transparent 22%,rgba(255,255,255,0.08) 32%,transparent 55%,rgba(255,255,255,0.12) 65%,transparent 100%);transform:skewX(-18deg);animation:stripeSlide 8s linear infinite;pointer-events:none;opacity:0.75;} body::after{content:'';position:fixed;inset:0;background:linear-gradient(135deg,transparent 0%,rgba(0,0,0,0.12) 35%,rgba(0,0,0,0.08) 45%,transparent 100%);pointer-events:none;mix-blend-mode:overlay;} @keyframes bgMove{0%{background-position:0 0}100%{background-position:100% 100%}} @keyframes stripeSlide{0%{transform:translateX(-25%) skewX(-18deg)}50%{transform:translateX(25%) skewX(-18deg)}100%{transform:translateX(-25%) skewX(-18deg)}}`;
    }
form.addEventListener('submit', async function (event){
    event.preventDefault();
    
    const descriptionValue = description.value.trim();
    
    if(!descriptionValue){
        return;
    }

    // 3. Exibir um indicador de carregamento enquanto a requisição está sendo processada.
    setLoading(true);

    // 4. Fazer uma requisição HTTP (POST) para a API do n8n, enviando o texto do formulário no corpo da requisição em formato JSON.
    try{
        const response = await fetch('https://prised.app.n8n.cloud/webhook/f0fe758b-b0fb-4dd2-9129-7b44eab8c79e', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({description: descriptionValue})
        });

        if(!response.ok){
            const text = await response.text().catch(()=>null);
            throw new Error(`HTTP ${response.status}: ${text || response.statusText}`);
        }

        let data;
        console.log('HTTP status:', response.status, response.statusText);
        response.headers.forEach((v,k)=> console.log('header', k+':', v));

        const rawText = await response.text();
        if(!rawText || !rawText.trim()){
            console.warn('Resposta vazia (nenhum conteúdo retornado). Aplicando fallback local.');

            const colors = getColorsFromDescription(descriptionValue);

            const defaultHtml = '<div class="fallback-bg"></div>';
            const defaultCss = `html,body{height:100%;margin:0;overflow-x:hidden} body{position:relative;min-height:100vh;background:linear-gradient(135deg,${colors[0]} 0%,${colors[1]} 100%);background-size:200% 200%;animation:bgMove 4s ease infinite alternate;} body::before{content:'';position:fixed;inset:0;background:linear-gradient(135deg,rgba(255,255,255,0.18) 0%,transparent 22%,rgba(255,255,255,0.08) 32%,transparent 55%,rgba(255,255,255,0.12) 65%,transparent 100%);transform:skewX(-18deg);animation:stripeSlide 8s linear infinite;pointer-events:none;opacity:0.75;} body::after{content:'';position:fixed;inset:0;background:linear-gradient(135deg,transparent 0%,rgba(0,0,0,0.12) 35%,rgba(0,0,0,0.08) 45%,transparent 100%);pointer-events:none;mix-blend-mode:overlay;} @keyframes bgMove{0%{background-position:0 0}100%{background-position:100% 100%}} @keyframes stripeSlide{0%{transform:translateX(-25%) skewX(-18deg)}50%{transform:translateX(25%) skewX(-18deg)}100%{transform:translateX(-25%) skewX(-18deg)}}`;

            try{
                applyGeneratePreview(defaultHtml, defaultCss);
            }catch(fbErr){
                console.error('Erro ao aplicar fallback:', fbErr);
            }

            // não tentar parsear JSON se a resposta estiver vazia
            return;
        }
        try{
            data = JSON.parse(rawText);
        }catch(parseErr){
            console.error('Resposta bruta da API:', rawText);
            throw new Error('Resposta não é JSON: ' + rawText.slice(0,200));
        }

        console.log('Resposta da API:', data);

        let html = data.html || "Nenhum codigo HTML retornado.";
        let css = data.css || "";

        // garantir que o CSS final contenha um gradiente baseado na descrição
        const enforced = ensureGradientCss(css, descriptionValue);
        if(enforced) css = enforced;

        if(!css) css = "Nenhum codigo CSS retornado.";

        try{
            applyGeneratePreview(html, css);
        }catch(renderErr){
            console.error('Erro ao aplicar preview:', renderErr);
        }

    }catch (error){
        console.error(error);
        alert('Erro ao gerar background. Veja o console para detalhes.');
    }finally{
        setLoading(false);
    }
});

});