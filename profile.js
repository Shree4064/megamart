const API = 'http://localhost:5000';
const token = localStorage.getItem('token');

if (!token) {
  window.location.href = 'login.html';
}

const headers = { 'Authorization': 'Bearer ' + token };

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  window.location.href = 'login.html';
}

document.getElementById('logoutBtn').addEventListener('click', logout);

fetch(API + '/api/profile', { headers })
  .then(r => {
    if (r.status === 401 || r.status === 403) { logout(); }
    return r.json();
  })
  .then(u => {
    document.getElementById('pName').textContent = u.name || 'User';
    document.getElementById('pEmail').textContent = u.email || '';
    document.getElementById('avatar').textContent = (u.name || '?').charAt(0).toUpperCase();
  })
  .catch(() => {
    document.getElementById('pName').textContent = 'Could not load profile';
  });

fetch(API + '/api/favorites', { headers })
  .then(r => r.json())
  .then(items => {
    const box = document.getElementById('favList');
    if (!Array.isArray(items) || items.length === 0) {
      box.innerHTML = '<p class="muted">No favorites yet.</p>';
      return;
    }
    box.innerHTML = items.map(p => `
      <div class="item">
        <img src="${p.image_url}" alt="${p.name}">
        <p>${p.name}</p>
        <p class="price">\u20b9${p.price}</p>
      </div>`).join('');
  })
  .catch(() => {
    document.getElementById('favList').innerHTML = '<p class="muted">Could not load favorites.</p>';
  });

fetch(API + '/api/orders', { headers })
  .then(r => r.json())
  .then(orders => {
    const box = document.getElementById('orderList');
    if (!Array.isArray(orders) || orders.length === 0) {
      box.innerHTML = '<p class="muted">No orders yet.</p>';
      return;
    }
    box.innerHTML = orders.map(o => `
      <div class="order">
        <b>Order #${o.id}</b> <small>${o.created_at || o.date || ''}</small><br>
        ${o.items || ''}<br>
        <b>Total: \u20b9${o.total}</b>
      </div>`).join('');
  })
  .catch(() => {
    document.getElementById('orderList').innerHTML = '<p class="muted">Could not load orders.</p>';
  });