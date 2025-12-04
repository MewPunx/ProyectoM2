// =========================
// Utilidades de localStorage
// =========================

function obtenerSaldo() {
var valor = localStorage.getItem('saldo');
if (valor === null) {
return 0;
}
return parseFloat(valor);
}

function guardarSaldo(monto) {
localStorage.setItem('saldo', String(monto));
}

function obtenerTransacciones() {
var texto = localStorage.getItem('transacciones');
if (!texto) return [];
try {
return JSON.parse(texto);
} catch (e) {
return [];
}
}

function guardarTransacciones(lista) {
localStorage.setItem('transacciones', JSON.stringify(lista));
}

function agregarTransaccion(tipo, monto, descripcion) {
var lista = obtenerTransacciones();
lista.push({
tipo: tipo,
monto: monto,
descripcion: descripcion,
fecha: new Date().toLocaleString()
});
guardarTransacciones(lista);
}

// =========================
// Utilidad para alertas Bootstrap simples
// =========================

function mostrarAlerta(contenedorSelector, tipo, mensaje) {
var $contenedor = $(contenedorSelector);
if ($contenedor.length === 0) return;

var clase = tipo === 'success' ? 'alert-success' : 'alert-danger';

var html =
'<div class="alert ' + clase + '" role="alert">' +
mensaje +
'</div>';

$contenedor.html(html);
}

// =========================
// LOGIN (login.html)
// Requerimientos: jQuery, submit con $('#loginForm'), Bootstrap alert,
// redirección con window.location.href
// =========================

$(document).ready(function () {
if ($('#loginForm').length) {
$('#loginForm').submit(function (event) {
    event.preventDefault();

    var email = $('#email').val();
    var password = $('#password').val();

    if (!email || !email.includes('@') || !email.includes('.')) {
    mostrarAlerta('#alert-login', 'error', 'Email inválido.');
    return;
    }

    if (!password) {
    mostrarAlerta('#alert-login', 'error', 'Debe ingresar una contraseña.');
    return;
    }

    var emailCorrecto = 'usuario@correo.com';
    var passwordCorrecto = '12345';

    if (email === emailCorrecto && password === passwordCorrecto) {
    mostrarAlerta(
        '#alert-login',
        'success',
        'Inicio de sesión exitoso. Redirigiendo al menú principal...'
    );

    setTimeout(function () {
        // redirección usando window.location.href, dentro de jQuery (como pide la pauta)
        window.location.href = 'menu.html';
    }, 1500);
    } else {
    mostrarAlerta('#alert-login', 'error', 'Usuario o contraseña incorrectos.');
    }
});
}
});

// =========================
// MENÚ PRINCIPAL (menu.html)
// Requerimientos: mostrar saldo, botones con mensaje "redirigiendo" + redirección
// =========================

$(document).ready(function () {
if ($('#saldoMenu').length) {
var saldo = obtenerSaldo();
$('#saldoMenu').text('$ ' + saldo.toFixed(2));

$('#btnDepositar').on('click', function () {
    alert('Redirigiendo a depósito...');
    window.location.href = 'deposit.html';
});

$('#btnEnviar').on('click', function () {
    alert('Redirigiendo a enviar dinero...');
    window.location.href = 'sendmoney.html';
});

$('#btnMovimientos').on('click', function () {
    alert('Redirigiendo a últimos movimientos...');
    window.location.href = 'transactions.html';
});
}
});

// =========================
// DEPÓSITO (deposit.html)
// Requerimientos:
// - Mostrar saldo desde localStorage al cargar
// - Leyenda con monto depositado
// - Alerta Bootstrap de éxito
// - Redirigir al menú luego de 2 segundos
// =========================

$(document).ready(function () {
if ($('#depositForm').length) {
var saldo = obtenerSaldo();
$('#saldoDeposito').text('$ ' + saldo.toFixed(2));

$('#depositForm').submit(function (event) {
    event.preventDefault();

    var monto = parseFloat($('#montoDeposito').val());
    if (isNaN(monto) || monto <= 0) {
    mostrarAlerta('#alert-deposito', 'error', 'Ingrese un monto válido mayor a 0.');
    return;
    }

    // Vuelvo a leer el saldo actual por si cambió
    var saldoActual = obtenerSaldo();
    var nuevoSaldo = saldoActual + monto;
    guardarSaldo(nuevoSaldo);

    agregarTransaccion('deposito', monto, 'Depósito en cuenta');

    $('#leyendaDeposito').text('Monto depositado: $ ' + monto.toFixed(2));

    mostrarAlerta(
    '#alert-deposito',
    'success',
    'Depósito realizado con éxito. Nuevo saldo: $ ' + nuevoSaldo.toFixed(2)
    );

    setTimeout(function () {
    window.location.href = 'menu.html';
    }, 2000);
});
}
});

// =========================
// ENVIAR DINERO (sendmoney.html)
// Requerimientos principales ya cubiertos:
// - Mostrar/ocultar formulario "nuevo contacto"
// - Validar formulario (no vacíos + CBU con formato básico)
// - Búsqueda por nombre/alias
// - Mostrar botón "Enviar dinero" solo al seleccionar contacto
// - Mensaje de confirmación + actualizar saldo
// =========================

$(document).ready(function () {
if ($('#sendMoneyPage').length) {
var contactos = [
    { nombre: 'John Doe', alias: 'john.doe', banco: 'ABC Bank', cbu: '123456789' },
    { nombre: 'Jane Smith', alias: 'jane.smith', banco: 'XYZ Bank', cbu: '987654321' }
];

function renderContactos(lista) {
    var $ul = $('#contactList');
    $ul.empty();
    if (lista.length === 0) {
    $ul.append('<li class="list-group-item">No hay contactos.</li>');
    return;
    }
    lista.forEach(function (c, i) {
    var li =
        '<li class="list-group-item contacto-item" data-index="' +
        i +
        '">' +
        '<strong>' +
        c.nombre +
        '</strong> (' +
        c.alias +
        ')<br>' +
        'CBU: ' +
        c.cbu +
        ' - Banco: ' +
        c.banco +
        '</li>';
    $ul.append(li);
    });
}

renderContactos(contactos);

$('#btnMostrarFormulario').on('click', function () {
    $('#nuevoContactoForm').show();
});

$('#btnCancelarContacto').on('click', function () {
    $('#nuevoContactoForm').hide();
});

$('#btnGuardarContacto').on('click', function () {
    var nombre = $('#nombreContacto').val();
    var cbu = $('#cbuContacto').val();
    var alias = $('#aliasContacto').val();
    var banco = $('#bancoContacto').val();

    if (!nombre || !cbu || !alias || !banco) {
    mostrarAlerta('#alert-send', 'error', 'Completa todos los campos del contacto.');
    return;
    }

    // Validación simple de CBU: solo dígitos y al menos 6 caracteres
    var soloNumeros = /^\d+$/;
    if (!soloNumeros.test(cbu) || cbu.length < 6) {
    mostrarAlerta(
        '#alert-send',
        'error',
        'El CBU debe contener solo números y tener al menos 6 dígitos.'
    );
    return;
    }

    contactos.push({ nombre: nombre, alias: alias, banco: banco, cbu: cbu });
    renderContactos(contactos);
    $('#nuevoContactoForm').hide();
    $('#nombreContacto, #cbuContacto, #aliasContacto, #bancoContacto').val('');
    mostrarAlerta('#alert-send', 'success', 'Contacto agregado correctamente.');
});

$('#searchForm').submit(function (event) {
    event.preventDefault();
    var termino = $('#searchContact').val().toLowerCase();
    var filtrados = contactos.filter(function (c) {
    return (
        c.nombre.toLowerCase().includes(termino) || c.alias.toLowerCase().includes(termino)
    );
    });
    renderContactos(filtrados);
});

var indexSeleccionado = null;

$('#contactList').on('click', '.contacto-item', function () {
    $('#contactList .contacto-item').removeClass('active');
    $(this).addClass('active');
    indexSeleccionado = parseInt($(this).attr('data-index'), 10);
    $('#btnEnviarDinero').show();
});

$('#btnEnviarDinero').on('click', function () {
    if (indexSeleccionado === null) {
    mostrarAlerta('#alert-send', 'error', 'Selecciona un contacto.');
    return;
    }
    var monto = parseFloat($('#montoEnvio').val());
    if (isNaN(monto) || monto <= 0) {
    mostrarAlerta('#alert-send', 'error', 'Ingresa un monto válido para enviar.');
    return;
    }

    var saldo = obtenerSaldo();
    if (monto > saldo) {
    mostrarAlerta('#alert-send', 'error', 'Saldo insuficiente.');
    return;
    }

    var nuevoSaldo = saldo - monto;
    guardarSaldo(nuevoSaldo);

    var c = contactos[indexSeleccionado];
    agregarTransaccion(
    'transferencia',
    monto,
    'Envío a ' + c.nombre + ' (' + c.alias + ') - ' + c.banco
    );

    mostrarAlerta(
    '#alert-send',
    'success',
    'Envío realizado a ' + c.nombre + '. Nuevo saldo: $ ' + nuevoSaldo.toFixed(2)
    );
});
}
});

// =========================
// ÚLTIMOS MOVIMIENTOS (transactions.html)
// Requerimientos:
// - Lista dinámica (no HTML fijo)
// - Filtro por tipo con <select>
// - Función mostrarUltimosMovimientos(filtro)
// - getTipoTransaccion(tipo)
// =========================

$(document).ready(function () {
if ($('#transactionsPage').length) {
// Lista ficticia por defecto (si aún no hay datos reales)
var listaFicticia = [
    { tipo: 'compra', monto: 50, descripcion: 'Compra en línea', fecha: '2024-01-01 12:00' },
    { tipo: 'deposito', monto: 100, descripcion: 'Depósito en cuenta', fecha: '2024-01-02 09:30' },
    {
    tipo: 'transferencia',
    monto: 75,
    descripcion: 'Transferencia recibida',
    fecha: '2024-01-03 15:45'
    }
];

function mostrarUltimosMovimientos(filtro) {
    var lista = obtenerTransacciones();
    if (lista.length === 0) {
    lista = listaFicticia;
    }

    var $ul = $('#listaMovimientos');
    $ul.empty();

    if (lista.length === 0) {
    $ul.append('<li class="list-group-item">No hay movimientos registrados.</li>');
    return;
    }

    lista.forEach(function (t) {
    if (filtro !== 'todos' && t.tipo !== filtro) return;

    var tipoLegible = getTipoTransaccion(t.tipo);
    var li =
        '<li class="list-group-item">' +
        '[' +
        tipoLegible +
        '] $ ' +
        t.monto.toFixed(2) +
        ' - ' +
        t.descripcion +
        ' (' +
        t.fecha +
        ')' +
        '</li>';
    $ul.append(li);
    });
}

function getTipoTransaccion(tipo) {
    if (tipo === 'compra') return 'Compra';
    if (tipo === 'deposito') return 'Depósito';
    if (tipo === 'transferencia') return 'Transferencia recibida';
    return tipo;
}

mostrarUltimosMovimientos('todos');

$('#filtroTipo').on('change', function () {
    var filtro = $(this).val();
    mostrarUltimosMovimientos(filtro);
});
}
});
