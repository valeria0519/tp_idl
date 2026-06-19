// ============================================================
// SALAS.JS — StudyRoom FIUBA
// Datos de salas, renderizado de cards y lógica de filtros.
// ============================================================

// ── DATOS DE SALAS ───────────────────────────────────────────
// Array de objetos — cada objeto representa una sala.
// En el proyecto real, estos datos vendrían del backend
// con fetch('/api/salas') y se procesarían igual.
const SALAS = [
{
id: 1,
nombre: 'Sala A-201',
ubicacion: 'Piso 2 · Ala Norte',
capacidad: 8,
estado: 'disponible',
equipamiento: ['Proyector', 'WiFi', 'Pizarrón'],
ocupada_hasta: null,
sugerida: false,
},
{
id: 2,
nombre: 'Lab Grupal B-104',
ubicacion: 'Piso 1 · Ala Sur',
capacidad: 12,
estado: 'disponible',
equipamiento: ['Pizarrón', 'WiFi', 'Mesas grupales'],
ocupada_hasta: null,
sugerida: true,   // marcada como sugerida
},
{
id: 3,
nombre: 'Sala Silenciosa C-305',
ubicacion: 'Piso 3 · Zona tranquila',
capacidad: 6,
estado: 'disponible',
equipamiento: ['WiFi', 'Sin ruido'],
ocupada_hasta: null,
sugerida: false,
},
{
id: 4,
nombre: 'Sala E-110',
ubicacion: 'Piso 1 · Centro',
capacidad: 10,
estado: 'ocupada',
equipamiento: ['PCs', 'WiFi'],
ocupada_hasta: '16:00',
sugerida: false,
},
{
id: 5,
nombre: 'Sala D-002',
ubicacion: 'Planta baja · Reuniones',
capacidad: 8,
estado: 'disponible',
equipamiento: ['Pantalla', 'WiFi', 'Sillas confortables'],
ocupada_hasta: null,
sugerida: false,
},
{
id: 6,
nombre: 'Sala F-201',
ubicacion: 'Piso 2 · Ala Oeste',
capacidad: 14,
estado: 'mantenimiento',
equipamiento: ['Proyector', 'PCs', 'WiFi'],
ocupada_hasta: null,
sugerida: false,
},
];

// ── INICIALIZACIÓN ───────────────────────────────────────────
// Se ejecuta cuando el DOM está completamente cargado.
// DOMContentLoaded es más rápido que window.onload (que espera
// que todas las imágenes también terminen de cargar).
document.addEventListener('DOMContentLoaded', function () {
setFechaHoy();
actualizarStats();
renderSalas(SALAS);
registrarFiltros();
});

// ── FECHA DE HOY ──────────────────────────────────────────────
// Obtiene la fecha actual y la muestra en el encabezado
// y setea el input de fecha con el día de hoy como valor.
function setFechaHoy() {
const hoy = new Date();

// toLocaleDateString con opciones formatea la fecha en español
const fechaTexto = hoy.toLocaleDateString('es-AR', {
weekday: 'long',
year: 'numeric',
month: 'long',
day: 'numeric',
});

document.getElementById('fecha-label').textContent =
'Hoy · ' + capitalizar(fechaTexto);

// Setear el input date con formato YYYY-MM-DD (requerido por HTML)
const yyyy = hoy.getFullYear();
const mm   = String(hoy.getMonth() + 1).padStart(2, '0'); // meses van de 0-11
const dd   = String(hoy.getDate()).padStart(2, '0');
document.getElementById('filtro-fecha').value = `${yyyy}-${mm}-${dd}`;
}

// ── ACTUALIZAR ESTADÍSTICAS ───────────────────────────────────
// Cuenta salas por estado y actualiza los números del header.
function actualizarStats(salas = SALAS) {
// filter() devuelve un nuevo array con los elementos que
// cumplen la condición. .length cuenta cuántos hay.
const libres = salas.filter(s => s.estado === 'disponible').length;
const ocupadas = salas.filter(s => s.estado === 'ocupada').length;
const mant = salas.filter(s => s.estado === 'mantenimiento').length;

document.getElementById('stat-libres').textContent   = libres;
document.getElementById('stat-ocupadas').textContent = ocupadas;
document.getElementById('stat-mant').textContent     = mant;
document.getElementById('stat-total').textContent    = salas.length;
}

// ── RENDERIZAR CARDS ──────────────────────────────────────────
// Recibe un array de salas y genera el HTML de las cards.
// innerHTML = '' limpia el grid antes de redibujar.
function renderSalas(salas) {
const grid      = document.getElementById('rooms-grid');
const emptyState = document.getElementById('empty-state');
const count     = document.getElementById('resultado-count');

grid.innerHTML = '';

// Si no hay resultados → mostrar estado vacío
if (salas.length === 0) {
emptyState.style.display = 'block';
grid.style.display = 'none';
count.textContent = '0 salas';
return;
}

emptyState.style.display = 'none';
grid.style.display = 'grid';
count.textContent = `${salas.length} sala${salas.length !== 1 ? 's' : ''}`;

// forEach itera sobre cada sala del array
salas.forEach(function (sala, index) {
const card = crearCard(sala, index);
grid.appendChild(card);
});
}

// ── CREAR UNA CARD ────────────────────────────────────────────
// Crea y devuelve un elemento DOM para cada sala.
// document.createElement() crea un elemento HTML sin mostrarlo.
// Se configuran clases, atributos y contenido antes de
// agregarlo al DOM con appendChild().
function crearCard(sala, index) {
const card = document.createElement('div');

// Clases dinámicas según el estado de la sala
let clases = 'room-card';
if (sala.sugerida) clases += ' sugerida';
if (sala.estado !== 'disponible') clases += ' unavailable';
card.className = clases;

// CSS custom property para escalonar la animación de entrada
// Cada card aparece 50ms después que la anterior → efecto cascada
card.style.setProperty('--delay-i', `${index * 0.05}s`);

// Badge de estado
let badgeClass = 'badge-ok';
let badgeTexto = 'Disponible';
if (sala.estado === 'ocupada') {
badgeClass = 'badge-busy';
badgeTexto = sala.ocupada_hasta ? `Libre a las ${sala.ocupada_hasta}` : 'Ocupada';
}
if (sala.estado === 'mantenimiento') {
badgeClass = 'badge-maint';
badgeTexto = 'Mantenimiento';
}

// Chips de equipamiento — join() une el array con comas
const chipsHTML = sala.equipamiento
.map(e => `<span class="chip">${e}</span>`)
.join('');  // .join('') une sin separador ya que los chips van pegados

// Template literal (backticks) permite HTML multilínea con variables
card.innerHTML = `
${sala.sugerida ? '<div class="room-tag-sugerida">⭐ Sugerida para tu grupo</div>' : ''}
<div class="room-card-top">
    <div>
    <div class="room-card-name">${sala.nombre}</div>
    <div class="room-card-loc">📍 ${sala.ubicacion}</div>
    </div>
    <span class="badge ${badgeClass}">${badgeTexto}</span>
</div>
<div class="room-card-chips">${chipsHTML}</div>
<div class="room-card-footer">
    <span class="room-cap-info">👥 Cap. ${sala.capacidad}</span>
    <a href="reserva.html?sala=${sala.id}" class="btn-reservar">
    ${sala.estado === 'disponible' ? 'Reservar →' : 'No disponible'}
    </a>
</div>
`;

// Click en la card (si está disponible) → ir a reserva
if (sala.estado === 'disponible') {
card.addEventListener('click', function (e) {
    // Evita navegar si el click fue directamente en el botón
    if (e.target.classList.contains('btn-reservar')) return;
    window.location.href = `reserva.html?sala=${sala.id}`;
});
}

return card;
}

// ── REGISTRAR FILTROS ─────────────────────────────────────────
// Escucha cambios en los inputs de filtro y vuelve a renderizar.
// 'input' y 'change' son eventos del DOM que se disparan
// cuando el valor de un elemento cambia.
function registrarFiltros() {
['filtro-fecha', 'filtro-hora', 'filtro-cap', 'filtro-estado'].forEach(id => {
document.getElementById(id).addEventListener('change', aplicarFiltros);
});
}

// ── APLICAR FILTROS ───────────────────────────────────────────
// Lee los valores de los filtros y filtra el array SALAS.
function aplicarFiltros() {
const capMin  = parseInt(document.getElementById('filtro-cap').value) || 0;
const estado  = document.getElementById('filtro-estado').value;

// filter() devuelve solo las salas que pasan todas las condiciones
let resultado = SALAS.filter(function (sala) {
// Filtro de capacidad mínima
if (sala.capacidad < capMin) return false;
// Filtro de estado
if (estado === 'disponible' && sala.estado !== 'disponible') return false;
return true;
});

actualizarStats(resultado);
renderSalas(resultado);
}

// ── RESET DE FILTROS ──────────────────────────────────────────
// Limpia todos los filtros y muestra todas las salas.
function resetFiltros() {
document.getElementById('filtro-hora').value   = '';
document.getElementById('filtro-cap').value    = '0';
document.getElementById('filtro-estado').value = 'todos';
actualizarStats(SALAS);
renderSalas(SALAS);
}

// ── UTILIDAD: CAPITALIZAR ─────────────────────────────────────
// Convierte la primera letra de un string a mayúscula.
function capitalizar(str) {
return str.charAt(0).toUpperCase() + str.slice(1);
}