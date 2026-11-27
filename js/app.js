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

function renderSelectProductos() {
  const datalist = document.getElementById('productos-list');
  datalist.innerHTML = '';
  productos
    .slice()
    .sort((a, b) => a.codigo - b.codigo || a.nombre.localeCompare(b.nombre))
    .forEach(p => {
      const opt = document.createElement('option');
      opt.value = `${p.codigo} - ${p.nombre}`;
      datalist.appendChild(opt);
    });
}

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
          <span class="corte">${datos.producto}</span>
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

// Agranda el nombre del producto hasta donde quepa en su espacio (nombres cortos
// quedan muy grandes, nombres largos se reducen hasta caber).
function ajustarNombresProducto(raiz) {
  raiz.querySelectorAll('.corte-box').forEach(caja => {
    const nombre = caja.querySelector('.corte');
    let pt = 20;
    nombre.style.fontSize = pt + 'pt';
    while (pt > 8 && caja.scrollHeight > caja.clientHeight + 1) {
      pt -= 0.5;
      nombre.style.fontSize = pt + 'pt';
    }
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
  renderTablaProductos();
  renderSelectProductos();
  cargarDatosDiarios();
}
iniciar();

// Refresca el catálogo cada 20s para ver cambios hechos desde otros equipos,
// sin pisar lo que la persona esté escribiendo en el formulario de producto.
setInterval(async () => {
  if (editandoCodigo !== null) return;
  productos = await cargarProductos();
  renderTablaProductos(document.getElementById('buscar-producto').value);
  renderSelectProductos();
}, 20000);
