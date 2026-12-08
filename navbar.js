(function () {
  const token = localStorage.getItem('token');
  const name = localStorage.getItem('username');

  const bar = document.createElement('div');
  bar.id = 'siteNav';
  bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:12px 24px;background:#232f3e;color:#fff;font-family:Arial,sans-serif;position:sticky;top:0;z-index:1000;';

  const linkStyle = 'color:#fff;text-decoration:none;margin-left:18px;font-weight:bold;';

  let right = '';
  if (token) {
    right = `
      <span>Hello, ${name || 'User'}</span>
      <a href="profile.html" style="${linkStyle}">My Profile</a>
      <a href="wallet.html" style="${linkStyle}">Wallet</a>
      <a href="#" id="navLogout" style="${linkStyle}">Logout</a>`;
  } else {
    right = `<a href="login.html" style="${linkStyle}">Login</a>`;
  }

  bar.innerHTML = `
    <a href="index.html" style="color:#f5a623;text-decoration:none;font-size:22px;font-weight:bold;">MyShop</a>
    <div>${right}</div>`;

  document.body.prepend(bar);

  const out = document.getElementById('navLogout');
  if (out) {
    out.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem('token');
      localStorage.removeItem('name');
      window.location.href = 'login.html';
    });
  }
})();