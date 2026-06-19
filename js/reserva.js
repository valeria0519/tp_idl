// ============================================================
// RESERVA.JS — StudyRoom FIUBA
// Lógica del formulario de nueva reserva.
// ============================================================

// ── DATOS DE SALAS ───────────────────────────────────────────
// Objeto donde la clave es el id de la sala.
// En el proyecto real esto vendría de GET /api/salas/:id
const SALAS_DATA = {
1: { nombre: 'Sala A-201',          loc: 'Piso 2 · Ala Norte',        cap: 8  },
2: { nombre: 'Lab Grupal B-104',    loc: 'Piso 1 · Ala Sur',          cap: 12 },
3: { nombre: 'Sala Silenciosa C-305', loc: 'Piso 3 · Zona tranquila', cap: 6  },
5: { nombre: 'Sala D-002',          loc: 'Planta baja · Reuniones',   cap: 8  },
};

// Franjas horarias disponibles — algunas marcadas como ocupadas
const SLOTS = [
{ hora: '08:00–10:00', taken: true  },
{ hora: '10:00–12:00', taken: true  },
{ hora: '12:00–14:00', taken: false },
{ hora: '14:00–16:00', taken: false },
{ hora: '16:00–18:00', taken: false },
{ hora: '18:00–20:00', taken: false },
];

// Estado interno del formulario
let slotSeleccionado = '14:00–16:00';   // slot activo por defecto
let salaSeleccionada = 2;               // sala activa por defecto

// ── INICIALIZACIÓN ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
setFechaHoy();
renderSlots();
actualizarResumen();

// Seleccionar el slot por defecto visualmente
const slots = document.querySelectorAll('.time-slot');
slots.forEach(slot => {
if (slot.dataset.hora === slotSeleccionado) {
    slot.classList.add('selected');
    mostrarValHora(true);
}
});
});

// ── FECHA DE HOY ──────────────────────────────────────────────
function setFechaHoy() {
const hoy  = new Date();
const yyyy = hoy.getFullYear();
const mm   = String(hoy.getMonth() + 1).padStart(2, '0');
const dd   = String(hoy.getDate()).padStart(2, '0');
const input = document.getElementById('inp-fecha');
input.value = `${yyyy}-${mm}-${dd}`;
actualizarResumen();
}

// ── RENDERIZAR SLOTS DE HORARIO ───────────────────────────────
// Crea un botón por cada franja horaria.
// Los ocupados tienen clase "taken" y no son clickeables.
function renderSlots() {
const container = document.getElementById('time-slots');
container.innerHTML = '';

SLOTS.forEach(function (slot) {
const btn = document.createElement('button');
btn.className  = 'time-slot' + (slot.taken ? ' taken' : '');
btn.textContent = slot.hora;
// data-hora es un atributo personalizado para identificar el slot
btn.dataset.hora = slot.hora;

if (!slot.taken) {
    btn.addEventListener('click', function () {
    seleccionarSlot(slot.hora);
    });
}

container.appendChild(btn);
});
}

// ── SELECCIONAR SLOT ──────────────────────────────────────────
// Al elegir un horario, actualiza la clase "selected" y el resumen.
function seleccionarSlot(hora) {
slotSeleccionado = hora;

// Remover "selected" de todos los slots
document.querySelectorAll('.time-slot').forEach(btn => {
btn.classList.remove('selected');
});

// Agregar "selected" al elegido
document.querySelectorAll('.time-slot').forEach(btn => {
if (btn.dataset.hora === hora) {
    btn.classList.add('selected');
}
});

mostrarValHora(true);
actualizarResumen();
}

// ── CAMBIO DE SALA ────────────────────────────────────────────
function onSalaChange() {
const sel = document.getElementById('sel-sala');
salaSeleccionada = parseInt(sel.value) || null;
validarPersonas();
actualizarResumen();
}

// ── CAMBIO DE FECHA ───────────────────────────────────────────
function onFechaChange() {
actualizarResumen();
}

// ── VALIDAR PERSONAS ──────────────────────────────────────────
// Compara la cantidad ingresada con la capacidad de la sala.
function validarPersonas() {
const personas = parseInt(document.getElementById('inp-personas').value) || 0;
const sala     = SALAS_DATA[salaSeleccionada];
const valOk    = document.getElementById('val-cap');
const valErr   = document.getElementById('val-cap-error');

if (!sala) return;

if (personas > 0 && personas <= sala.cap) {
// Capacidad válida → mostrar mensaje verde
valOk.style.display  = 'flex';
valErr.style.display = 'none';
valOk.textContent = `✓ Capacidad válida · ${personas} personas en sala de ${sala.cap}`;
} else if (personas > sala.cap) {
// Capacidad excedida → mostrar advertencia naranja
valOk.style.display  = 'none';
valErr.style.display = 'flex';
valErr.textContent = `✗ La sala tiene capacidad para ${sala.cap} personas`;
} else {
valOk.style.display  = 'none';
valErr.style.display = 'none';
}

actualizarResumen();
}

// ── MOSTRAR VALIDACIÓN DE HORA ────────────────────────────────
function mostrarValHora(mostrar) {
const el = document.getElementById('val-hora');
el.style.display = mostrar ? 'flex' : 'none';
}

// ── ACTUALIZAR RESUMEN ────────────────────────────────────────
// Refleja en tiempo real los valores elegidos en el panel derecho.
function actualizarResumen() {
const sala     = SALAS_DATA[salaSeleccionada];
const fechaVal = document.getElementById('inp-fecha').value;
const personas = document.getElementById('inp-personas').value;

// Sala y ubicación
if (sala) {
document.getElementById('res-sala').textContent = sala.nombre;
document.getElementById('res-loc').textContent  = sala.loc;
}

// Fecha formateada
if (fechaVal) {
// El input date devuelve YYYY-MM-DD; lo convertimos a DD/MM/YYYY
const [yyyy, mm, dd] = fechaVal.split('-');
document.getElementById('res-fecha').textContent = `${dd}/${mm}/${yyyy}`;
}

// Horario seleccionado
document.getElementById('res-hora').textContent =
slotSeleccionado || '—';

// Personas
document.getElementById('res-per').textContent = personas || '—';
}

// ── CONFIRMAR RESERVA ─────────────────────────────────────────
// Valida todos los campos y redirige a la página de confirmación.
function confirmarReserva() {
const sala     = document.getElementById('sel-sala').value;
const fecha    = document.getElementById('inp-fecha').value;
const personas = parseInt(document.getElementById('inp-personas').value) || 0;
const motivo   = document.getElementById('inp-motivo').value.trim();
const errorEl  = document.getElementById('form-error');

// Validar campos obligatorios
if (!sala || !fecha || !slotSeleccionado || !motivo || personas < 1) {
errorEl.style.display = 'block';
errorEl.textContent   = '⚠ Completá todos los campos obligatorios.';
return;
}

// Validar capacidad
const salaData = SALAS_DATA[parseInt(sala)];
if (salaData && personas > salaData.cap) {
errorEl.style.display = 'block';
errorEl.textContent   = '⚠ La cantidad de personas supera la capacidad de la sala.';
return;
}

errorEl.style.display = 'none';

// Guardar datos en sessionStorage para mostrarlos en confirmación.
// sessionStorage persiste mientras la pestaña esté abierta.
sessionStorage.setItem('reserva', JSON.stringify({
sala:     salaData ? salaData.nombre : sala,
loc:      salaData ? salaData.loc : '',
fecha:    fecha,
hora:     slotSeleccionado,
personas: personas,
motivo:   motivo,
id:       'RES-2026-' + String(Math.floor(Math.random() * 9000) + 1000),
}));

// Redirigir a la página de confirmación
window.location.href = 'confirmacion.html';
}