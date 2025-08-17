const routes = ['calendar','overview','performance','positions','alerts','history','strategies','settings'];
async function loadRoute(){
  const hash = location.hash.replace('#/','');
  const route = routes.includes(hash) ? hash : 'calendar';
  const res = await fetch(`${route}.html`);
  const html = await res.text();
  document.getElementById('content').innerHTML = html;
}
window.addEventListener('hashchange', loadRoute);
loadRoute();
