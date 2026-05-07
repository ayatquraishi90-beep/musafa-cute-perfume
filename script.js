<script>
// DATA
const perfumes = [
  { id:1, name:'Pink Dream', sub:'Floral · 50ml', price:29.99, old:39.99, color:'#fce4ea', textColor:'#c4526a', cat:'floral' },
  { id:2, name:'Soft Bloom', sub:'Sweet · 30ml', price:34.99, old:null, color:'#f5e4f0', textColor:'#9b5a80', cat:'sweet' },
  { id:3, name:'Love Mist', sub:'Fresh · 75ml', price:27.99, old:35.00, color:'#e4eef9', textColor:'#4a7ab5', cat:'fresh' },
  { id:4, name:'Vanilla Kiss', sub:'Sweet · 50ml', price:32.99, old:null, color:'#fef4e4', textColor:'#b8832a', cat:'sweet' },
  { id:5, name:'Rose Whisper', sub:'Floral · 30ml', price:31.99, old:40.00, color:'#ffe0e8', textColor:'#c4526a', cat:'floral' },
  { id:6, name:'Golden Aura', sub:'Luxury · 100ml', price:35.99, old:null, color:'#fdf0d8', textColor:'#a07020', cat:'luxury' },
  { id:7, name:'Midnight Rose', sub:'Warm & Spicy · 50ml', price:38.99, old:48.00, color:'#e8d8f0', textColor:'#6a3a8a', cat:'warm' },
  { id:8, name:'Cherry Bloom', sub:'Sweet · 75ml', price:26.99, old:null, color:'#ffe4e4', textColor:'#c43a3a', cat:'sweet' },
];

let cart = JSON.parse(localStorage.getItem('musafa-cart') || '[]');
let liked = new Set();
let currentCat = 'all';
let currentMax = 100;
let currentSearch = '';
let currentSort = 'default';

function saveCart() {
  localStorage.setItem('musafa-cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const total = cart.reduce((s,i)=>s+i.qty,0);
  document.getElementById('cart-count').textContent = total;
}

function productCard(p, showFull=true) {
  const inLiked = liked.has(p.id);
  return `<div class="product-card" onclick="void(0)">
    <div class="product-img">
      <div class="product-bottle" style="background:${p.color}">
        <span style="color:${p.textColor}">${p.name}</span>
      </div>
      <button class="wishlist-btn ${inLiked?'liked':''}" onclick="toggleLike(${p.id},this)" aria-label="Wishlist">
        ${inLiked?'❤️':'🤍'}
      </button>
    </div>
    <div class="product-info">
      <div class="product-name">${p.name}</div>
      <div class="product-sub">${p.sub}</div>
      <div class="product-price">$${p.price.toFixed(2)}${p.old?`<s>$${p.old.toFixed(2)}</s>`:''}</div>
      <button class="add-cart" onclick="addToCart(${p.id})">Add to Cart</button>
    </div>
  </div>`;
}

function renderHomeProducts() {
  const el = document.getElementById('home-products');
  if (el) el.innerHTML = perfumes.slice(0,4).map(p=>productCard(p)).join('');
}

function renderShopProducts() {
  const el = document.getElementById('shop-products');
  if (!el) return;
  let filtered = perfumes.filter(p=>{
    const catOk = currentCat==='all' || p.cat===currentCat;
    const priceOk = p.price <= currentMax;
    const searchOk = !currentSearch || p.name.toLowerCase().includes(currentSearch.toLowerCase()) || p.sub.toLowerCase().includes(currentSearch.toLowerCase());
    return catOk && priceOk && searchOk;
  });
  if (currentSort==='low') filtered.sort((a,b)=>a.price-b.price);
  else if (currentSort==='high') filtered.sort((a,b)=>b.price-a.price);
  else if (currentSort==='name') filtered.sort((a,b)=>a.name.localeCompare(b.name));
  el.innerHTML = filtered.length ? filtered.map(p=>productCard(p)).join('') : '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-light)">No perfumes found 🌸</div>';
}

function addToCart(id) {
  const p = perfumes.find(x=>x.id===id);
  const existing = cart.find(x=>x.id===id);
  if (existing) existing.qty++;
  else cart.push({...p, qty:1});
  saveCart();
  showToast('Added to cart 🛒');
}

function toggleLike(id, btn) {
  if (liked.has(id)) { liked.delete(id); btn.textContent='🤍'; btn.classList.remove('liked'); }
  else { liked.add(id); btn.textContent='❤️'; btn.classList.add('liked'); }
}

function filterCat(cat, el) {
  currentCat = cat;
  document.querySelectorAll('.category-list a').forEach(a=>a.classList.remove('active'));
  el.classList.add('active');
  renderShopProducts();
}

function updatePrice(v) {
  currentMax = parseInt(v);
  document.getElementById('price-val').textContent = '$'+v;
}
function applyFilter() { renderShopProducts(); showToast('Filter applied ✨'); }
function searchProducts(v) { currentSearch = v; renderShopProducts(); }
function sortProducts(v) { currentSort = v; renderShopProducts(); }

function renderCart() {
  const container = document.getElementById('cart-container');
  if (!container) return;
  if (!cart.length) {
    container.innerHTML = '<div class="empty-cart"><div style="font-size:3rem">🛒</div><h3>Your cart is empty</h3><p style="font-size:0.85rem;margin-top:0.5rem">Add some beautiful perfumes!</p></div>';
    document.getElementById('subtotal').textContent = '$0.00';
    document.getElementById('total-price').textContent = '$5.00';
    document.getElementById('discount').textContent = '–$0.00';
    return;
  }
  const rows = cart.map(item=>`
    <tr>
      <td><div style="display:flex;align-items:center;gap:12px">
        <div class="cart-item-img" style="background:${item.color}">${item.name.slice(0,2)}</div>
        <div><div class="cart-item-name">${item.name}</div><div class="cart-item-sub">${item.sub}</div></div>
      </div></td>
      <td style="color:var(--pink);font-weight:700">$${item.price.toFixed(2)}</td>
      <td><div class="qty-control">
        <button class="qty-btn" onclick="changeQty(${item.id},-1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id},1)">+</button>
      </div></td>
      <td style="font-weight:700">$${(item.price*item.qty).toFixed(2)}</td>
      <td><button class="remove-btn" onclick="removeItem(${item.id})">🗑</button></td>
    </tr>`).join('');
  container.innerHTML = `<table><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
  const sub = cart.reduce((s,i)=>s+i.price*i.qty,0);
  document.getElementById('subtotal').textContent = '$'+sub.toFixed(2);
  document.getElementById('discount').textContent = '–$0.00';
  document.getElementById('total-price').textContent = '$'+(sub+5).toFixed(2);
}

function changeQty(id, delta) {
  const item = cart.find(x=>x.id===id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x=>x.id!==id);
  saveCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter(x=>x.id!==id);
  saveCart();
  renderCart();
  showToast('Item removed');
}

function checkout() {
  if (!cart.length) { showToast('Your cart is empty 🌸'); return; }
  showToast('Order placed! Thank you 💕');
  cart = [];
  saveCart();
  setTimeout(()=>renderCart(), 500);
}

function subscribeNewsletter(e) {
  e.preventDefault();
  showToast('Subscribed! Thank you 🌸');
  e.target.reset();
}

function sendMessage(e) {
  e.preventDefault();
  showToast('Message sent! We\'ll reply soon 💌');
  e.target.reset();
}

// NAVIGATION
function navigate(page) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+page).classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a=>a.classList.remove('active'));
  const navEl = document.getElementById('nav-'+page);
  if (navEl) navEl.classList.add('active');
  window.scrollTo({ top:0, behavior:'smooth' });
  if (page==='home') renderHomeProducts();
  if (page==='shop') renderShopProducts();
  if (page==='cart') renderCart();
  return false;
}

function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2500);
}

// Navbar scroll effect
window.addEventListener('scroll', ()=>{
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
});

// INIT
updateCartBadge();
renderHomeProducts();
</script>
