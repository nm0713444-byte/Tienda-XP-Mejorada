function calcularTotal(carrito) {
    return carrito.reduce((total, producto) => {
        return total + producto.precio;
    }, 0);
}

function calcularDescuento(total, porcentaje) {
    const descuento = total * porcentaje / 100;
    return total - descuento;
}

function validarPrecio(precio){
    return precio > 0;
}

function calcularEnvio(total){
    if(total>1000){
        return 0;
    } else {
        return 100;
    }
}

module.exports = {
    calcularTotal,
    calcularDescuento,
    validarPrecio,
    calcularEnvio
};