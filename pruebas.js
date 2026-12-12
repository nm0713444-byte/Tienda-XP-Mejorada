const assert = require('node:assert');
const {
    validarCorreo,
    validarContrasena
} = require('./validaciones');
const {calcularTotal, calcularDescuento, validarPrecio, calcularEnvio } = require('./carrito')

// Pruebas del correo
assert.strictEqual(validarCorreo('usuario@gmail.com'), true);
assert.strictEqual(validarCorreo('usuariogmail.com'), false);

// Pruebas del carrito
assert.strictEqual(
    calcularTotal([
        { nombre: "Audífonos", precio: 450 },
        { nombre: "Teclado", precio: 650 }
    ]),
    1100
);

assert.strictEqual(calcularTotal([]), 0);

// Pruebas de contraseña
assert.strictEqual(validarContrasena('12345678'), true);
assert.strictEqual(validarContrasena('1234'), false);

//Pruebas de descuento
assert.strictEqual(calcularDescuento(1000,10),900);

assert.strictEqual(calcularDescuento(1000,0),1000);

assert.strictEqual(calcularDescuento(1000,100),0);

//Pruebas de validacion de precios
assert.strictEqual(validarPrecio(100),true);
assert.strictEqual(validarPrecio(-5),false);
assert.strictEqual(validarPrecio(0),false);

//Preubas de envio

assert.strictEqual(calcularEnvio(1500),0);
assert.strictEqual(calcularEnvio(800),100);
assert.strictEqual(calcularEnvio(1000),100);

console.log('¡Todas las pruebas pasaron!');