// ============ UTILIDADES ============
function hoyISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function formatoFecha(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function sumarDiasISO(fechaISO, dias) {
  if (!fechaISO) return '';
  const [y, m, d] = fechaISO.split('-').map(Number);
  const fecha = new Date(y, m - 1, d);
  fecha.setDate(fecha.getDate() + (parseInt(dias, 10) || 0));
  return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');
}

// ============ TABS ============
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ============ PRODUCTOS (CRUD vía API del servidor, con respaldo local) ============
const LS_PRODUCTOS = 'etiquetas_productos';
const LS_DIARIO = 'etiquetas_datos_diarios';
const API_PRODUCTOS = '/api/productos';

// Carga desde el servidor (compartido entre todos los equipos). Si no hay
// servidor disponible, usa la última copia conocida en este navegador.
async function cargarProductos() {
  try {
    const res = await fetch(API_PRODUCTOS, { cache: 'no-store' });
    if (!res.ok) throw new Error('respuesta no OK');
    const data = await res.json();
    localStorage.setItem(LS_PRODUCTOS, JSON.stringify(data));
    return data;
  } catch (e) {
    console.warn('No se pudo conectar con el servidor de productos, usando copia local.', e);
    const raw = localStorage.getItem(LS_PRODUCTOS);
    if (raw) return JSON.parse(raw);
    return PRODUCTOS_INICIALES.slice();
  }
}

// Guarda en el servidor (para que todos los equipos lo vean) y deja respaldo local.
async function guardarProductos(lista) {
  localStorage.setItem(LS_PRODUCTOS, JSON.stringify(lista));
  try {
    await fetch(API_PRODUCTOS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lista),
    });
  } catch (e) {
    console.warn('No se pudo guardar en el servidor; otros equipos no verán este cambio hasta reconectar.', e);
  }
}

let productos = [];
let editandoCodigo = null;

function renderTablaProductos(filtro = '') {
  const tbody = document.querySelector('#tabla-productos tbody');
  tbody.innerHTML = '';
  const f = filtro.trim().toLowerCase();
  productos
    .filter(p => !f || p.nombre.toLowerCase().includes(f) || String(p.codigo).includes(f))
    .sort((a, b) => a.codigo - b.codigo || a.nombre.localeCompare(b.nombre))
    .forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${p.codigo}</td>
        <td>${p.nombre}</td>
        <td class="acciones">
          <button class="editar" data-codigo="${p.codigo}">Editar</button>
          <button class="eliminar" data-codigo="${p.codigo}">Eliminar</button>
        </td>`;
      tbody.appendChild(tr);
    });
}

// ============ CONFIGURACIÓN (compartida vía servidor, con respaldo local) ============
const LS_CONFIG = 'etiquetas_config';
const API_CONFIG = '/api/config';
let config = { sufijo: '-CERDO' };

async function cargarConfig() {
  try {
    const res = await fetch(API_CONFIG, { cache: 'no-store' });
    if (!res.ok) throw new Error('respuesta no OK');
    const data = await res.json();
    localStorage.setItem(LS_CONFIG, JSON.stringify(data));
    return { sufijo: data.sufijo ?? '' };
  } catch (e) {
    const raw = localStorage.getItem(LS_CONFIG);
    return raw ? { sufijo: JSON.parse(raw).sufijo ?? '' } : config;
  }
}

document.getElementById('form-config').addEventListener('submit', async e => {
  e.preventDefault();
  config = { sufijo: document.getElementById('c-sufijo').value };
  localStorage.setItem(LS_CONFIG, JSON.stringify(config));
  let msg = 'Guardado.';
  try {
    const res = await fetch(API_CONFIG, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!res.ok) throw new Error('respuesta no OK');
  } catch (err) {
    msg = 'Guardado solo en este equipo (no se pudo conectar con el servidor).';
  }
  document.getElementById('c-resultado').textContent = msg;
});

// ============ BUSCADOR DE PRODUCTO (autocompletado) ============
const inputProducto = document.getElementById('f-producto');
const cajaSugerencias = document.getElementById('sugerencias');
let sugerencias = [];
let indiceActivo = -1;

function normalizar(t) {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function escaparHtml(t) {
  return t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// Resalta (sin tildes/mayúsculas) las palabras buscadas dentro del nombre
function resaltar(nombre, palabras) {
  const norm = normalizar(nombre);
  const marcas = new Array(nombre.length).fill(false);
  palabras.forEach(w => {
    if (!w) return;
    let i = norm.indexOf(w);
    while (i !== -1) {
      for (let k = i; k < i + w.length; k++) marcas[k] = true;
      i = norm.indexOf(w, i + w.length);
    }
  });
  let out = '', abierto = false;
  for (let i = 0; i < nombre.length; i++) {
    if (marcas[i] && !abierto) { out += '<mark>'; abierto = true; }
    if (!marcas[i] && abierto) { out += '</mark>'; abierto = false; }
    out += escaparHtml(nombre[i]);
  }
  return out + (abierto ? '</mark>' : '');
}

// Busca por código y por palabras del nombre (en cualquier orden, sin tildes)
function buscarProductos(texto) {
  const ordenados = productos.slice().sort((a, b) => a.codigo - b.codigo);
  const q = normalizar(texto.trim());
  if (!q) return { lista: ordenados, palabras: [] };

  const palabras = q.split(/\s+/).filter(Boolean);
  const esNumero = /^\d+$/.test(q);
  const puntuados = [];
  ordenados.forEach(p => {
    const nombre = normalizar(p.nombre);
    const codigo = String(p.codigo);
    let puntos = -1;
    if (esNumero && codigo === q) puntos = 0;
    else if (esNumero && codigo.startsWith(q)) puntos = 1;
    else if (palabras.every(w => nombre.includes(w))) {
      puntos = nombre.startsWith(palabras[0]) ? 2 : 3;
    } else if (esNumero && codigo.includes(q)) puntos = 4;
    if (puntos >= 0) puntuados.push({ p, puntos });
  });
  puntuados.sort((x, y) => x.puntos - y.puntos || x.p.codigo - y.p.codigo);
  return { lista: puntuados.map(x => x.p), palabras: esNumero ? [] : palabras };
}

function mostrarSugerencias() {
  const { lista, palabras } = buscarProductos(inputProducto.value);
  sugerencias = lista;
  indiceActivo = lista.length ? 0 : -1;
  if (!lista.length) {
    cajaSugerencias.innerHTML = '<div class="sug-vacio">Sin coincidencias (se usará el texto escrito)</div>';
  } else {
    cajaSugerencias.innerHTML = lista.map((p, i) =>
      `<div class="sug-item${i === 0 ? ' activo' : ''}" data-i="${i}"><span class="sug-cod">${p.codigo}</span><span class="sug-nom">${resaltar(p.nombre, palabras)}</span></div>`
    ).join('');
  }
  cajaSugerencias.hidden = false;
  cajaSugerencias.scrollTop = 0;
}

function ocultarSugerencias() {
  cajaSugerencias.hidden = true;
  indiceActivo = -1;
}

function elegirSugerencia(i) {
  const p = sugerencias[i];
  if (!p) return;
  inputProducto.value = `${p.codigo} - ${p.nombre}`;
  ocultarSugerencias();
}

function marcarActivo(i) {
  const items = cajaSugerencias.querySelectorAll('.sug-item');
  if (!items.length) return;
  indiceActivo = (i + items.length) % items.length;
  items.forEach((el, k) => el.classList.toggle('activo', k === indiceActivo));
  items[indiceActivo].scrollIntoView({ block: 'nearest' });
}

inputProducto.addEventListener('input', mostrarSugerencias);
inputProducto.addEventListener('focus', () => { inputProducto.select(); mostrarSugerencias(); });
inputProducto.addEventListener('keydown', e => {
  if (cajaSugerencias.hidden) {
    if (e.key === 'ArrowDown') { mostrarSugerencias(); e.preventDefault(); }
    return;
  }
  if (e.key === 'ArrowDown') { marcarActivo(indiceActivo + 1); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { marcarActivo(indiceActivo - 1); e.preventDefault(); }
  else if (e.key === 'Enter' && indiceActivo >= 0) { elegirSugerencia(indiceActivo); e.preventDefault(); }
  else if (e.key === 'Escape') ocultarSugerencias();
});
// mousedown (y no click) para elegir antes de que el campo pierda el foco
cajaSugerencias.addEventListener('mousedown', e => {
  e.preventDefault();
  const item = e.target.closest('.sug-item');
  if (item) elegirSugerencia(parseInt(item.dataset.i, 10));
});
inputProducto.addEventListener('blur', ocultarSugerencias);

// El catálogo se refresca solo; las sugerencias se calculan al escribir, así que no hay nada que redibujar.
function renderSelectProductos() {}

// Convierte lo escrito en #f-producto ("12 - LOMO ALMENDRA", "12" o "LOMO ALMENDRA") al nombre a imprimir
function resolverProducto(texto) {
  texto = texto.trim();
  if (!texto) return '';

  const match = texto.match(/^(\d+)\s*-\s*(.+)$/);
  if (match) return match[2].trim().toUpperCase();

  if (/^\d+$/.test(texto)) {
    const porCodigo = productos.find(p => p.codigo === parseInt(texto, 10));
    if (porCodigo) return porCodigo.nombre;
  }

  const porNombre = productos.find(p => p.nombre.toLowerCase() === texto.toLowerCase());
  if (porNombre) return porNombre.nombre;

  return texto.toUpperCase();
}

document.getElementById('buscar-producto').addEventListener('input', e => {
  renderTablaProductos(e.target.value);
});

document.getElementById('form-producto').addEventListener('submit', async e => {
  e.preventDefault();
  const codigo = parseInt(document.getElementById('p-codigo').value, 10);
  const nombre = document.getElementById('p-nombre').value.trim().toUpperCase();
  if (!nombre) return;

  if (editandoCodigo !== null) {
    const idx = productos.findIndex(p => p.codigo === editandoCodigo);
    if (idx !== -1) productos[idx] = { codigo, nombre };
    editandoCodigo = null;
    document.getElementById('btn-cancelar-edicion').style.display = 'none';
  } else {
    const existe = productos.find(p => p.codigo === codigo);
    if (existe) {
      existe.nombre = nombre;
    } else {
      productos.push({ codigo, nombre });
    }
  }

  await guardarProductos(productos);
  renderTablaProductos(document.getElementById('buscar-producto').value);
  renderSelectProductos();
  e.target.reset();
});

document.getElementById('btn-cancelar-edicion').addEventListener('click', () => {
  editandoCodigo = null;
  document.getElementById('form-producto').reset();
  document.getElementById('btn-cancelar-edicion').style.display = 'none';
});

document.querySelector('#tabla-productos tbody').addEventListener('click', async e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const codigo = parseInt(btn.dataset.codigo, 10);

  if (btn.classList.contains('eliminar')) {
    if (!confirm('¿Eliminar este producto?')) return;
    productos = productos.filter(p => p.codigo !== codigo);
    await guardarProductos(productos);
    renderTablaProductos(document.getElementById('buscar-producto').value);
    renderSelectProductos();
  }

  if (btn.classList.contains('editar')) {
    const p = productos.find(p => p.codigo === codigo);
    if (!p) return;
    editandoCodigo = codigo;
    document.getElementById('p-codigo').value = p.codigo;
    document.getElementById('p-nombre').value = p.nombre;
    document.getElementById('btn-cancelar-edicion').style.display = 'inline-block';
    document.querySelector('[data-tab="productos"]').click();
    document.getElementById('p-nombre').focus();
  }
});

// ============ DATOS DIARIOS (preguntar de nuevo cada día) ============
function cargarDatosDiarios() {
  const raw = localStorage.getItem(LS_DIARIO);
  const hoy = hoyISO();
  document.getElementById('f-empaque').value = hoy;

  if (raw) {
    const data = JSON.parse(raw);
    if (data.fecha === hoy) {
      document.getElementById('f-sacrificio').value = data.sacrificio || '';
      document.getElementById('f-dias-vencimiento').value = data.diasVencimiento ?? 10;
      document.getElementById('f-lote').value = data.lote || '';
      return;
    }
  }
  // Día distinto (o sin datos previos): se piden de nuevo, campos vacíos (días de vencimiento vuelve a 10).
  document.getElementById('f-sacrificio').value = '';
  document.getElementById('f-dias-vencimiento').value = 10;
  document.getElementById('f-lote').value = '';
}

function guardarDatosDiarios() {
  localStorage.setItem(LS_DIARIO, JSON.stringify({
    fecha: hoyISO(),
    sacrificio: document.getElementById('f-sacrificio').value,
    diasVencimiento: document.getElementById('f-dias-vencimiento').value,
    lote: document.getElementById('f-lote').value,
  }));
}

// ============ GENERAR ETIQUETA ============
// El texto final (config.sufijo, por defecto "-CERDO") se agrega al nombre al imprimir; el catálogo no se modifica.
function nombreConSufijo(nombre) {
  const sufijo = config.sufijo;
  if (!sufijo.trim()) return nombre;
  return nombre.trim().toUpperCase().endsWith(sufijo.trim().toUpperCase()) ? nombre : `${nombre}${sufijo}`;
}

function htmlEtiqueta(datos) {
  return `
    <div class="etiqueta">
      <div class="etq-header">
        <img src="assets/logo.jpeg" class="etq-logo" alt="logo">
        <div class="etq-empresa">
          SACRIFICADO POR FRIGORIFICO BLE<br>
          FABRICADO Y EMPACADO POR
          <span class="nombre-empresa">EL CASTILLO DEL CERDO PC SAN MARTIN SAS</span>
          <span class="nit">NIT: 901459927-1</span>
        </div>
      </div>
      <div class="etq-empaque">EMPAQUE: ${formatoFecha(datos.empaque)}</div>
      <div class="etq-cuerpo">
        <div class="corte-box">
          <span class="corte-lbl">CORTE</span>
          <span class="corte">${nombreConSufijo(datos.producto)}</span>
        </div>
        <div class="fila"><span class="label">SACRIFICIO</span><span class="valor">${formatoFecha(datos.sacrificio)}</span></div>
        <div class="fila"><span class="label">VENCIMIENTO</span><span class="valor">${formatoFecha(datos.vencimiento)}</span></div>
        <div class="fila"><span class="label">LOTE</span><span class="valor">${datos.lote || ''}</span></div>
      </div>
      <div class="etq-footer">
        Uso: Asar, Hornear o Freír<br>
        Mantener Refrigerado de 0°C a 4°C
      </div>
    </div>`;
}

function htmlHoja(datos) {
  return `<div class="hoja">${htmlEtiqueta(datos)}${htmlEtiqueta(datos)}</div>`;
}

// Agranda el nombre del producto hasta donde quepa en su espacio. Si el nombre tiene
// varias palabras, exige mínimo 2 renglones (nombres cortos no quedan en una sola línea
// gigante); nombres largos se reducen hasta caber completos, sin cortarse.
function ajustarNombresProducto(raiz) {
  raiz.querySelectorAll('.corte-box').forEach(caja => {
    const nombre = caja.querySelector('.corte');
    const variasPalabras = /\s/.test(nombre.textContent.trim());
    let pt = 20;
    for (; pt > 8; pt -= 0.5) {
      nombre.style.fontSize = pt + 'pt';
      const pxLinea = pt * 96 / 72 * 1.05;
      const renglones = Math.round(nombre.getBoundingClientRect().height / pxLinea);
      const cabe = caja.scrollHeight <= caja.clientHeight + 0.5 &&
                   nombre.getBoundingClientRect().height <= caja.clientHeight - 2 &&
                   caja.scrollWidth <= caja.clientWidth + 0.5;
      if (cabe && (!variasPalabras || renglones >= 2)) break;
    }
    nombre.style.fontSize = pt + 'pt';
  });
}

document.getElementById('form-etiqueta').addEventListener('submit', e => {
  e.preventDefault();

  const empaque = document.getElementById('f-empaque').value;
  const diasVencimiento = document.getElementById('f-dias-vencimiento').value;
  const datos = {
    producto: resolverProducto(document.getElementById('f-producto').value),
    empaque: empaque,
    sacrificio: document.getElementById('f-sacrificio').value,
    vencimiento: sumarDiasISO(empaque, diasVencimiento),
    lote: document.getElementById('f-lote').value,
  };
  const cantidad = Math.max(1, parseInt(document.getElementById('f-cantidad').value, 10) || 1);

  guardarDatosDiarios();

  let html = '';
  for (let i = 0; i < cantidad; i++) html += htmlHoja(datos);

  const preview = document.getElementById('preview-scaled');
  preview.innerHTML = html;
  ajustarNombresProducto(preview);
  // Se copia el HTML ya ajustado, porque #printArea está oculto en pantalla y no se puede medir ahí.
  document.getElementById('printArea').innerHTML = preview.innerHTML;
});

document.getElementById('btn-imprimir').addEventListener('click', () => {
  if (!document.getElementById('printArea').innerHTML.trim()) {
    document.getElementById('form-etiqueta').requestSubmit();
  }
  setTimeout(() => window.print(), 50);
});

// ============ INICIO ============
async function iniciar() {
  productos = await cargarProductos();
  config = await cargarConfig();
  document.getElementById('c-sufijo').value = config.sufijo;
  renderTablaProductos();
  renderSelectProductos();
  cargarDatosDiarios();
}
iniciar();

// Refresca el catálogo cada 20s para ver cambios hechos desde otros equipos,
// sin pisar lo que la persona esté escribiendo en el formulario de producto.
setInterval(async () => {
  if (document.activeElement !== document.getElementById('c-sufijo')) {
    config = await cargarConfig();
  }
  if (editandoCodigo !== null) return;
  productos = await cargarProductos();
  renderTablaProductos(document.getElementById('buscar-producto').value);
  renderSelectProductos();
}, 20000);
