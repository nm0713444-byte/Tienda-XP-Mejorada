// Reglas de validación
const EXPRESION_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LONGITUD_MINIMA = 8;

// Validar correo electrónico
function validarCorreo(correo) {
    return EXPRESION_CORREO.test(correo);
}

// Validar contraseña
function validarContrasena(contrasena) {
    return typeof contrasena === 'string' &&
           contrasena.length >= LONGITUD_MINIMA;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        validarCorreo,
        validarContrasena
    };
}

if (typeof window !== "undefined") {
    window.validarCorreo = validarCorreo;
    window.validarContrasena = validarContrasena;
}
