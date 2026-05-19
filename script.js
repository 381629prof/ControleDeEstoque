const SUPABASE_URL = 'https://pdnnthjuibjusqolwjze.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBkbm50aGp1aWJqdXNxb2x3anplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MTU4NzIsImV4cCI6MjA5NDE5MTg3Mn0.R7UKd9L3yJ9sUE4bSqGpdA0rZysekxj_CMA2O9kLMx4';

let idEdicao = null;

const form = document.querySelector('#meuForm');
const statusMsg = document.querySelector('#statusMsg');
const btnSalvar = document.querySelector('#btnSalvar');

// 1. CARREGAR REGISTROS
async function carregarRegistros() {
    const listaProdutos = document.querySelector('#listaProdutos');
    if (!listaProdutos) return;

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/produtos?select=*&order=id.desc`, {
            method: 'GET',
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`
            }
        });

        const dados = await response.json();

        if (!response.ok) {
            console.error("Erro do Supabase:", dados.message);
            return;
        }

        listaProdutos.innerHTML = '';

        dados.forEach(item => {
            const div = document.createElement('div');
            div.className = 'produtos-card';

            const vTotal = item.valor_total || 0;
            const qtdEstoque = item.quantidade || 0;
            const corStatus = qtdEstoque <= 5 ? '#dc3545' : '#28a745';

            // HTML reestruturado com classes dedicadas para o CSS Flexbox funcionar perfeitamente
            div.innerHTML = `
                <div class="produto-conteudo">
                    <div class="produto-titulo">
                        ${item.nome} <span class="produto-categoria">(${item.categoria || 'Geral'})</span>
                    </div>
                    <div class="produto-detalhes">
                        <span>Total: R$ ${vTotal.toFixed(2)}</span>
                        <span class="qtd-status" style="color: ${corStatus};">Qtd: ${qtdEstoque}</span>
                    </div>
                </div>
                <div class="acoes">
                    <button class="btn-editar" onclick="window.prepararEdicao(${item.id}, '${item.nome}', ${qtdEstoque}, ${item.preco_unitario || 0}, ${vTotal}, '${item.categoria || ''}')">Editar</button>
                    <button class="btn-excluir" onclick="window.excluirRegistro(${item.id})">Excluir</button>
                </div>
            `;
            listaProdutos.appendChild(div);
        });
    } catch (error) {
        console.error("Erro de conexão ou script:", error);
    }
}

/**
 * 2. SALVAR OU ATUALIZAR
 */
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome = document.querySelector('#nome').value;
    const qtd = parseFloat(document.querySelector('#qtd').value) || 0;
    const valorUnitario = parseFloat(document.querySelector('#valorUnitario').value) || 0;
    const categoria = document.querySelector('#categoria').value;
    const valorTotalCalculado = parseFloat(document.querySelector('#valorTotal').value || 0);

    const metodo = idEdicao ? 'PATCH' : 'POST';
    const url = idEdicao
        ? `${SUPABASE_URL}/rest/v1/produtos?id=eq.${idEdicao}`
        : `${SUPABASE_URL}/rest/v1/produtos`;

    statusMsg.textContent = "Salvando Produto...";

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify({
                nome: nome,
                valor_total: valorTotalCalculado,
                quantidade: qtd,
                preco_unitario: valorUnitario,
                categoria: categoria
            })
        });

        if (response.ok) {
            statusMsg.textContent = "Sucesso!";
            apagarCampos();
            carregarRegistros();
        } else {
            const erro = await response.json();
            statusMsg.textContent = "Erro: " + erro.message;
        }
    } catch (error) {
        statusMsg.textContent = "Erro de conexão.";
    }
});

/**
 * 3. PREPARAR EDIÇÃO
 */
window.prepararEdicao = function (id, nome, quantidade, preco_unitario, valor_total, categoria) {
    idEdicao = id;
    document.querySelector('#nome').value = nome;
    document.querySelector('#qtd').value = quantidade;
    document.querySelector('#valorUnitario').value = preco_unitario;
    document.querySelector('#valorTotal').value = valor_total;
    document.querySelector('#categoria').value = categoria;

    btnSalvar.textContent = "Atualizar Produto";
    btnSalvar.style.backgroundColor = "#ffc107";
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

/**
 * 4. EXCLUIR E LIMPAR
 */
window.excluirRegistro = async function (id) {
    if (!confirm("Deseja excluir este registro?")) return;
    try {
        await fetch(`${SUPABASE_URL}/rest/v1/produtos?id=eq.${id}`, {
            method: 'DELETE',
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        carregarRegistros();
    } catch (e) { alert("Erro ao excluir"); }
};

window.apagarCampos = function () {
    form.reset();
    idEdicao = null;
    btnSalvar.textContent = "Cadastrar Produto";
    btnSalvar.style.backgroundColor = "";
    statusMsg.textContent = "";
};

// Ouvintes de eventos para cálculo em tempo real
document.querySelector('#qtd').addEventListener('input', calcularTotalInstantaneo);
document.querySelector('#valorUnitario').addEventListener('input', calcularTotalInstantaneo);

function calcularTotalInstantaneo() {
    const q = parseFloat(document.querySelector('#qtd').value) || 0;
    const v = parseFloat(document.querySelector('#valorUnitario').value) || 0;
    document.querySelector('#valorTotal').value = (q * v).toFixed(2);
}

// Inicializa a listagem ao carregar a página
carregarRegistros();