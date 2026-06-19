// ============================================================
// ADMIN.JS — StudyRoom FIUBA
// Lógica del panel de administración:
// - Tabs de navegación
// - Renderizado de tablas (reservas, salas, mantenimientos)
// - Modal para crear/editar
// - Acciones (confirmar, cancelar, bloquear)
// - Toast de notificaciones
// ============================================================

// ── DATOS MOCK ───────────────────────────────────────────────
// En el proyecto real estos datos vendrían del backend:
// GET /api/reservas, GET /api/salas, GET /api/mantenimientos

let RESERVAS = [
{ id: 'RES-0482', estudiante: 'Valeria H.',  sala: 'Lab B-104',  fecha: '09/06/2026', hora: '14:00–16:00', personas: 6,  estado: 'pendiente'  },
{ id: 'RES-0481', estudiante: 'Marcos R.',   sala: 'Sala A-201', fecha: '09/06/2026', hora: '10:00–12:00', personas: 4,  estado: 'confirmada' },
{ id: 'RES-0480', estudiante: 'Lucía P.',    sala: 'Sala C-305', fecha: '09/06/2026', hora: '08:00–10:00', personas: 3,  estado: 'confirmada' },
{ id: 'RES-0479', estudiante: 'Juan M.',     sala: 'Sala E-110', fecha: '09/06/2026', hora: '14:00–16:00', personas: 8,  estado: 'confirmada' },
{ id: 'RES-0478', estudiante: 'Ana K.',      sala: 'Sala D-002', fecha: '10/06/2026', hora: '16:00–18:00', personas: 5,  estado: 'pendiente'  },
{ id: 'RES-0477', estudiante: 'Pedro G.',    sala: 'Lab B-104',  fecha: '08/06/2026', hora: '18:00–20:00', personas: 10, estado: 'finalizada' },
];

let SALAS = [
{ id: 1, nombre: 'Sala A-201',           ubicacion: 'Piso 2 · Ala Norte',        cap: 8,  equip: 'Proyector, WiFi',    estado: 'disponible'   },
{ id: 2, nombre: 'Lab Grupal B-104',     ubicacion: 'Piso 1 · Ala Sur',          cap: 12, equip: 'Pizarrón, WiFi',     estado: 'disponible'   },
{ id: 3, nombre: 'Sala Silenciosa C-305',ubicacion: 'Piso 3 · Zona tranquila',   cap: 6,  equip: 'WiFi',               estado: 'disponible'   },
{ id: 4, nombre: 'Sala E-110',           ubicacion: 'Piso 1 · Centro',           cap: 10, equip: 'PCs, WiFi',          estado: 'ocupada'      },
{ id: 5, nombre: 'Sala D-002',           ubicacion: 'Planta baja · Reuniones',   cap: 8,  equip: 'Pantalla, WiFi',     estado: 'disponible'   },
{ id: 6, nombre: 'Sala F-201',           ubicacion: 'Piso 2 · Ala Oeste',        cap: 14, equip: 'Proyector, PCs',     estado: 'mantenimiento'},
];

let MANTENIMIENTOS = [
{ id: 1, sala: 'Sala F-201', fecha: '09/06/2026', hora: '08:00–20:00', motivo: 'Revisión eléctrica', estado: 'activo'     },
{ id: 2, sala: 'Sala E-110', fecha: '12/06/2026', hora: '12:00–16:00', motivo: 'Cambio de PCs',      estado: 'programado' },
];

let USUARIOS = [
{ nombre: 'Valeria Huertas', email: 'v.huertas@fi.uba.ar',   rol: 'estudiante', reservas: 3, estado: 'activo' },
{ nombre: 'Marcos Rodríguez',email: 'm.rodriguez@fi.uba.ar',  rol: 'estudiante', reservas: 1, estado: 'activo' },
{ nombre: 'Lucía Pérez',     email: 'l.perez@fi.uba.ar',      rol: 'estudiante', reservas: 2, estado: 'activo' },
{ nombre: 'Juan Martínez',   email: 'j.martinez@fi.uba.ar',   rol: 'estudiante', reservas: 4, estado: 'activo' },
{ nombre: 'Ana Kovacs',      email: 'a.kovacs@fi.uba.ar',     rol: 'estudiante', reservas: 1, estado: 'activo' },
{ nombre: 'Admin FIUBA',     email: 'admin@fi.uba.ar',        rol: 'admin',      reservas: 0, estado: 'activo' },
];

// Tab actualmente visible
let tabActual = 'reservas';

// ── INICIALIZACIÓN ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
renderReservas(RESERVAS);
renderSalas(SALAS);
renderMantenimientos(MANTENIMIENTOS);
renderUsuarios(USUARIOS);
});

// ── NAVEGACIÓN ENTRE TABS ────────────────────────────────────
// Oculta todos los tabs y muestra solo el seleccionado.
// También actualiza el sidebar y el título de la página.
function showTab(tab) {
tabActual = tab;

// Ocultar todos los tabs — querySelectorAll devuelve todos
// los elementos que coinciden con el selector CSS.
document.querySelectorAll('.tab-content').forEach(function (el) {
el.classList.remove('active-tab-content');
});

// Desactivar todos los items del sidebar
document.querySelectorAll('.sidebar-item').forEach(function (el) {
el.classList.remove('si-active');
});

// Activar el tab y sidebar correspondiente
const tabEl = document.getElementById('tab-' + tab);
const sbEl  = document.getElementById('sb-'  + tab);
if (tabEl) tabEl.classList.add('active-tab-content');
if (sbEl)  sbEl.classList.add('si-active');

// Actualizar título y subtítulo del header
const titulos = {
reservas:      { title: 'Reservas',        sub: 'Gestión de reservas activas'         },
salas:         { title: 'Salas',            sub: 'Estado y configuración de salas'     },
mantenimiento: { title: 'Mantenimientos',   sub: 'Mantenimientos programados'          },
usuarios:      { title: 'Usuarios',         sub: 'Estudiantes y administradores'       },
};

const info = titulos[tab] || { title: tab, sub: '' };
document.getElementById('admin-page-title').textContent = info.title;
document.getElementById('admin-page-sub').textContent   = info.sub;

// Cambiar el botón de acción principal según el tab
const btn = document.getElementById('btn-accion-principal');
const acciones = {
reservas:      { texto: '+ Nueva reserva',    accion: "abrirModal('reserva')"      },
salas:         { texto: '+ Nueva sala',        accion: "abrirModal('sala')"         },
mantenimiento: { texto: '+ Programar',         accion: "abrirModal('mantenimiento')"},
usuarios:      { texto: '',                    accion: ''                            },
};
const acc = acciones[tab] || { texto: '', accion: '' };
btn.textContent = acc.texto;
btn.setAttribute('onclick', acc.accion);
btn.style.display = acc.texto ? 'inline-flex' : 'none';
}

// ── RENDER: TABLA DE RESERVAS ─────────────────────────────────
// Recibe un array de reservas y construye las filas de la tabla.
function renderReservas(reservas) {
const tbody = document.getElementById('tbody-reservas');
tbody.innerHTML = '';

if (reservas.length === 0) {
tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--gris-d);padding:2rem;">Sin reservas para mostrar</td></tr>`;
return;
}

reservas.forEach(function (res) {
// Determinar clase del badge según estado
const badgeClass = {
    pendiente:  'badge-busy',
    confirmada: 'badge-ok',
    finalizada: 'badge-maint',
    cancelada:  'badge-maint',
}[res.estado] || 'badge-ok';

// Los botones de acción cambian según el estado
let acciones = '';
if (res.estado === 'pendiente') {
    acciones = `
    <div class="action-group">
        <button class="action-btn approve" onclick="confirmarReserva('${res.id}')">Confirmar</button>
        <button class="action-btn danger"  onclick="cancelarReserva('${res.id}')">Cancelar</button>
    </div>`;
} else if (res.estado === 'confirmada') {
    acciones = `<button class="action-btn danger" onclick="cancelarReserva('${res.id}')">Cancelar</button>`;
} else {
    acciones = `<span style="color:var(--gris-d);font-size:11px;">—</span>`;
}

// Template literal para construir la fila HTML
const tr = document.createElement('tr');
tr.id = 'res-row-' + res.id;
tr.innerHTML = `
    <td class="mono">${res.id}</td>
    <td class="bold">${res.estudiante}</td>
    <td class="mono">${res.sala}</td>
    <td class="mono">${res.fecha}</td>
    <td class="mono">${res.hora}</td>
    <td>${res.personas}</td>
    <td><span class="badge ${badgeClass}">${res.estado}</span></td>
    <td>${acciones}</td>
`;
tbody.appendChild(tr);
});
}

// ── RENDER: TABLA DE SALAS ────────────────────────────────────
function renderSalas(salas) {
const tbody = document.getElementById('tbody-salas');
tbody.innerHTML = '';

salas.forEach(function (sala) {
const badgeClass = {
    disponible:    'badge-ok',
    ocupada:       'badge-busy',
    mantenimiento: 'badge-maint',
}[sala.estado] || 'badge-ok';

const tr = document.createElement('tr');
tr.innerHTML = `
    <td class="bold">${sala.nombre}</td>
    <td>${sala.ubicacion}</td>
    <td>${sala.cap}</td>
    <td class="mono" style="font-size:11px;">${sala.equip}</td>
    <td><span class="badge ${badgeClass}">${sala.estado}</span></td>
    <td>
    <div class="action-group">
        <button class="action-btn" onclick="editarSala(${sala.id})">Editar</button>
        <button class="action-btn danger" onclick="eliminarSala(${sala.id})">Eliminar</button>
    </div>
    </td>
`;
tbody.appendChild(tr);
});
}

// ── RENDER: TABLA DE MANTENIMIENTOS ──────────────────────────
function renderMantenimientos(mantenimientos) {
const tbody = document.getElementById('tbody-mant');
tbody.innerHTML = '';

if (mantenimientos.length === 0) {
tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--gris-d);padding:2rem;">Sin mantenimientos programados</td></tr>`;
return;
}

mantenimientos.forEach(function (mant) {
const badgeClass = mant.estado === 'activo' ? 'badge-maint' : 'badge-busy';
const tr = document.createElement('tr');
tr.innerHTML = `
    <td class="bold">${mant.sala}</td>
    <td class="mono">${mant.fecha}</td>
    <td class="mono">${mant.hora}</td>
    <td>${mant.motivo}</td>
    <td><span class="badge ${badgeClass}">${mant.estado}</span></td>
    <td>
    <button class="action-btn danger" onclick="eliminarMantenimiento(${mant.id})">Eliminar</button>
    </td>
`;
tbody.appendChild(tr);
});
}

// ── RENDER: TABLA DE USUARIOS ─────────────────────────────────
function renderUsuarios(usuarios) {
const tbody = document.getElementById('tbody-usuarios');
tbody.innerHTML = '';

usuarios.forEach(function (u) {
const rolBadge = u.rol === 'admin'
    ? `<span class="badge badge-busy">admin</span>`
    : `<span class="badge badge-ok">estudiante</span>`;

const tr = document.createElement('tr');
tr.innerHTML = `
    <td class="bold">${u.nombre}</td>
    <td class="mono">${u.email}</td>
    <td>${rolBadge}</td>
    <td>${u.reservas}</td>
    <td><span class="badge badge-ok">${u.estado}</span></td>
`;
tbody.appendChild(tr);
});
}

// ── FILTRAR RESERVAS ──────────────────────────────────────────
// Lee el valor del select de filtro y re-renderiza la tabla.
function filtrarReservas() {
const estado = document.getElementById('filtro-estado-res').value;
// filter() devuelve un nuevo array con los que cumplen la condición
const filtradas = estado === 'todos'
? RESERVAS
: RESERVAS.filter(r => r.estado === estado);
renderReservas(filtradas);
}

// ── ACCIONES: RESERVAS ────────────────────────────────────────

// Confirmar una reserva por ID — cambia su estado en el array
function confirmarReserva(id) {
// find() devuelve el primer elemento que cumple la condición
const res = RESERVAS.find(r => r.id === id);
if (!res) return;
res.estado = 'confirmada';
renderReservas(RESERVAS);
mostrarToast(`Reserva ${id} confirmada`, 'ok');
actualizarStatsPendientes();
}

// Cancelar una reserva
function cancelarReserva(id) {
if (!confirm(`¿Cancelar la reserva ${id}?`)) return;
const res = RESERVAS.find(r => r.id === id);
if (!res) return;
res.estado = 'cancelada';
renderReservas(RESERVAS);
mostrarToast(`Reserva ${id} cancelada`, 'warn');
actualizarStatsPendientes();
}

// Actualiza el número de pendientes en las stats
function actualizarStatsPendientes() {
const pendientes = RESERVAS.filter(r => r.estado === 'pendiente').length;
document.getElementById('as-pendientes').textContent = pendientes;
}

// ── ACCIONES: SALAS ───────────────────────────────────────────

function editarSala(id) {
const sala = SALAS.find(s => s.id === id);
if (!sala) return;
abrirModal('sala', sala);
}

function eliminarSala(id) {
if (!confirm('¿Eliminar esta sala? Esta acción no se puede deshacer.')) return;
// filter() crea un nuevo array excluyendo la sala eliminada
SALAS = SALAS.filter(s => s.id !== id);
renderSalas(SALAS);
document.getElementById('as-salas').textContent = SALAS.length;
mostrarToast('Sala eliminada', 'warn');
}

// ── ACCIONES: MANTENIMIENTOS ──────────────────────────────────

function eliminarMantenimiento(id) {
if (!confirm('¿Eliminar este mantenimiento?')) return;
MANTENIMIENTOS = MANTENIMIENTOS.filter(m => m.id !== id);
renderMantenimientos(MANTENIMIENTOS);
mostrarToast('Mantenimiento eliminado', 'ok');
}

// ── MODAL ─────────────────────────────────────────────────────
// Abre el modal con el formulario correspondiente al tipo.
// Si se pasa un objeto "data", es modo edición; sino, creación.
function abrirModal(tipo, data = null) {
const overlay = document.getElementById('modal-overlay');
const title   = document.getElementById('modal-title');
const body    = document.getElementById('modal-body');

// Determinar título y contenido según el tipo
if (tipo === 'sala') {
title.textContent = data ? 'Editar sala' : 'Nueva sala';
body.innerHTML = `
    <div class="modal-form-group">
    <label class="modal-label">Nombre de la sala</label>
    <input class="modal-input" id="m-nombre" type="text" placeholder="Ej: Sala G-301"
        value="${data ? data.nombre : ''}">
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Ubicación</label>
    <input class="modal-input" id="m-ubicacion" type="text" placeholder="Ej: Piso 3 · Ala Norte"
        value="${data ? data.ubicacion : ''}">
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Capacidad (personas)</label>
    <input class="modal-input" id="m-cap" type="number" min="1" max="50"
        value="${data ? data.cap : ''}">
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Equipamiento</label>
    <input class="modal-input" id="m-equip" type="text" placeholder="Ej: Proyector, WiFi, Pizarrón"
        value="${data ? data.equip : ''}">
    </div>
    <div class="modal-footer">
    <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    <button class="btn-primary" onclick="guardarSala(${data ? data.id : 'null'})">
        ${data ? 'Guardar cambios' : 'Crear sala'}
    </button>
    </div>
`;

} else if (tipo === 'mantenimiento') {
title.textContent = 'Programar mantenimiento';
body.innerHTML = `
    <div class="modal-form-group">
    <label class="modal-label">Sala</label>
    <select class="modal-input" id="m-sala-mant">
        ${SALAS.map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('')}
    </select>
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Fecha</label>
    <input class="modal-input" id="m-fecha-mant" type="date">
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Horario</label>
    <select class="modal-input" id="m-hora-mant">
        <option>08:00–12:00</option>
        <option>12:00–16:00</option>
        <option>16:00–20:00</option>
        <option>08:00–20:00</option>
    </select>
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Motivo</label>
    <input class="modal-input" id="m-motivo-mant" type="text" placeholder="Ej: Revisión eléctrica">
    </div>
    <div class="modal-footer">
    <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    <button class="btn-primary" onclick="guardarMantenimiento()">Programar</button>
    </div>
`;

} else if (tipo === 'reserva') {
title.textContent = 'Nueva reserva';
body.innerHTML = `
    <div class="modal-form-group">
    <label class="modal-label">Sala</label>
    <select class="modal-input" id="m-sala-res">
        ${SALAS.filter(s => s.estado === 'disponible').map(s => `<option value="${s.nombre}">${s.nombre}</option>`).join('')}
    </select>
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Estudiante (email)</label>
    <input class="modal-input" id="m-email-res" type="email" placeholder="nombre@fi.uba.ar">
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Fecha</label>
    <input class="modal-input" id="m-fecha-res" type="date">
    </div>
    <div class="modal-form-group">
    <label class="modal-label">Horario</label>
    <select class="modal-input" id="m-hora-res">
        <option>08:00–10:00</option>
        <option>10:00–12:00</option>
        <option>12:00–14:00</option>
        <option>14:00–16:00</option>
        <option>16:00–18:00</option>
        <option>18:00–20:00</option>
    </select>
    </div>
    <div class="modal-footer">
    <button class="btn-secondary" onclick="cerrarModal()">Cancelar</button>
    <button class="btn-primary" onclick="guardarReservaAdmin()">Crear reserva</button>
    </div>
`;
}

// Mostrar el modal
overlay.classList.add('modal-open');
}

// Cierra el modal removiendo la clase que lo muestra
function cerrarModal() {
document.getElementById('modal-overlay').classList.remove('modal-open');
}

// ── GUARDAR: SALA ─────────────────────────────────────────────
function guardarSala(idExistente) {
const nombre   = document.getElementById('m-nombre').value.trim();
const ubicacion= document.getElementById('m-ubicacion').value.trim();
const cap      = parseInt(document.getElementById('m-cap').value);
const equip    = document.getElementById('m-equip').value.trim();

if (!nombre || !ubicacion || !cap) {
mostrarToast('Completá todos los campos', 'err');
return;
}

if (idExistente) {
// Editar sala existente — find() por id y actualizar propiedades
const sala = SALAS.find(s => s.id === idExistente);
if (sala) { sala.nombre = nombre; sala.ubicacion = ubicacion; sala.cap = cap; sala.equip = equip; }
mostrarToast('Sala actualizada', 'ok');
} else {
// Crear nueva sala — Math.max() con spread para el nuevo id
const nuevoId = Math.max(...SALAS.map(s => s.id)) + 1;
SALAS.push({ id: nuevoId, nombre, ubicacion, cap, equip, estado: 'disponible' });
document.getElementById('as-salas').textContent = SALAS.length;
mostrarToast('Sala creada', 'ok');
}

renderSalas(SALAS);
cerrarModal();
}

// ── GUARDAR: MANTENIMIENTO ────────────────────────────────────
function guardarMantenimiento() {
const sala   = document.getElementById('m-sala-mant').value;
const fecha  = document.getElementById('m-fecha-mant').value;
const hora   = document.getElementById('m-hora-mant').value;
const motivo = document.getElementById('m-motivo-mant').value.trim();

if (!sala || !fecha || !motivo) {
mostrarToast('Completá todos los campos', 'err');
return;
}

// Formatear fecha de YYYY-MM-DD a DD/MM/YYYY
const [yyyy, mm, dd] = fecha.split('-');
const fechaStr = `${dd}/${mm}/${yyyy}`;

const nuevoId = MANTENIMIENTOS.length + 1;
MANTENIMIENTOS.push({ id: nuevoId, sala, fecha: fechaStr, hora, motivo, estado: 'programado' });

renderMantenimientos(MANTENIMIENTOS);
document.getElementById('as-mant').textContent = MANTENIMIENTOS.filter(m => m.estado === 'activo').length;
mostrarToast('Mantenimiento programado', 'ok');
cerrarModal();
}

// ── GUARDAR: RESERVA (admin) ──────────────────────────────────
function guardarReservaAdmin() {
const sala  = document.getElementById('m-sala-res').value;
const email = document.getElementById('m-email-res').value.trim();
const fecha = document.getElementById('m-fecha-res').value;
const hora  = document.getElementById('m-hora-res').value;

if (!sala || !email || !fecha) {
mostrarToast('Completá todos los campos', 'err');
return;
}

const [yyyy, mm, dd] = fecha.split('-');
const fechaStr = `${dd}/${mm}/${yyyy}`;
const nuevoId  = 'RES-' + String(Math.floor(Math.random() * 9000) + 1000);

RESERVAS.unshift({
id: nuevoId, estudiante: email,
sala, fecha: fechaStr, hora, personas: 1, estado: 'confirmada',
});

renderReservas(RESERVAS);
document.getElementById('as-reservas').textContent = RESERVAS.filter(r => r.estado !== 'cancelada').length;
mostrarToast('Reserva creada', 'ok');
cerrarModal();
}

// ── TOAST DE NOTIFICACIÓN ─────────────────────────────────────
// Muestra un mensaje temporal en la esquina inferior derecha.
// tipo: 'ok' | 'warn' | 'err'
function mostrarToast(mensaje, tipo = 'ok') {
const toast = document.getElementById('toast');

// Limpiar clases anteriores y aplicar la nueva
toast.className = 'toast toast-' + tipo;
toast.textContent = mensaje;

// Forzar reflow — necesario para que la animación reinicie
// aunque el toast ya esté visible de una notificación anterior
void toast.offsetWidth;

toast.classList.add('toast-show');

// setTimeout ejecuta la función después de 2500ms (2.5 segundos)
setTimeout(function () {
toast.classList.remove('toast-show');
}, 2500);
}

// ── CERRAR MODAL CON ESC ──────────────────────────────────────
document.addEventListener('keydown', function (e) {
if (e.key === 'Escape') cerrarModal();
});