// --- ESTADO GLOBAL ---
let itensSelecionados = [];
let imagensBase64 = [];
let assinaturaBase64 = null;
let clientesBase64 = null;
let qrBase64 = null;

// --- INICIALIZAÇÃO ---
document.addEventListener('DOMContentLoaded', () => {
    // Definir data de hoje
    const campoData = document.getElementById('propData');
    if(campoData) campoData.valueAsDate = new Date();
    
    // Inicializar Catálogo e Carrinho
    renderizarCatalogo(servicosDB);
    renderizarCarrinho();
    
    calcPagamento();
});

// --- SISTEMA DE ABAS ---
function mudarAba(abaId) {
    // Esconder todas as views
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    
    // Resetar estilos das abas
    const abas = ['dados', 'escopo', 'fotos', 'regras'];
    abas.forEach(id => {
        const btn = document.getElementById(`tab-${id}`);
        if(btn) {
            btn.classList.remove('border-green-700', 'text-green-800', 'bg-white');
            btn.classList.add('border-transparent', 'text-slate-500');
        }
    });

    // Ativar aba selecionada
    const view = document.getElementById(`view-${abaId}`);
    if(view) view.classList.remove('hidden');
    
    const btnAtivo = document.getElementById(`tab-${abaId}`);
    if(btnAtivo) {
        btnAtivo.classList.remove('border-transparent', 'text-slate-500');
        btnAtivo.classList.add('border-green-700', 'text-green-800', 'bg-white');
    }
}

// --- LÓGICA DO CATÁLOGO VISUAL (MENU) ---
const searchInput = document.getElementById('serviceSearch');

// Filtro de Busca
if(searchInput) {
    searchInput.addEventListener('input', (e) => {
        const termo = e.target.value.toLowerCase();
        const filtrados = servicosDB.filter(s => s.nome.toLowerCase().includes(termo));
        renderizarCatalogo(filtrados);
    });
}

function renderizarCatalogo(lista) {
    const container = document.getElementById('catalogoLista');
    if(!container) return;
    
    container.innerHTML = '';

    if (lista.length === 0) {
        container.innerHTML = `<div class="col-span-2 text-center text-slate-400 py-4 text-sm">Nenhum serviço encontrado com este nome.</div>`;
        return;
    }

    lista.forEach(item => {
        const div = document.createElement('div');
        // Estilo Card
        div.className = "bg-white border border-slate-200 p-3 rounded-lg shadow-sm hover:border-green-500 hover:shadow-md cursor-pointer transition group flex flex-col justify-between h-full";
        div.onclick = () => adicionarAoEscopo(item); // Ação de clique

        div.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-1">
                    <h5 class="font-bold text-xs text-slate-700 group-hover:text-green-700 line-clamp-2 leading-tight">${item.nome}</h5>
                    <i class="ph ph-plus-circle text-green-500 text-lg opacity-0 group-hover:opacity-100 transition"></i>
                </div>
            </div>
            <div class="mt-2 pt-2 border-t border-slate-100 flex justify-between items-center">
                <span class="text-[10px] font-mono bg-slate-100 px-1 rounded text-slate-500 uppercase">${item.unidade}</span>
                <span class="text-xs font-bold text-slate-700">${formatarMoeda(item.preco)}</span>
            </div>
        `;
        container.appendChild(div);
    });
}


// --- LÓGICA DO "CARRINHO" (ITENS SELECIONADOS) ---

function adicionarAoEscopo(servico) {
    itensSelecionados.push({
        uid: Date.now() + Math.random(), // ID único para controle
        descricao: servico.nome,
        unidade: servico.unidade,
        qtd: 1,
        valorUnit: servico.preco
    });
    
    renderizarCarrinho();
}

function adicionarItemManual() {
    adicionarAoEscopo({ nome: "Novo Serviço Personalizado", unidade: "un", preco: 0 });
}

function renderizarCarrinho() {
    const container = document.getElementById('listaSelecionados');
    const emptyState = document.getElementById('emptyState');
    const containerResumo = document.getElementById('resumoTotal');
    const containerQtd = document.getElementById('resumoQtdItens');

    if(!container) return;

    container.innerHTML = '';
    let totalGlobal = 0;

    // Controle do Estado Vazio
    if (itensSelecionados.length === 0) {
        if(emptyState) emptyState.classList.remove('hidden');
        if(containerResumo) containerResumo.innerText = formatarMoeda(0);
        if(containerQtd) containerQtd.innerText = "0";
        return;
    }
    
    if(emptyState) emptyState.classList.add('hidden');

    // Renderizar cada item
    itensSelecionados.forEach((item, index) => {
        const totalLinha = item.qtd * item.valorUnit;
        totalGlobal += totalLinha;

        const div = document.createElement('div');
        div.className = "bg-white p-3 rounded border border-slate-200 shadow-sm animate-fade-in text-sm relative group";
        
        div.innerHTML = `
            <div class="flex justify-between items-start mb-2 gap-2">
                <span class="text-xs font-mono text-slate-400 font-bold mt-1">1.${index+1}</span>
                <textarea rows="2"
                    class="flex-1 bg-transparent border-b border-transparent focus:border-green-500 outline-none text-slate-700 font-medium text-xs resize-none leading-tight"
                    onchange="atualizarItem(${item.uid}, 'descricao', this.value)">${item.descricao}</textarea>
                <button onclick="removerItem(${item.uid})" class="text-slate-300 hover:text-red-500 transition"><i class="ph ph-trash"></i></button>
            </div>
            
            <div class="flex items-center gap-2">
                <input type="text" value="${item.unidade}" 
                    class="w-10 text-center text-[10px] uppercase bg-slate-50 border rounded p-1 outline-none focus:border-green-500 text-slate-500"
                    onchange="atualizarItem(${item.uid}, 'unidade', this.value)">

                <div class="flex items-center border rounded bg-slate-50 flex-shrink-0">
                    <span class="px-1 text-[10px] text-slate-500 border-r">Qtd</span>
                    <input type="number" value="${item.qtd}" step="0.1" min="0"
                        class="w-12 p-1 bg-transparent text-center outline-none font-bold text-slate-700 text-xs"
                        onchange="atualizarItem(${item.uid}, 'qtd', this.value)">
                </div>

                <div class="flex-1 flex items-center border rounded bg-slate-50">
                    <span class="px-2 text-[10px] text-slate-500 border-r">R$</span>
                    <input type="number" value="${item.valorUnit}" step="0.01" min="0"
                        class="w-full p-1 bg-transparent text-right outline-none text-slate-600 text-xs"
                        onchange="atualizarItem(${item.uid}, 'valorUnit', this.value)">
                </div>
            </div>
            <div class="text-right mt-1 text-xs font-bold text-green-700">
                Total: ${formatarMoeda(totalLinha)}
            </div>
        `;
        container.appendChild(div);
    });

    // Atualiza totais globais
    if(containerResumo) containerResumo.innerText = formatarMoeda(totalGlobal);
    if(containerQtd) containerQtd.innerText = itensSelecionados.length;
}

// --- FUNÇÕES UTILITÁRIAS ---

function actualizarItem(uid, campo, valor) {
    // Nota: Nome da função corrigido para 'atualizarItem' dentro do HTML gerado
    atualizarItem(uid, campo, valor);
}

function atualizarItem(uid, campo, valor) {
    const index = itensSelecionados.findIndex(i => i.uid === uid);
    if (index !== -1) {
        if (campo === 'qtd' || campo === 'valorUnit') {
            itensSelecionados[index][campo] = parseFloat(valor) || 0;
        } else {
            itensSelecionados[index][campo] = valor;
        }
        renderizarCarrinho(); // Re-renderiza para atualizar totais
    }
}

function removerItem(uid) {
    itensSelecionados = itensSelecionados.filter(i => i.uid !== uid);
    renderizarCarrinho();
}

function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// --- FOTOS ---
function processarFotos() {
    const input = document.getElementById('inputFotos');
    const preview = document.getElementById('previewFotos');
    
    if(!input || !preview) return;

    const files = input.files;
    imagensBase64 = [];
    preview.innerHTML = '';

    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            imagensBase64.push(e.target.result);
            preview.innerHTML += `
                <div class="aspect-square bg-gray-100 rounded overflow-hidden border shadow-sm relative group">
                    <img src="${e.target.result}" class="w-full h-full object-cover">
                    <div class="absolute inset-0 bg-black/20 hidden group-hover:flex items-center justify-center text-white text-xs">Foto Carregada</div>
                </div>
            `;
        };
        reader.readAsDataURL(file);
    });
}

// --- PAGAMENTOS E STATUS ---
function calcPagamento() {
    const entradaInput = document.getElementById('pagEntrada');
    const entregaInput = document.getElementById('pagEntrega');
    
    if(entradaInput && entregaInput) {
        const entrada = parseInt(entradaInput.value) || 0;
        entregaInput.value = 100 - entrada;
    }
}

function atualizarStatus() {
    const statusSelect = document.getElementById('propStatus');
    const badge = document.getElementById('statusBadge');
    
    if(statusSelect && badge) {
        const status = statusSelect.value;
        badge.innerText = "Status: " + status;
        
        if(status === 'Aprovado') badge.className = "text-xs font-medium bg-green-100 text-green-800 px-2 py-1 rounded border border-green-200";
        else if(status === 'Enviado') badge.className = "text-xs font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded border border-blue-200";
        else badge.className = "text-xs font-medium bg-yellow-100 text-yellow-800 px-2 py-1 rounded border border-yellow-200";
    }

function carregarImagemUnica(input, targetVar) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            if(targetVar === 'assinaturaBase64') assinaturaBase64 = e.target.result;
            if(targetVar === 'clientesBase64') clientesBase64 = e.target.result;
            if(targetVar === 'qrBase64') qrBase64 = e.target.result;
        }
        reader.readAsDataURL(input.files[0]);
    };
}

}