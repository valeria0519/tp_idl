// ============================================================
// CONFIRMACION.JS — StudyRoom FIUBA
// Muestra los detalles de la reserva recién creada
// y el historial de reservas activas del usuario.
// ============================================================

// ── RESERVAS PREVIAS (mock) ───────────────────────────────────
// En el proyecto real vendrían de GET /api/reservas?usuario=id
const RESERVAS_PREVIAS = [
{
id: 'RES-2026-0481',
sala: 'Sala A-201',
fecha: '09/06/2026',
hora: '10:00–12:00',
estado: 'confirmada',
},
{
id: 'RES-2026-0479',
sala: 'Sala C-305',
fecha: '08/06/2026',
hora: '14:00–16:00',
estado: 'confirmada',
},
];

// ── INICIALIZACIÓN ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
cargarDetalles();
renderHistorial();
});

// ── CARGAR DETALLES DE LA RESERVA ACTUAL ─────────────────────
// Lee los datos guardados en sessionStorage por reserva.js
// y los muestra en la card de confirmación.
function cargarDetalles() {
const container = document.getElementById('confirm-details');

// sessionStorage.getItem() recupera el string JSON guardado.
// JSON.parse() lo convierte de vuelta a un objeto JavaScript.
const raw = sessionStorage.getItem('reserva');

// Si no hay datos (el usuario entró directo a esta URL),
// mostramos datos de ejemplo para la demo.
const reserva = raw ? JSON.parse(raw) : {
id:       'RES-2026-0482',
sala:     'Lab Grupal B-104',
loc:      'Piso 1 · Ala Sur',
fecha:    '2026-06-09',
hora:     '14:00–16:00',
personas: 6,
motivo:   'TP Final Sistemas Operativos',
};

// Formatear fecha de YYYY-MM-DD a DD/MM/YYYY
let fechaFormateada = reserva.fecha;
if (reserva.fecha && reserva.fecha.includes('-')) {
const [yyyy, mm, dd] = reserva.fecha.split('-');
fechaFormateada = `${dd}/${mm}/${yyyy}`;
}

// Construir las filas del detalle con template literals
const filas = [
{ key: 'N° de reserva', val: reserva.id,       hl: false },
{ key: 'Sala',          val: reserva.sala,      hl: true  },
{ key: 'Ubicación',     val: reserva.loc || '—', hl: false },
{ key: 'Fecha',         val: fechaFormateada,   hl: false },
{ key: 'Horario',       val: reserva.hora,      hl: true  },
{ key: 'Personas',      val: reserva.personas,  hl: false },
{ key: 'Motivo',        val: reserva.motivo,    hl: false },
];

// map() transforma cada objeto de fila en HTML.
// join('') une el array de strings sin separador.
container.innerHTML = filas
.map(fila => `
    <div class="detail-row">
    <span class="detail-key">${fila.key}</span>
    <span class="detail-val ${fila.hl ? 'hl' : ''}">${fila.val}</span>
    </div>
`)
.join('');
}

// ── RENDERIZAR HISTORIAL ──────────────────────────────────────
// Muestra las reservas activas anteriores del usuario.
function renderHistorial() {
const lista = document.getElementById('historial-list');

if (RESERVAS_PREVIAS.length === 0) {
lista.innerHTML = `
    <div class="historial-item" style="justify-content:center;color:var(--gris-d);">
    No tenés reservas activas anteriores.
    </div>
`;
return;
}

// forEach para cada reserva anterior
RESERVAS_PREVIAS.forEach(function (res) {
const item = document.createElement('div');
item.className = 'historial-item';

// Badge de estado
let badgeClass = 'badge-ok';
if (res.estado === 'pendiente') badgeClass = 'badge-busy';

item.innerHTML = `
    <div class="hist-info">
    <span class="hist-sala">${res.sala}</span>
    <span class="hist-fecha">${res.fecha} · ${res.hora} · ID: ${res.id}</span>
    </div>
    <div class="hist-actions">
    <span class="badge ${badgeClass}">${res.estado}</span>
    <button class="btn-cancel-res" onclick="cancelarReserva('${res.id}', this)">
        Cancelar
    </button>
    </div>
`;

lista.appendChild(item);
});
}

// ── CANCELAR RESERVA ──────────────────────────────────────────
// En el proyecto real haría DELETE /api/reservas/:id
// Acá solo remueve la fila del DOM como demo.
function cancelarReserva(id, btn) {
// confirm() muestra un diálogo nativo de confirmación
const confirmar = confirm(`¿Cancelar la reserva ${id}?`);
if (!confirmar) return;

// closest() busca el ancestro más cercano que coincida con el selector
const item = btn.closest('.historial-item');
if (item) {
// Animar la salida antes de remover del DOM
item.style.transition = 'opacity 0.3s, transform 0.3s';
item.style.opacity    = '0';
item.style.transform  = 'translateX(-10px)';

// setTimeout espera a que termine la animación antes de remover
setTimeout(function () {
    item.remove();

    // Si no quedan reservas, mostrar mensaje vacío
    const lista = document.getElementById('historial-list');
    if (lista.children.length === 0) {
    lista.innerHTML = `
        <div class="historial-item" style="justify-content:center;color:var(--gris-d);">
        No tenés reservas activas.
        </div>
    `;
    }
}, 300);
}
}