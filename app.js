// Simple savings app: add, edit, delete, persist to localStorage
const form = document.getElementById('entryForm');
const descInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const listEl = document.getElementById('list');
const totalEl = document.getElementById('total');
const saveBtn = document.getElementById('saveBtn');
const cancelEditBtn = document.getElementById('cancelEdit');

let entries = []; // {id, description, amount, dateISO}
let editId = null;

// Helpers
const formatCurrency = (n) => {
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}

const getDayName = (isoDate) => {
  const d = new Date(isoDate);
  return d.toLocaleDateString('id-ID', { weekday: 'long' });
}

const formatDateParts = (isoDate) => {
  const d = new Date(isoDate);
  return {
    dayName: d.toLocaleDateString('id-ID', { weekday: 'long' }),
    day: d.getDate(),
    month: d.toLocaleDateString('id-ID', { month: 'long' }),
    year: d.getFullYear()
  }
}

// Storage
const STORAGE_KEY = 'tabungan_app_v1';
function load() {
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    entries = raw ? JSON.parse(raw) : [];
  }catch(e){ entries = [] }
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// Render
function render() {
  listEl.innerHTML = '';
  let total = 0;
  entries.forEach(e => {
    total += Number(e.amount);
    const li = document.createElement('li');

    const left = document.createElement('div'); left.className = 'entry-left';
    const desc = document.createElement('div'); desc.className = 'entry-desc'; desc.textContent = e.description;
    const dateParts = formatDateParts(e.date);
    const date = document.createElement('div'); date.className='entry-date';
    date.textContent = `${dateParts.dayName}, ${dateParts.day} ${dateParts.month} ${dateParts.year}`; // hari tgl bulan tahun

    left.appendChild(desc); left.appendChild(date);

    const right = document.createElement('div'); right.className = 'entry-right';
    const amount = document.createElement('div'); amount.className='entry-amount'; amount.textContent = formatCurrency(e.amount);

    const actions = document.createElement('div'); actions.className = 'small-actions';
    const btnEdit = document.createElement('button'); btnEdit.textContent = 'Edit'; btnEdit.className='btn-edit';
    const btnDel = document.createElement('button'); btnDel.textContent = 'Hapus'; btnDel.className='btn-del';

    btnEdit.addEventListener('click', ()=> startEdit(e.id));
    btnDel.addEventListener('click', ()=> deleteEntry(e.id));

    actions.appendChild(btnEdit); actions.appendChild(btnDel);
    right.appendChild(amount); right.appendChild(actions);

    li.appendChild(left); li.appendChild(right);
    listEl.appendChild(li);
  });

  totalEl.textContent = formatCurrency(total);
}

// Add / Edit / Delete
function addEntry(data){
  entries.unshift(data); // newest first
  save();
  render();
}

function startEdit(id){
  const e = entries.find(x=>x.id===id);
  if(!e) return;
  editId = id;
  descInput.value = e.description;
  amountInput.value = e.amount;
  dateInput.value = e.date;
  saveBtn.textContent = 'Simpan Perubahan';
  cancelEditBtn.classList.remove('hidden');
}

function applyEdit(){
  const idx = entries.findIndex(x=>x.id===editId);
  if(idx<0) return;
  entries[idx].description = descInput.value.trim();
  entries[idx].amount = Number(amountInput.value);
  entries[idx].date = dateInput.value;
  editId = null;
  saveBtn.textContent = 'Tambah & Simpan';
  cancelEditBtn.classList.add('hidden');
  save(); render();
}

function deleteEntry(id){
  if(!confirm('Hapus entry ini?')) return;
  entries = entries.filter(x=>x.id!==id);
  save(); render();
}

// Form submit
form.addEventListener('submit', (ev)=>{
  ev.preventDefault();
  const description = descInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value; // ISO yyyy-mm-dd
  if(!description || !date || !amount) return alert('Isi semua field dengan benar');

  if(editId){
    applyEdit();
    form.reset();
    return;
  }

  const entry = {
    id: Date.now().toString(),
    description,
    amount,
    date
  }
  addEntry(entry);
  form.reset();
});

cancelEditBtn.addEventListener('click', ()=>{
  editId = null; form.reset(); saveBtn.textContent='Tambah & Simpan'; cancelEditBtn.classList.add('hidden');
});

// Init
(function init(){
  load();
  render();
})();