// Data Makanan
const MENU = [
  {
    name:"Nasi Goreng", price:15000, desc:"Nasi goreng ayam + telur istimewa",
    img:"nasi goreng.jpg"
  },
  {
    name:"Mie Ayam Pangsit", price:12000, desc:"Mie ayam + pangsit kampus gurih",
    img:"miyam pangsit.jpg"
  },
  {
    name:"Sate Ayam", price:18000, desc:"10 tusuk sate ayam madura + lontong",
    img:"satyam.jpg"
  },
  {
    name:"Ayam Geprek", price:17000, desc:"Ayam geprek sambal level bebas",
    img:"ayam geprek.png"
  },
  {
    name:"Bakso Urat", price:14000, desc:"Bakso urat isi 5, kuah kaldu gurih",
    img:"baco urat.jpeg"
  },
  {
    name:"Es Teh Manis", price:6000, desc:"Teh manis, seger, extra es batu",
    img:"es teh.jpeg"
  }
];

// State
let state = {
  search: "",
  cart: [],
  progress: 0, // 0: belum ada, 1: dipesan, 2: dimasak, 3: selesai/siap
  order: null,
  paid: false
};

// SPA Navigasi
function navigate(page) {
  document.querySelectorAll('.page').forEach(s=>s.classList.remove('active'));
  document.getElementById(page).classList.add('active');
  
  if(page=="dashboard") {
    renderMenu();
  }
  if(page=="pay") renderPay();
  if(page=="progress") renderProgress();
}

// MENU - Dashboard
function renderMenu() {
  const menuList = document.getElementById('menu-list');
  let searchVal = state.search.trim().toLowerCase();
  let filtered = !searchVal
    ? MENU
    : MENU.filter(m => m.name.toLowerCase().includes(searchVal));
  if(filtered.length===0) {
    menuList.innerHTML = '<p style="color:#e75480;text-align:center;font-size:1.19em;padding:2em">Makanan tidak ditemukan 🥲</p>';
    return;
  }
  menuList.innerHTML = filtered.map((m,i)=>`
    <div class="menu-card">
      <img src="${m.img}" alt="${m.name}"/>
      <h3>${m.name}</h3>
      <p class="desc">${m.desc}</p>
      <div class="price">Rp${m.price.toLocaleString()}</div>
      <button onclick="addToCart('${m.name}')">Pesan</button>
    </div>
  `).join('');
}

function searchMenu() {
  state.search = document.getElementById('searchBar').value;
  renderMenu();
}

function addToCart(name) {
  if(state.cart.find(m=>m.name===name)){
    alert("Makanan sudah ada di daftar pesanan.");
    return;
  }
  let item = MENU.find(m=>m.name===name);
  state.cart.push(item);
  alert(item.name+" ditambahkan ke pesanan.\nLanjut ke pembayaran.");
  state.order = {
    items: [...state.cart],
    status: 1,
    waktu: new Date().toLocaleTimeString()
  };
  navigate('pay');
}

// PEMBAYARAN
function renderPay() {
  const pc = document.getElementById('pay-content');
  if(!state.cart.length) {
    pc.innerHTML = `
      <div class="pay-section">
        <p style="text-align:center;">Belum ada makanan di keranjang.<br><br>Yuk, pilih menu dulu!</p>
      </div>
    `;
    return;
  }
  let tot = state.cart.reduce((a,b)=>a+b.price,0);
  pc.innerHTML = `
    <div class="pay-section">
      <label>Item Pesanan :</label>
      <ul style="padding-left:1.4em;font-size:.99em;margin-bottom:1em;">
        ${state.cart.map(m=>`<li>${m.name} <span style='color:#e75480'>Rp${m.price.toLocaleString()}</span></li>`).join('')}
      </ul>
      <label>Total Bayar :</label>
      <input type="text" readonly value="Rp${tot.toLocaleString()}" />
      <label>Metode Pembayaran (M-Banking):</label>
      <select id="bankopt">
        <option value="bca">BCA</option>
        <option value="bri">BRI</option>
        <option value="bni">BNI</option>
        <option value="mandiri">Mandiri</option>
        <option value="sea-bank">SeaBank</option>
      </select>
      <label>No. Rekening Kamu:</label>
      <input type="text" id="norek" placeholder="Masukkan nomor rekening..."/>
      <button onclick="submitBayar()">Bayar dan Pesan</button>
      <div id="pay-message"></div>
    </div>
  `;
}

// Submit Bayar
function submitBayar() {
  let rek = document.getElementById('norek').value.trim();
  if(!rek || rek.length<8) {
    document.getElementById('pay-message').innerHTML = "Nomor rekening belum valid.";
    return;
  }
  document.getElementById('pay-message').innerHTML = "...memproses pembayaran...";
  setTimeout(()=>{
    document.getElementById('pay-message').innerHTML = "✅ Pembayaran berhasil.<br>Makanan sedang dimasak!";
    state.paid = true;
    state.progress = 2; // dimasak
    state.order.status = 2;
    setTimeout(()=>navigate("progress"),1100);
  },1300);
}

// PROGRESS PESANAN
function renderProgress() {
  let pr = document.getElementById("progress-content");
  if(!state.order || !state.paid){
    pr.innerHTML = `<p style="text-align:center;padding:1.7em 0;color:#c36bb2">Belum ada pesanan diproses.<br>Pesan dan bayar makananmu dulu ya!</p>`;
    return;
  }
  // Progress step: 1=dipesan, 2=dimask, 3=siap
  let step = state.progress;
  // Step titles/icons
  const steps = [
    {label:"Dipesan", icon:"📋"},
    {label:"Sedang dimasak", icon:"🍳"},
    {label:"Siap diantar/diambil", icon:"🍱"}
  ];
  // Step HTML
  pr.innerHTML = `
    <div><b>Pesanan:</b> <br> ${state.order.items.map(m=>m.name).join(', ')}<br>
    <span style='font-size:.95em;color:#ad3771'>Waktu Pesan: ${state.order.waktu}</span></div>
    <div class="status-track">
      ${steps.map((s,idx)=>`<div class="status-step ${step>idx ? (step-1==idx?'current':'done') : ''}">
          <span class="status-circle">${s.icon}</span>
          <span class="status-label">${s.label}</span>
        </div>`).join('')}
    </div>
    <div style="text-align:center;margin-top:2.4em;">
      ${step<3 ? `<button onclick="nextProgress()" style="background:var(--dpink);color:white;border:none;border-radius:10px;padding:.6em 1.7em; font-size:1.1em;box-shadow:0 2px 7px #e7548044; margin-bottom:.3em;">
        Lanjutkan Progress
      </button>` : `<span style="color:var(--dpink);font-size:1.17em;">Selamat, makananmu sudah siap!</span>`}
    </div>
  `;
}

function nextProgress() {
  if(state.progress < 3){
    state.progress++;
    state.order.status = state.progress;
    renderProgress();
  }
}

window.onload = ()=>{
  navigate("home");
  // (opsional) Fallback SPA hash url
  window.onhashchange = ()=>{ 
    let h = window.location.hash.replace('#','');
    if(["home","dashboard","pay","progress"].includes(h)) navigate(h);
  }
};