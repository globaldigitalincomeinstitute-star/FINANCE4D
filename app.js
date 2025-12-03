// Config
const API_URL = "https://script.google.com/macros/s/AKfycbwDF-3LdAVZaHKDLMuJP3kbX3NLPBr8VpRAkO9CzL830Y_FKVMCjAhM-F9JyWZVAvvEaw/exec";
const txListEl = document.getElementById('txList');
const saldoEl = document.getElementById('saldoValor');
const entradasEl = document.getElementById('entradas');
const saidasEl = document.getElementById('saidas');

const modal = document.getElementById('modal');
const addBtn = document.getElementById('addBtn');
const cancelBtn = document.getElementById('cancelBtn');
const txForm = document.getElementById('txForm');
const refreshBtn = document.getElementById('refreshBtn');

addBtn.addEventListener('click', ()=> modal.classList.remove('hidden'));
cancelBtn.addEventListener('click', ()=> modal.classList.add('hidden'));
refreshBtn.addEventListener('click', ()=> loadData());

txForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const fd = new FormData(txForm);
  const payload = {
    action: 'add',
    date: fd.get('date'),
    tipo: fd.get('tipo'),
    categoria: fd.get('categoria'),
    valor: Number(fd.get('valor'))
  };
  await postData(payload);
  txForm.reset();
  modal.classList.add('hidden');
  await loadData();
});

async function getData(){
  try{
    const resp = await fetch(API_URL + '?action=list', { cache: "no-store" });
    if(!resp.ok) throw new Error('Network response not ok');
    const data = await resp.json();
    return data;
  }catch(err){
    console.error(err);
    return null;
  }
}

async function postData(body){
  try{
    const resp = await fetch(API_URL, {
      method: 'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body)
    });
    return await resp.json();
  }catch(err){
    console.error('post err', err);
    return null;
  }
}

function formatCurrency(n){
  return n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
}

async function loadData(){
  txListEl.innerHTML = '<li class="tx-item">Carregando...</li>';
  const data = await getData();
  if(!data || !Array.isArray(data)){ txListEl.innerHTML = '<li class="tx-item">Erro ao carregar</li>'; return; }

  // espera: data é uma matriz de linhas (como o retorno padrão do Apps Script)
  // Ajuste aqui conforme o formato da sua API
  // supondo que o header está na primeira linha:
  const header = data[0];
  const rows = data.slice(1);
  let entradas=0, saidas=0;

  txListEl.innerHTML = '';
  rows.reverse().slice(0,50).forEach(r=>{
    // exemplo: id, data, tipo, categoria, descricao, valor, metodo ...
    const row = {};
    header.forEach((h,i)=> row[h]= r[i]);
    const v = Number(row['Valor'] || row['valor'] || row['Valor(R$)'] || 0);
    if((row['Tipo']||row['tipo']||'').toLowerCase().includes('receita')) entradas += v;
    else saidas += v;

    const li = document.createElement('li'); li.className='tx-item';
    li.innerHTML = `<div class="tx-left">
      <div class="tx-cat">${(row['Categoria']||row['categoria']||'—').slice(0,2).toUpperCase()}</div>
      <div class="tx-desc">
        <div class="title">${row['Descrição']||row['descricao']||row['Categoria']||'Sem descrição'}</div>
        <div class="meta">${row['Data']||row['date']||''} • ${row['Tipo']||row['tipo']||''}</div>
      </div>
    </div>
    <div class="value">${formatCurrency(v)}</div>`;
    txListEl.appendChild(li);
  });

  saldoEl.textContent = formatCurrency(entradas - saidas);
  entradasEl.textContent = formatCurrency(entradas);
  saidasEl.textContent = formatCurrency(saidas);
}

window.addEventListener('load', ()=> loadData());
