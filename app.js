// =========================================
//  TIENDA XP - Lógica de la tienda
//  (usa validaciones.js para el registro)
// =========================================

// ---------- Catálogo de productos ----------
const productos = [
    {
        nombre: "Audífonos Bluetooth",
        precio: 450,
        categoria: "Audio",
        imagen: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        nombre: "Teclado Gamer",
        precio: 650,
        categoria: "Computadora",
        imagen: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500"
    },
    {
        nombre: "Mouse Inalámbrico",
        precio: 300,
        categoria: "Computadora",
        imagen: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500"
    },
    {
        nombre: "Reloj Inteligente",
        precio: 850,
        categoria: "Wearables",
        imagen: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        nombre: "Parlante Bluetooth",
        precio: 550,
        categoria: "Audio",
        imagen: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500"
    },
    {
        nombre: "Cargador USB-C",
        precio: 250,
        categoria: "Accesorios",
        imagen: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500"
    }
];

// ---------- Reglas de la tienda ----------
const LIMITE_DESCUENTO = 1000;   // desde aquí hay descuento
const MONTO_DESCUENTO = 100;
const LIMITE_ENVIO_GRATIS = 1500; // desde aquí el envío es gratis
const COSTO_ENVIO = 100;

// ---------- Estado ----------
// El carrito guarda { indice, cantidad } de cada producto
let carrito = [];
let categoriaActiva = "Todos";
let textoBusqueda = "";

// ---------- Utilidades ----------
const $ = (id) => document.getElementById(id);
const dinero = (n) => "L " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function guardarCarrito() {
    try { localStorage.setItem("tiendaxp_carrito", JSON.stringify(carrito)); } catch (e) {}
}

function cargarCarrito() {
    try {
        const guardado = JSON.parse(localStorage.getItem("tiendaxp_carrito"));
        if (Array.isArray(guardado)) {
            carrito = guardado.filter(i => productos[i.indice] && i.cantidad > 0);
        }
    } catch (e) { carrito = []; }
}

let temporizadorAviso;
function avisar(texto) {
    const aviso = $("aviso");
    aviso.textContent = texto;
    aviso.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 1800);
}

// Cálculo de totales (mismas reglas de siempre)
function calcularResumen() {
    const subtotal = carrito.reduce(
        (suma, item) => suma + productos[item.indice].precio * item.cantidad, 0
    );
    const descuento = subtotal >= LIMITE_DESCUENTO ? MONTO_DESCUENTO : 0;
    const envio = subtotal === 0 ? 0 : (subtotal >= LIMITE_ENVIO_GRATIS ? 0 : COSTO_ENVIO);
    const total = subtotal - descuento + envio;
    return { subtotal, descuento, envio, total };
}

// ---------- Registro de usuario ----------
function registrar(evento) {
    evento.preventDefault();

    const campoCorreo = $("correo");
    const campoClave = $("contrasena");
    const mensaje = $("mensaje");

    campoCorreo.classList.remove("error");
    campoClave.classList.remove("error");
    mensaje.className = "mensaje";

    if (!validarCorreo(campoCorreo.value)) {
        mensaje.textContent = "Correo inválido";
        mensaje.classList.add("mal");
        campoCorreo.classList.add("error");
        return;
    }

    if (!validarContrasena(campoClave.value)) {
        mensaje.textContent = "La contraseña debe tener 8 caracteres";
        mensaje.classList.add("mal");
        campoClave.classList.add("error");
        return;
    }

    mensaje.textContent = "¡Registro exitoso!";
    mensaje.classList.add("ok");

    setTimeout(mostrarTienda, 900);
}

function mostrarTienda() {
    $("pantalla-ingreso").hidden = true;
    $("tienda").hidden = false;
    irA("catalogo");
}

function salir() {
    carrito = [];
    guardarCarrito();
    actualizarCarrito();
    $("tienda").hidden = true;
    $("pantalla-ingreso").hidden = false;
    $("form-registro").reset();
    $("mensaje").textContent = "";
}

// ---------- Pestañas ----------
function irA(vista) {
    ["catalogo", "carrito", "ayuda", "factura"].forEach(nombre => {
        $("vista-" + nombre).hidden = (nombre !== vista);
    });

    document.querySelectorAll(".pestana").forEach(boton => {
        boton.classList.toggle("activa", boton.dataset.ir === vista);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- Catálogo ----------
function dibujarFiltros() {
    const categorias = ["Todos", ...new Set(productos.map(p => p.categoria))];

    $("filtros").innerHTML = categorias.map(cat => `
        <button class="filtro ${cat === categoriaActiva ? "activo" : ""}" data-cat="${cat}">${cat}</button>
    `).join("");
}

function dibujarProductos() {
    const texto = textoBusqueda.trim().toLowerCase();

    const visibles = productos
        .map((producto, indice) => ({ producto, indice }))
        .filter(({ producto }) =>
            (categoriaActiva === "Todos" || producto.categoria === categoriaActiva) &&
            producto.nombre.toLowerCase().includes(texto)
        );

    $("productos").innerHTML = visibles.map(({ producto, indice }) => `
        <article class="producto">
            <span class="categoria-tag">${producto.categoria}</span>
            <img class="imagen-producto" src="${producto.imagen}" alt="${producto.nombre}" loading="lazy">
            <h3>${producto.nombre}</h3>
            <p class="precio">${dinero(producto.precio)}</p>
            <button class="btn btn-dorado" data-agregar="${indice}">Agregar al carrito</button>
        </article>
    `).join("");

    $("sin-resultados").hidden = visibles.length > 0;
}

// ---------- Carrito ----------
function agregarAlCarrito(indice) {
    const producto = productos[indice];
    if (!producto) return;

    const existente = carrito.find(item => item.indice === indice);
    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({ indice, cantidad: 1 });
    }

    actualizarCarrito();
    avisar("✓ " + producto.nombre + " agregado al carrito");
}

function cambiarCantidad(indice, cambio) {
    const item = carrito.find(i => i.indice === indice);
    if (!item) return;

    item.cantidad += cambio;
    if (item.cantidad <= 0) {
        eliminarDelCarrito(indice);
        return;
    }
    actualizarCarrito();
}

function eliminarDelCarrito(indice) {
    carrito = carrito.filter(item => item.indice !== indice);
    actualizarCarrito();
}

function vaciarCarrito() {
    if (carrito.length === 0) return;
    carrito = [];
    actualizarCarrito();
    avisar("Carrito vaciado");
}

function actualizarCarrito() {
    const lista = $("lista-carrito");
    const { subtotal, descuento, envio, total } = calcularResumen();

    // Contador de la pestaña
    const cantidadTotal = carrito.reduce((suma, item) => suma + item.cantidad, 0);
    $("contador").textContent = cantidadTotal;
    $("contador").hidden = cantidadTotal === 0;

    // Lista de productos
    $("carrito-vacio").hidden = carrito.length > 0;
    $("btn-finalizar").disabled = carrito.length === 0;
    $("btn-finalizar").style.opacity = carrito.length === 0 ? 0.5 : 1;

    lista.innerHTML = carrito.map(item => {
        const producto = productos[item.indice];
        return `
            <div class="item">
                <img src="${producto.imagen}" alt="${producto.nombre}">
                <div>
                    <div class="item-nombre">${producto.nombre}</div>
                    <div class="item-precio">${dinero(producto.precio)} c/u</div>
                    <div class="cantidad">
                        <button data-menos="${item.indice}" aria-label="Quitar uno">−</button>
                        <span>${item.cantidad}</span>
                        <button data-mas="${item.indice}" aria-label="Agregar uno">+</button>
                    </div>
                </div>
                <div class="item-subtotal">${dinero(producto.precio * item.cantidad)}</div>
                <button class="boton-eliminar" data-quitar="${item.indice}">Eliminar</button>
            </div>
        `;
    }).join("");

    // Resumen
    $("total").innerHTML = `
        <div><span>Subtotal</span><span>${dinero(subtotal)}</span></div>
        <div><span>Descuento</span><span>${descuento > 0 ? "− " : ""}${dinero(descuento)}</span></div>
        <div><span>Envío</span><span>${envio === 0 ? (subtotal === 0 ? dinero(0) : "Gratis") : dinero(envio)}</span></div>
        <div class="total-final"><span>Total</span><span>${dinero(total)}</span></div>
    `;

    // Barra de envío gratis
    const falta = LIMITE_ENVIO_GRATIS - subtotal;
    if (subtotal === 0) {
        $("texto-envio").textContent = "Agrega productos. Envío gratis desde " + dinero(LIMITE_ENVIO_GRATIS).replace(".00", "") + ".";
    } else if (falta > 0) {
        $("texto-envio").textContent = "Te faltan " + dinero(falta) + " para envío gratis 🚚";
    } else {
        $("texto-envio").textContent = "🎉 ¡Tienes envío gratis!";
    }
    $("relleno-envio").style.width = Math.min(100, (subtotal / LIMITE_ENVIO_GRATIS) * 100) + "%";

    guardarCarrito();
}

// ---------- Factura ----------
function finalizarCompra() {
    if (carrito.length === 0) {
        avisar("Tu carrito está vacío");
        return;
    }

    const { subtotal, descuento, envio, total } = calcularResumen();
    const fecha = new Date().toLocaleString("es-HN");

    $("factura").innerHTML = `
        <div class="fac-cabecera">
            <h2>TIENDA XP</h2>
            <p>FACTURA DE COMPRA</p>
        </div>

        <div class="fac-datos">
            <span><strong>Fecha:</strong> ${fecha}</span>
            <span><strong>Número de factura:</strong> ${Date.now()}</span>
        </div>

        <h3>Productos comprados</h3>

        <table class="factura-tabla">
            <tr>
                <th>Producto</th>
                <th class="der">Cant.</th>
                <th class="der">Precio</th>
                <th class="der">Importe</th>
            </tr>
            ${carrito.map(item => {
                const p = productos[item.indice];
                return `
                    <tr>
                        <td>${p.nombre}</td>
                        <td class="der">${item.cantidad}</td>
                        <td class="der">${dinero(p.precio)}</td>
                        <td class="der">${dinero(p.precio * item.cantidad)}</td>
                    </tr>
                `;
            }).join("")}
        </table>

        <div class="fac-resumen">
            <div><span>Subtotal</span><span>${dinero(subtotal)}</span></div>
            <div><span>Descuento</span><span>${dinero(descuento)}</span></div>
            <div><span>Envío</span><span>${envio === 0 ? "Gratis" : dinero(envio)}</span></div>
        </div>

        <div class="fac-total"><span>Total</span><span>${dinero(total)}</span></div>

        <p class="fac-gracias">¡Gracias por comprar en Tienda XP!</p>
    `;

    irA("factura");

    setTimeout(() => window.print(), 400);
}

function nuevaCompra() {
    carrito = [];
    actualizarCarrito();
    irA("catalogo");
}

// ---------- Eventos ----------
document.addEventListener("DOMContentLoaded", () => {

    cargarCarrito();

    $("form-registro").addEventListener("submit", registrar);

    $("ver-clave").addEventListener("click", () => {
        const campo = $("contrasena");
        campo.type = campo.type === "password" ? "text" : "password";
    });

    $("salir").addEventListener("click", salir);
    $("btn-finalizar").addEventListener("click", finalizarCompra);
    $("btn-vaciar").addEventListener("click", vaciarCarrito);
    $("btn-imprimir").addEventListener("click", () => window.print());
    $("btn-nueva").addEventListener("click", nuevaCompra);

    $("buscador").addEventListener("input", (e) => {
        textoBusqueda = e.target.value;
        dibujarProductos();
    });

    // Un solo "escuchador" para todos los botones dinámicos
    document.addEventListener("click", (e) => {
        const destino = e.target.closest("[data-ir]");
        if (destino) {
            e.preventDefault();
            irA(destino.dataset.ir);
            return;
        }

        const filtro = e.target.closest("[data-cat]");
        if (filtro) {
            categoriaActiva = filtro.dataset.cat;
            dibujarFiltros();
            dibujarProductos();
            return;
        }

        const agregar = e.target.closest("[data-agregar]");
        if (agregar) return agregarAlCarrito(Number(agregar.dataset.agregar));

        const mas = e.target.closest("[data-mas]");
        if (mas) return cambiarCantidad(Number(mas.dataset.mas), 1);

        const menos = e.target.closest("[data-menos]");
        if (menos) return cambiarCantidad(Number(menos.dataset.menos), -1);

        const quitar = e.target.closest("[data-quitar]");
        if (quitar) return eliminarDelCarrito(Number(quitar.dataset.quitar));
    });

    dibujarFiltros();
    dibujarProductos();
    actualizarCarrito();
});
