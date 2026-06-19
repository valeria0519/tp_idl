// ============================================================
// LOGIN.JS — StudyRoom FIUBA
// Maneja la selección de rol, validación y redirección.
// ============================================================

// Variable que guarda el rol actualmente seleccionado.
// "let" permite reasignarla cuando el usuario cambia de tab.
let currentRole = 'student';

/**
 * selectRole(role)
 * Cambia visualmente los tabs y el botón según el rol elegido.
 * Se llama desde el onclick de cada tab en el HTML.
 *
 * @param {string} role - 'student' o 'admin'
 */
function selectRole(role) {
  currentRole = role;

  // Referencias a los elementos del DOM
  const tabStudent = document.getElementById('tab-student');
  const tabAdmin   = document.getElementById('tab-admin');
  const btn        = document.getElementById('btn-login');
  const errorMsg   = document.getElementById('error-msg');

  if (role === 'student') {
    // Activar tab estudiante, desactivar admin
    tabStudent.className = 'role-tab active-student';
    tabAdmin.className   = 'role-tab';
    // Botón celeste para estudiante
    btn.className        = 'btn-login btn-student';
    btn.textContent      = 'Ingresar al sistema →';
  } else {
    // Activar tab admin, desactivar estudiante
    tabAdmin.className   = 'role-tab active-admin';
    tabStudent.className = 'role-tab';
    // Botón naranja para admin
    btn.className        = 'btn-login btn-admin-login';
    btn.textContent      = 'Ingresar como administrador →';
  }

  // Limpiar error al cambiar de rol
  errorMsg.classList.remove('show');
}

/**
 * handleLogin()
 * Valida los campos y redirige a la página correspondiente
 * según el rol seleccionado.
 */
function handleLogin() {
  const email    = document.getElementById('input-email').value.trim();
  const password = document.getElementById('input-password').value.trim();
  const errorMsg = document.getElementById('error-msg');

  // Validación: ambos campos deben estar completos
  if (!email || !password) {
    errorMsg.classList.add('show');
    return; // Detiene la ejecución si hay error
  }

  // Si la validación pasó, ocultamos el error
  errorMsg.classList.remove('show');

  // Redirigir según el rol
  // En el proyecto real, acá irías al backend con fetch/axios
  // para verificar credenciales antes de redirigir.
  if (currentRole === 'admin') {
    window.location.href = 'admin.html';
  } else {
    window.location.href = 'salas.html';
  }
}

// ── ENTER PARA ENVIAR ────────────────────────────────────────
// Escucha el evento keydown en todo el documento.
// Si la tecla presionada es Enter, llama a handleLogin().
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') handleLogin();
});