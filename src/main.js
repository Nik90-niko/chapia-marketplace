import { createClient } from '@supabase/supabase-js';
import './styles.css';

const config = {
  url: import.meta.env.VITE_SUPABASE_URL,
  key: import.meta.env.VITE_SUPABASE_ANON_KEY,
};
const supabase = config.url && config.key ? createClient(config.url, config.key) : null;
const categories = [
  'All', 'Electronics', 'Phones', 'Fashion', 'Shoes', 'Beauty', 'Furniture',
  'Home Appliances', 'Groceries', 'Computers', 'Vehicles', 'Agriculture',
  'Sports', 'Books', 'Other Products',
];
const sampleProducts = [
  { id: 'sample-1', name: 'Minimal leather crossbody', category: 'Fashion', price: 2850, image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85', description: 'A beautifully made everyday bag with a clean, timeless silhouette.', seller: 'Kioo Studio', badge: 'Popular' },
  { id: 'sample-2', name: 'Wireless headphones', category: 'Electronics', price: 4200, image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85', description: 'Rich, balanced sound and all-day comfort for wherever the day takes you.', seller: 'Sound House', badge: 'Trending' },
  { id: 'sample-3', name: 'Everyday running shoes', category: 'Shoes', price: 3600, image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85', description: 'Lightweight cushioning made for early mornings and long weekends.', seller: 'Stride Kenya', badge: 'New' },
  { id: 'sample-4', name: 'Ceramic pour-over set', category: 'Home Appliances', price: 1950, image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85', description: 'Slow mornings, better coffee. Hand-finished ceramic brewer and cup.', seller: 'Mtaa Living', badge: '' },
  { id: 'sample-5', name: 'Daily skincare essentials', category: 'Beauty', price: 2400, image_url: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85', description: 'A gentle, nourishing routine made with carefully selected ingredients.', seller: 'Nia Beauty', badge: 'Loved' },
  { id: 'sample-6', name: 'Oak bedside table', category: 'Furniture', price: 7800, image_url: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=700&q=85', description: 'Warm natural wood and thoughtful storage for a calmer bedroom.', seller: 'Mtaa Living', badge: '' },
  { id: 'sample-7', name: 'Classic timepiece', category: 'Other Products', price: 5100, image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85', description: 'A refined, reliable watch designed to become an everyday favourite.', seller: 'Kioo Studio', badge: '' },
  { id: 'sample-8', name: 'Weekend market tote', category: 'Fashion', price: 1600, image_url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=85', description: 'Room for all the good things. A durable, easy-to-carry market tote.', seller: 'Tulia Goods', badge: 'New' },
];
const failedImages = new Set();

const state = {
  user: null, profile: null, products: [...sampleProducts], categories: [...categories],
  selectedCategory: 'All', query: '', view: 'home', modal: null, cart: readStore('chapia-cart', []),
  wishlist: readStore('chapia-wishlist', []), seller: null, shop: null, myProducts: [], notice: '',
  backendReady: Boolean(supabase), loading: Boolean(supabase),
};
const app = document.querySelector('#app');
app.addEventListener('error', (event) => {
  const image = event.target;
  if (image instanceof HTMLImageElement && !image.dataset.fallback) {
    failedImages.add(image.src);
    image.dataset.fallback = 'true';
    image.src = '/images/product-placeholder.svg';
  }
}, true);

function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}
function saveStore(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function money(value) { return `KSh ${Number(value).toLocaleString('en-KE')}`; }
function imageSource(url) {
  const resolved = new URL(url, window.location.href).href;
  return failedImages.has(resolved) ? '/images/product-placeholder.svg' : url;
}
function initials(value = 'Chapia') {
  return value.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function render() {
  app.innerHTML = `
    <header class="site-header">
      <a class="brand" href="#" data-action="home" aria-label="Chapia home"><span class="brand-mark">C</span><span>chapia<span class="brand-dot">.</span></span></a>
      <nav class="desktop-nav" aria-label="Main navigation">
        <button class="nav-link ${state.view === 'home' ? 'is-active' : ''}" data-action="home">Discover</button>
        <button class="nav-link" data-action="browse">Shop</button>
        <button class="nav-link" data-action="seller">${state.profile?.account_type === 'seller' ? 'My shop' : 'Sell on Chapia'}</button>
      </nav>
      <div class="header-actions">
        <button class="icon-button search-shortcut" aria-label="Search products" data-action="focus-search"><span class="icon">⌕</span></button>
        <button class="icon-button cart-button" aria-label="Shopping bag" data-action="cart"><span class="icon">♧</span><span class="cart-count">${cartCount()}</span></button>
        ${state.user ? `<button class="profile-button" data-action="account" aria-label="My account">${initials(state.profile?.full_name || state.user.email)}</button>` : '<button class="button button-outline login-button" data-action="auth-login">Log in</button><button class="button button-dark signup-button" data-action="auth-signup">Join free</button>'}
      </div>
    </header>
    <main>
      ${state.view === 'seller' ? renderSeller() : state.view === 'cart' ? renderCart() : renderHome()}
    </main>
    <footer class="site-footer"><a class="brand brand-footer" href="#" data-action="home"><span class="brand-mark">C</span><span>chapia<span class="brand-dot">.</span></span></a><span>Good finds. Great people. Right here in Kenya.</span><span>© ${new Date().getFullYear()} CHAPIA</span></footer>
    <nav class="mobile-nav" aria-label="Mobile navigation">
      <button data-action="home" class="${state.view === 'home' ? 'is-active' : ''}"><span>⌂</span>Home</button>
      <button data-action="browse"><span>⌕</span>Explore</button>
      <button data-action="seller"><span>＋</span>Sell</button>
      <button data-action="cart"><span>♧<i>${cartCount()}</i></span>Bag</button>
      <button data-action="${state.user ? 'account' : 'auth-login'}"><span>◯</span>${state.user ? 'Account' : 'Log in'}</button>
    </nav>
    ${state.modal ? renderModal() : ''}
    <div class="toast ${state.notice ? 'toast-show' : ''}" role="status">${escapeHtml(state.notice)}</div>
  `;
}

function renderHome() {
  const filtered = state.products.filter((product) => {
    const category = product.category || product.categories?.name || 'Other Products';
    const matchesCategory = state.selectedCategory === 'All' || category === state.selectedCategory;
    const text = `${product.name} ${product.description || ''} ${category} ${product.seller || ''}`.toLowerCase();
    return matchesCategory && text.includes(state.query.toLowerCase());
  });
  return `
    <section class="hero">
      <div class="hero-content">
        <div class="eyebrow"><span class="eyebrow-dot"></span> Kenya's marketplace, made personal</div>
        <h1>Find your next<br /><em>good thing.</em></h1>
        <p>Discover thoughtful finds from independent sellers around the corner and across Kenya.</p>
        <div class="hero-actions"><button class="button button-dark button-large" data-action="browse">Explore the marketplace <span>↗</span></button><button class="text-button" data-action="seller">Have something to sell? <span>→</span></button></div>
        <div class="hero-proof"><div class="avatar-stack"><span>J</span><span>A</span><span>M</span><span>K</span></div><span>Supporting local, one find at a time</span></div>
      </div>
      <div class="hero-art" aria-label="Curated home and lifestyle products">
        <div class="hero-image hero-image-large"><img src="${imageSource('https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1000&q=85')}" alt="Warm, thoughtfully designed living space" /></div>
        <div class="hero-image hero-image-small"><img src="${imageSource('https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=85')}" alt="Contemporary local fashion" /></div>
        <div class="floating-note"><span class="note-icon">✳</span><span><b>Local finds,</b><br />delivered with care.</span></div>
        <span class="art-sparkle sparkle-one">✳</span><span class="art-sparkle sparkle-two">✦</span>
      </div>
      <div class="hero-bottom"><span>01 — MADE FOR YOUR EVERYDAY</span><span>NAIROBI · MOMBASA · EVERYWHERE</span></div>
    </section>
    <section class="trust-strip"><span>Shop small. Find something special.</span><span class="trust-separator">✳</span><span>New sellers welcome</span><span class="trust-separator">✳</span><span>Pay with M-Pesa</span><span class="trust-separator">✳</span><span>Made for Kenya</span></section>
    <section class="market-section" id="marketplace">
      <div class="section-heading">
        <div><div class="eyebrow">A LITTLE BIT OF EVERYTHING</div><h2>Good things are <em>here.</em></h2></div>
        <p>From daily essentials to once-in-a-while treasures, meet your new favourite find.</p>
      </div>
      <div class="search-wrap"><span class="search-icon">⌕</span><input id="product-search" type="search" placeholder="Search products, shops and more..." value="${escapeHtml(state.query)}" aria-label="Search products" /><kbd>↵</kbd></div>
      <div class="category-row" role="group" aria-label="Filter by category">
        ${state.categories.map((category) => `<button class="category-chip ${category === state.selectedCategory ? 'selected' : ''}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('')}
      </div>
      <div class="product-section-title"><div><span class="section-kicker">${state.selectedCategory === 'All' ? 'THE COMMUNITY EDIT' : escapeHtml(state.selectedCategory.toUpperCase())}</span><h3>${state.query ? 'Search results' : state.selectedCategory === 'All' ? 'Freshly found' : `Shop ${escapeHtml(state.selectedCategory)}`}</h3></div><span class="result-count">${filtered.length} ${filtered.length === 1 ? 'find' : 'finds'}</span></div>
      ${state.loading ? '<div class="loading-state"><span class="spinner"></span>Finding the good stuff...</div>' : filtered.length ? `<div class="product-grid">${filtered.map(renderProduct).join('')}</div>` : `<div class="empty-state"><span>⌕</span><h3>No finds just yet</h3><p>Try a different search or category. Your next favourite thing is out there.</p><button class="button button-outline" data-action="clear-search">Clear filters</button></div>`}
      <div class="seller-banner"><div class="banner-star">✳</div><div><span class="section-kicker">YOUR SHOP STARTS HERE</span><h3>Got good things? <em>Share them.</em></h3><p>One simple fee. Unlimited listings. Your own little corner of Chapia.</p></div><button class="button button-light" data-action="seller">Start selling <span>↗</span></button></div>
    </section>
  `;
}

function renderProduct(product) {
  const id = String(product.id);
  const category = product.category || product.categories?.name || 'Other Products';
  const liked = state.wishlist.includes(id);
  return `<article class="product-card">
    <button class="product-image" data-product="${escapeHtml(id)}" aria-label="View ${escapeHtml(product.name)}"><img src="${escapeHtml(imageSource(product.image_url || placeholderImage(category)))}" alt="${escapeHtml(product.name)}" loading="lazy" /><span class="product-badge">${escapeHtml(product.badge || category)}</span></button>
    <button class="heart-button ${liked ? 'liked' : ''}" data-action="wishlist" data-id="${escapeHtml(id)}" aria-label="${liked ? 'Remove from' : 'Add to'} wishlist">${liked ? '♥' : '♡'}</button>
    <div class="product-info"><span class="product-category">${escapeHtml(category)}</span><button class="product-name" data-product="${escapeHtml(id)}">${escapeHtml(product.name)}</button><div class="product-bottom"><span class="product-price">${money(product.price)}</span><button class="add-button" data-action="add-cart" data-id="${escapeHtml(id)}" aria-label="Add ${escapeHtml(product.name)} to bag">+</button></div><span class="seller-name">by ${escapeHtml(product.seller || 'Chapia Seller')}</span></div>
  </article>`;
}

function placeholderImage(category) {
  const found = sampleProducts.find((product) => product.category === category);
  return found?.image_url || sampleProducts[0].image_url;
}

function renderSeller() {
  if (!state.user) {
    return `<section class="dashboard-wrap"><div class="dashboard-intro"><div class="eyebrow">SELL WITH CHAPIA</div><h1>Your shop, <em>your way.</em></h1><p>Reach customers across Kenya with one simple seller fee and unlimited product listings.</p></div><div class="seller-start-card"><div class="fee-icon">✳</div><span class="section-kicker">ONE-TIME SELLER LISTING FEE</span><div class="fee-amount">KSh 500</div><p>Pay once to unlock unlimited product listings. No monthly subscription. No extra listing charges.</p><ul><li>✓ Create as many listings as you like</li><li>✓ Edit, remove and replace products anytime</li><li>✓ Registration is free</li></ul><button class="button button-dark button-large full-width" data-action="auth-signup" data-signup-type="seller">Create your free seller account <span>→</span></button><small>Your listing access activates only after secure payment verification.</small></div></section>`;
  }
  if (state.profile?.account_type !== 'seller') {
    return `<section class="dashboard-wrap"><div class="dashboard-intro"><div class="eyebrow">SELL WITH CHAPIA</div><h1>Open your <em>shop.</em></h1><p>You're signed in as a customer. Start a seller account to list your products.</p></div><div class="seller-start-card"><div class="fee-icon">✳</div><div class="fee-amount">KSh 500 <small>one time</small></div><p>One payment unlocks unlimited listings under your seller account.</p><button class="button button-dark button-large full-width" data-action="become-seller">Create seller account <span>→</span></button></div></section>`;
  }
  const paid = state.seller?.listing_fee_paid && state.seller?.status === 'active';
  return `<section class="dashboard-wrap seller-dashboard">
    <div class="dashboard-intro"><div class="eyebrow">YOUR CHAPIA SPACE</div><h1>Welcome back, <em>${escapeHtml((state.profile?.full_name || 'seller').split(' ')[0])}.</em></h1><p>Manage your shop and share your good things with Kenya.</p></div>
    <div class="dashboard-grid"><aside class="dashboard-sidebar"><div class="shop-avatar">${initials(state.shop?.name || state.profile?.full_name)}</div><h3>${escapeHtml(state.shop?.name || 'Your Shop')}</h3><p>${escapeHtml(state.shop?.location || 'Add your shop location')}</p><button class="sidebar-link active">Overview</button><button class="sidebar-link" data-action="seller-products">My products</button><button class="sidebar-link" data-action="shop-profile">Shop profile</button></aside>
      <div class="dashboard-main"><div class="dashboard-toolbar"><div><span class="section-kicker">LISTING ACCESS</span><h2>${paid ? 'You’re all set to sell' : 'Activate your shop'}</h2></div><span class="status-pill ${paid ? 'status-paid' : ''}"><i></i>${paid ? 'Active' : state.seller?.status === 'suspended' ? 'Suspended' : 'Payment required'}</span></div>
        ${paid ? `<div class="access-card access-active"><span class="access-icon">✓</span><div><b>Unlimited listings unlocked</b><p>Your KSh 500 one-time fee is paid. Edit, remove, or add products whenever you like—no extra listing fees.</p></div></div><div class="seller-stats"><div><span>ACTIVE LISTINGS</span><b>${state.products.filter((product) => product.seller_id === state.user.id).length}</b></div><div><span>LISTING FEE</span><b>Paid once</b></div><div><span>SHOP STATUS</span><b>${escapeHtml(state.seller?.status || 'Active')}</b></div></div><div class="dashboard-toolbar listing-toolbar"><div><span class="section-kicker">YOUR CATALOG</span><h2>Products</h2></div><button class="button button-dark" data-action="new-product">＋ Add a product</button></div>${renderSellerProducts()}` : `<div class="access-card"><span class="access-icon">✳</span><div><b>One payment. Unlimited listings.</b><p>Pay KSh 500 once to unlock unlimited listings. Your access activates after a secure payment confirmation.</p><ul><li>No monthly subscription</li><li>No fee per product</li><li>Edit or replace listings anytime</li></ul></div></div><button class="button button-dark button-large" data-action="payment-info">Pay KSh 500 once <span>→</span></button><p class="payment-note">Secure M-Pesa checkout will be available once the server-side Daraja integration is configured.</p>`}
      </div>
    </div>
  </section>`;
}

function renderSellerProducts() {
  const products = state.myProducts;
  if (!products.length) return '<div class="empty-state compact-empty"><span>＋</span><h3>Your catalog starts here</h3><p>Add your first product and let customers discover it.</p><button class="button button-outline" data-action="new-product">Add a product</button></div>';
  return `<div class="seller-product-list">${products.map((product) => `<div class="seller-product-row"><img src="${escapeHtml(imageSource(product.image_url || placeholderImage('Other Products')))}" alt="" /><div><b>${escapeHtml(product.name)}</b><span>${escapeHtml(product.category || 'Product')} · ${money(product.price)}</span></div><span class="status-pill status-paid">Listed</span><button class="row-delete" data-action="delete-product" data-id="${escapeHtml(product.id)}" aria-label="Delete ${escapeHtml(product.name)}">×</button></div>`).join('')}</div>`;
}

function renderCart() {
  const items = state.cart.map((entry) => {
    const product = state.products.find((item) => String(item.id) === String(entry.id)) || sampleProducts.find((item) => item.id === entry.id);
    return product ? { ...product, quantity: entry.quantity } : null;
  }).filter(Boolean);
  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  return `<section class="dashboard-wrap cart-wrap"><div class="eyebrow">YOUR BAG</div><h1>A few <em>good things.</em></h1>${items.length ? `<div class="cart-layout"><div class="cart-items">${items.map((item) => `<div class="cart-item"><img src="${escapeHtml(imageSource(item.image_url || placeholderImage(item.category)))}" alt="" /><div><b>${escapeHtml(item.name)}</b><span>${money(item.price)}</span><div class="quantity-control"><button data-action="quantity" data-id="${escapeHtml(item.id)}" data-change="-1">−</button><span>${item.quantity}</span><button data-action="quantity" data-id="${escapeHtml(item.id)}" data-change="1">+</button></div></div><button class="row-delete" data-action="remove-cart" data-id="${escapeHtml(item.id)}" aria-label="Remove item">×</button></div>`).join('')}</div><aside class="cart-summary"><span class="section-kicker">ORDER SUMMARY</span><div><span>Subtotal</span><b>${money(total)}</b></div><div><span>Delivery</span><span>Calculated at checkout</span></div><hr /><div class="cart-total"><span>Total</span><b>${money(total)}</b></div><button class="button button-dark button-large full-width" data-action="checkout">Continue to checkout <span>→</span></button><small>Checkout and delivery options are coming in the next stage.</small></aside></div>` : `<div class="empty-state"><span>♧</span><h3>Your bag is taking a breather</h3><p>Find something lovely and it’ll show up here.</p><button class="button button-dark" data-action="browse">Explore the marketplace</button></div>`}</section>`;
}

function renderModal() {
  const modal = state.modal;
  if (modal === 'auth') {
    const signup = state.authMode === 'signup';
    return `<div class="modal-backdrop" data-action="close-modal"><section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><button class="modal-close" data-action="close-modal" aria-label="Close">×</button><div class="modal-brand">${signup ? 'A GOOD PLACE TO START' : 'WELCOME BACK'}</div><h2 id="modal-heading">${signup ? 'Join the good things.' : 'Good to see you.'}</h2><p>${signup ? 'Create your free account and find your place in the Chapia community.' : 'Log in to pick up where you left off.'}</p><form id="auth-form">
      ${signup ? '<label>Your name<input name="full_name" required minlength="2" autocomplete="name" placeholder="e.g. Wanjiku Kamau" /></label>' : ''}
      <label>Email address<input name="email" type="email" required autocomplete="email" placeholder="you@example.com" /></label>
      <label>Password<input name="password" type="password" required minlength="8" autocomplete="${signup ? 'new-password' : 'current-password'}" placeholder="At least 8 characters" /></label>
      ${signup ? `<label class="select-label">I’m here to<select name="account_type"><option value="${state.signupType || 'customer'}">${state.signupType === 'seller' ? 'Sell on Chapia' : 'Shop on Chapia'}</option>${state.signupType === 'seller' ? '<option value="customer">Shop on Chapia</option>' : '<option value="seller">Sell on Chapia</option>'}</select></label>` : '<button type="button" class="forgot-link" data-action="reset-password">Forgot your password?</button>'}
      <button class="button button-dark button-large full-width" type="submit">${signup ? 'Create my account' : 'Log in'} <span>→</span></button><div class="form-message" id="auth-message"></div></form><div class="modal-switch">${signup ? 'Already part of the community?' : 'New to Chapia?'} <button data-action="${signup ? 'auth-login' : 'auth-signup'}">${signup ? 'Log in' : 'Join free'}</button></div><div class="secure-note">Your account is private and secure.</div></section></div>`;
  }
  if (typeof modal === 'object' && modal.id) {
    const product = state.products.find((item) => String(item.id) === modal.id);
    if (!product) return '';
    return `<div class="modal-backdrop" data-action="close-modal"><section class="modal-card product-modal" role="dialog" aria-modal="true"><button class="modal-close" data-action="close-modal" aria-label="Close">×</button><img src="${escapeHtml(imageSource(product.image_url || placeholderImage(product.category)))}" alt="${escapeHtml(product.name)}" /><div><span class="product-category">${escapeHtml(product.category || product.categories?.name || 'Other Products')}</span><h2>${escapeHtml(product.name)}</h2><p>${escapeHtml(product.description || 'A good find from a local Chapia seller.')}</p><b class="product-price">${money(product.price)}</b><button class="button button-dark button-large full-width" data-action="add-cart" data-id="${escapeHtml(product.id)}">Add to bag <span>＋</span></button><span class="seller-name">Sold by ${escapeHtml(product.seller || 'a local seller')}</span></div></section></div>`;
  }
  if (modal === 'product-form') {
    return `<div class="modal-backdrop" data-action="close-modal"><section class="modal-card" role="dialog" aria-modal="true"><button class="modal-close" data-action="close-modal" aria-label="Close">×</button><div class="modal-brand">YOUR CHAPIA SHOP</div><h2 id="modal-heading">Add a good thing.</h2><p>Share the details so customers know what makes it special.</p><form id="product-form"><label>Product name<input name="name" required minlength="2" maxlength="120" placeholder="What are you selling?" /></label><label>Category<select name="category_id" required>${state.categoryRows.map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.name)}</option>`).join('')}</select></label><label>Price (KSh)<input name="price" type="number" min="1" step="1" required placeholder="e.g. 2500" /></label><label>Photo URL<input name="image_url" type="url" placeholder="https://..." /></label><label>Description<textarea name="description" rows="3" placeholder="A few details about your product"></textarea></label><button class="button button-dark button-large full-width" type="submit">Add product <span>→</span></button><div class="form-message" id="product-message"></div></form></section></div>`;
  }
  if (modal === 'shop-profile') {
    return `<div class="modal-backdrop" data-action="close-modal"><section class="modal-card" role="dialog" aria-modal="true"><button class="modal-close" data-action="close-modal" aria-label="Close">×</button><div class="modal-brand">YOUR CHAPIA SHOP</div><h2>Make it yours.</h2><p>Let customers get to know your shop.</p><form id="shop-form"><label>Shop name<input name="name" required minlength="2" value="${escapeHtml(state.shop?.name || '')}" /></label><label>Location<input name="location" value="${escapeHtml(state.shop?.location || '')}" placeholder="e.g. Westlands, Nairobi" /></label><label>About your shop<textarea name="description" rows="3">${escapeHtml(state.shop?.description || '')}</textarea></label><button class="button button-dark button-large full-width" type="submit">Save shop profile <span>→</span></button><div class="form-message" id="shop-message"></div></form></section></div>`;
  }
  return '';
}

function cartCount() { return state.cart.reduce((sum, item) => sum + item.quantity, 0); }
function notify(message) {
  state.notice = message;
  render();
  window.setTimeout(() => { state.notice = ''; render(); }, 2800);
}

app.addEventListener('click', async (event) => {
  const actionElement = event.target.closest('[data-action], [data-category], [data-product]');
  if (!actionElement) return;
  if (actionElement.classList.contains('modal-backdrop')) {
    if (event.target === actionElement) { state.modal = null; render(); }
    return;
  }
  if (actionElement.dataset.category) {
    state.selectedCategory = actionElement.dataset.category;
    state.view = 'home'; render(); document.querySelector('#marketplace')?.scrollIntoView({ behavior: 'smooth' }); return;
  }
  if (actionElement.dataset.product) { state.modal = { id: actionElement.dataset.product }; render(); return; }
  const { action, id } = actionElement.dataset;
  if (action === 'home' || action === 'browse' || action === 'clear-search') {
    state.view = 'home';
    if (action === 'clear-search') { state.query = ''; state.selectedCategory = 'All'; }
    render();
    if (action !== 'home') document.querySelector('#marketplace')?.scrollIntoView({ behavior: 'smooth' });
  } else if (action === 'seller') {
    state.view = 'seller'; state.modal = null; await loadSellerData(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'cart') { state.view = 'cart'; state.modal = null; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  else if (action === 'focus-search') { state.view = 'home'; render(); document.querySelector('#product-search')?.focus(); }
  else if (action === 'auth-login' || action === 'auth-signup') {
    state.authMode = action === 'auth-signup' ? 'signup' : 'login';
    state.signupType = actionElement.dataset.signupType || 'customer'; state.modal = 'auth'; render();
  } else if (action === 'close-modal') { state.modal = null; render(); }
  else if (action === 'account') { state.modal = null; state.view = 'seller'; await loadSellerData(); render(); }
  else if (action === 'wishlist') {
    state.wishlist = state.wishlist.includes(id) ? state.wishlist.filter((item) => item !== id) : [...state.wishlist, id];
    saveStore('chapia-wishlist', state.wishlist); render();
  } else if (action === 'add-cart') {
    const entry = state.cart.find((item) => String(item.id) === String(id));
    if (entry) entry.quantity += 1; else state.cart.push({ id, quantity: 1 });
    saveStore('chapia-cart', state.cart); state.modal = null; notify('Added to your bag. Good choice!');
  } else if (action === 'quantity') {
    const item = state.cart.find((entry) => String(entry.id) === String(id));
    if (item) item.quantity += Number(actionElement.dataset.change);
    state.cart = state.cart.filter((entry) => entry.quantity > 0); saveStore('chapia-cart', state.cart); render();
  } else if (action === 'remove-cart') {
    state.cart = state.cart.filter((entry) => String(entry.id) !== String(id)); saveStore('chapia-cart', state.cart); render();
  } else if (action === 'checkout') notify('Checkout is coming in the next stage. Your bag is saved.');
  else if (action === 'payment-info') notify('Secure M-Pesa payments are being set up. Your listing fee is still only KSh 500, once.');
  else if (action === 'become-seller') await becomeSeller();
  else if (action === 'new-product') { state.modal = 'product-form'; render(); }
  else if (action === 'seller-products') { notify('Your products are shown below.'); }
  else if (action === 'shop-profile') { state.modal = 'shop-profile'; render(); }
  else if (action === 'delete-product') { await deleteProduct(id); }
  else if (action === 'reset-password') await resetPassword();
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'product-search') {
    state.query = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const input = document.querySelector('#product-search');
    input?.focus(); input?.setSelectionRange(cursor, cursor);
  }
});

app.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (event.target.id === 'auth-form') await handleAuth(event.target);
  else if (event.target.id === 'product-form') await handleNewProduct(event.target);
  else if (event.target.id === 'shop-form') await saveShop(event.target);
});

async function handleAuth(form) {
  const data = Object.fromEntries(new FormData(form));
  const message = document.querySelector('#auth-message');
  if (!supabase) { message.textContent = 'Authentication requires a configured Supabase project. Add your project URL and anon key.'; return; }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true; button.textContent = 'Please wait...';
  try {
    if (state.authMode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email: data.email, password: data.password,
        options: { data: { full_name: data.full_name, account_type: data.account_type }, emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      state.modal = null;
      notify('Account created. Check your email to confirm your address.');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: data.email, password: data.password });
      if (error) throw error;
      state.modal = null; await refreshSession(); notify('Welcome back to Chapia.');
    }
  } catch (error) {
    message.textContent = error.message || 'We could not complete that request. Please try again.';
    button.disabled = false; button.textContent = state.authMode === 'signup' ? 'Create my account →' : 'Log in →';
  }
}

async function resetPassword() {
  const email = document.querySelector('#auth-form [name="email"]')?.value;
  const message = document.querySelector('#auth-message');
  if (!email || !supabase) { if (message) message.textContent = 'Enter your email address and make sure Supabase is configured.'; return; }
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
  if (message) message.textContent = error ? error.message : 'Password reset instructions are on their way.';
}

async function becomeSeller() {
  if (!supabase || !state.user) { notify('Sign in to create your seller account.'); return; }
  const { error } = await supabase.rpc('start_seller_account');
  if (error) { notify(error.message); return; }
  await updateUser(state.user);
  state.view = 'seller';
  await loadSellerData();
  render();
  notify('Your free seller account is ready. Listing access activates after payment verification.');
}

async function handleNewProduct(form) {
  const message = document.querySelector('#product-message');
  const button = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form));
  if (!supabase || !state.user) { message.textContent = 'Sign in with a configured seller account to save products.'; return; }
  button.disabled = true;
  const { data: product, error } = await supabase.from('products').insert({
    seller_id: state.user.id, category_id: data.category_id, name: data.name,
    description: data.description, price: Number(data.price), image_url: data.image_url || null,
  }).select().single();
  if (error) { message.textContent = error.message.includes('row-level security') ? 'Your listing access is not active. Complete the one-time KSh 500 payment after M-Pesa is enabled.' : error.message; button.disabled = false; return; }
  const category = state.categoryRows.find((item) => item.id === product.category_id)?.name || 'Other Products';
  const savedProduct = { ...product, category };
  state.myProducts.unshift(savedProduct);
  state.products.unshift(savedProduct); state.modal = null; render(); notify('Product added to your shop.');
}

async function saveShop(form) {
  const message = document.querySelector('#shop-message');
  const button = form.querySelector('button[type="submit"]');
  if (!supabase || !state.user) { message.textContent = 'Supabase is required to save your shop profile.'; return; }
  button.disabled = true;
  const values = Object.fromEntries(new FormData(form));
  const { error } = await supabase.from('shops').update(values).eq('seller_id', state.user.id);
  if (error) { message.textContent = error.message; button.disabled = false; return; }
  state.shop = { ...state.shop, ...values }; state.modal = null; render(); notify('Shop profile saved.');
}

async function deleteProduct(id) {
  if (!supabase || !state.user) { notify('Sign in to manage your products.'); return; }
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) { notify(error.message); return; }
  state.myProducts = state.myProducts.filter((product) => String(product.id) !== String(id));
  state.products = state.products.filter((product) => String(product.id) !== String(id)); render(); notify('Product removed. You can list a replacement without another fee.');
}

async function loadSellerData() {
  if (!supabase || !state.user) return;
  const [{ data: seller }, { data: shop }, { data: rows }] = await Promise.all([
    supabase.from('sellers').select('*').eq('id', state.user.id).maybeSingle(),
    supabase.from('shops').select('*').eq('seller_id', state.user.id).maybeSingle(),
    supabase.from('categories').select('id,name').order('name'),
  ]);
  state.seller = seller; state.shop = shop; state.categoryRows = rows || [];
  if (seller) {
    const { data: products } = await supabase.from('products').select('*, categories(name)').eq('seller_id', state.user.id).order('created_at', { ascending: false });
    if (products) state.myProducts = products.map((product) => ({ ...product, category: product.categories?.name || 'Other Products' }));
  }
}

async function refreshSession() {
  if (!supabase) return;
  const { data: { session } } = await supabase.auth.getSession();
  await updateUser(session?.user || null);
}

async function updateUser(user) {
  state.user = user;
  if (!supabase || !user) { state.profile = null; state.seller = null; state.shop = null; render(); return; }
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  state.profile = profile;
  if (state.view === 'seller' || profile?.account_type === 'seller') await loadSellerData();
  render();
}

async function loadCatalog() {
  if (!supabase) { render(); return; }
  const [{ data: categoryRows }, { data: products, error }] = await Promise.all([
    supabase.from('categories').select('id,name,slug').order('name'),
    supabase.from('products').select('*, categories(name)').eq('status', 'active').order('created_at', { ascending: false }).limit(50),
  ]);
  if (categoryRows?.length) {
    state.categoryRows = categoryRows;
    state.categories = ['All', ...categoryRows.map((category) => category.name)];
  }
  if (!error && products?.length) {
    const sellerIds = [...new Set(products.map((product) => product.seller_id))];
    const { data: shops } = await supabase.from('shops').select('seller_id,name').in('seller_id', sellerIds);
    const shopNames = new Map((shops || []).map((shop) => [shop.seller_id, shop.name]));
    state.products = products.map((product) => ({ ...product, category: product.categories?.name || 'Other Products', seller: shopNames.get(product.seller_id) || 'Chapia Seller' }));
  } else if (!error && products) state.products = [];
  state.loading = false; render();
}

if (supabase) {
  supabase.auth.onAuthStateChange((_event, session) => { queueMicrotask(() => updateUser(session?.user || null)); });
  refreshSession();
  loadCatalog();
} else render();
