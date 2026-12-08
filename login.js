const API = 'http://localhost:5000/api';

const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const message = document.getElementById('message');

tabLogin.onclick = () => {
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  message.textContent = '';
};

tabRegister.onclick = () => {
  registerForm.classList.remove('hidden');
  loginForm.classList.add('hidden');
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  message.textContent = '';
};

registerForm.onsubmit = async (e) => {
  e.preventDefault();
  const res = await fetch(API + '/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: document.getElementById('regName').value,
      email: document.getElementById('regEmail').value,
      password: document.getElementById('regPassword').value
    })
  });
  const data = await res.json();
  message.textContent = data.message || data.error;
  if (res.ok) tabLogin.click();
};

loginForm.onsubmit = async (e) => {
  e.preventDefault();
  const res = await fetch(API + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: document.getElementById('loginEmail').value,
      password: document.getElementById('loginPassword').value
    })
  });
  const data = await res.json();
  if (!res.ok) {
    message.textContent = data.error;
    return;
  }
  localStorage.setItem('token', data.token);
  localStorage.setItem('userName', data.name);
  window.location.href = 'index.html';
};