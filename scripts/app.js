// Espera a que cargue todo el HTML
document.addEventListener("DOMContentLoaded", function () {

    class Reserva {
        constructor(servicio, sede, dia, horario, detalle) {
            this.servicio = servicio;
            this.sede = sede;
            this.dia = dia;
            this.horario = horario;
            this.detalle = detalle;
            this.estado = "Confirmada";
        }

        mostrarResumen() {
            return `Reserva de ${this.servicio} en la sede ${this.sede}, día ${this.dia}, horario ${this.horario}.`;
        }

        cancelar() {
            this.estado = "Cancelada";
        }
    }

    const reservas = [];

    const loginForm = document.getElementById("login-form");

    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const usuario = document.getElementById("usuario").value.trim();
        const password = document.getElementById("password").value.trim();
        const errorDiv = document.getElementById("login-error");

        errorDiv.style.display = "none";
        errorDiv.textContent = "";

        if (!/^\d{8}$/.test(usuario)) {
            mostrarError("El usuario debe tener exactamente 8 dígitos.");
            return;
        }

        if (password.length < 4) {
            mostrarError("La contraseña debe tener al menos 4 caracteres.");
            return;
        }

        document.getElementById("login-screen").style.display = "none";
        document.getElementById("main-app").style.display = "block";
    });

    function mostrarError(mensaje) {
        const errorDiv = document.getElementById("login-error");
        errorDiv.textContent = mensaje;
        errorDiv.style.display = "block";
    }

    const carousels = {};

    inicializarCarrusel("hero");
    inicializarCarrusel("features");

    function inicializarCarrusel(nombre) {
        const slides = document.querySelectorAll(
            `#${nombre}-slides .slide, #${nombre}-slides .feature-slide`
        );

        const dots = document.querySelectorAll(`#${nombre}-dots .dot`);

        carousels[nombre] = {
            currentSlide: 0,
            slides: slides,
            dots: dots
        };
    }

    function changeSlide(direction, carousel) {
        const datos = carousels[carousel];

        if (!datos || datos.slides.length === 0) {
            return;
        }

        let nuevoIndice = datos.currentSlide + direction;

        if (nuevoIndice < 0) {
            nuevoIndice = datos.slides.length - 1;
        }

        if (nuevoIndice >= datos.slides.length) {
            nuevoIndice = 0;
        }

        mostrarSlide(nuevoIndice, carousel);
    }

    function goToSlide(index, carousel) {
        mostrarSlide(index, carousel);
    }

    function mostrarSlide(index, carousel) {
        const datos = carousels[carousel];

        if (!datos || index < 0 || index >= datos.slides.length) {
            return;
        }

        datos.slides[datos.currentSlide].classList.remove("active");

        if (datos.dots[datos.currentSlide]) {
            datos.dots[datos.currentSlide].classList.remove("active");
        }

        datos.currentSlide = index;

        datos.slides[datos.currentSlide].classList.add("active");

        if (datos.dots[datos.currentSlide]) {
            datos.dots[datos.currentSlide].classList.add("active");
        }
    }

    window.changeSlide = changeSlide;
    window.goToSlide = goToSlide;

    // También permite usar botones con data-carousel
    document.querySelectorAll("[data-carousel][data-direction]").forEach(function (boton) {
        boton.addEventListener("click", function () {
            const carousel = boton.dataset.carousel;
            const direction = parseInt(boton.dataset.direction);
            changeSlide(direction, carousel);
        });
    });

    document.querySelectorAll("[data-carousel][data-slide]").forEach(function (boton) {
        boton.addEventListener("click", function () {
            const carousel = boton.dataset.carousel;
            const index = parseInt(boton.dataset.slide);
            goToSlide(index, carousel);
        });
    });

    document.querySelectorAll(".time-btn").forEach(function (button) {
        button.addEventListener("click", function () {
            selectTime(button);
        });
    });

    function selectTime(button) {
    const form = button.closest(".booking-form");

    // Si el botón ya estaba seleccionado, se cancela la selección
    if (button.classList.contains("active")) {
        button.classList.remove("active");
        return;
    }

    // Quita la selección de todos los horarios del mismo formulario
    const botones = form.querySelectorAll(".time-btn");

    botones.forEach(function (btn) {
        btn.classList.remove("active");
    });

    // Activa solo el horario seleccionado
    button.classList.add("active");
}

    window.selectTime = selectTime;


    document.querySelectorAll(".booking-form").forEach(function (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const servicio = obtenerServicio(form);
            const sede = obtenerValorPorLabel(form, "sede") || "No especificada";
            const dia = obtenerValorPorLabel(form, "día") || "Por confirmar";
            const horario = obtenerHorario(form);
            const detalle = obtenerDetalle(form);

            const tieneHorarios = form.querySelectorAll(".time-btn").length > 0;

            if (tieneHorarios && horario === "No seleccionado") {
                mostrarModalMensaje(
                    "Horario no seleccionado",
                    "Selecciona un horario antes de confirmar la reserva.",
                    "!"
                );
                return;
            }

            const nuevaReserva = new Reserva(servicio, sede, dia, horario, detalle);

            reservas.push(nuevaReserva);

            mostrarModal(nuevaReserva);
            mostrarReservas();
            form.reset();
            limpiarHorarios(form);
        });
    });

    function obtenerServicio(form) {
        if (form.dataset.servicio) {
            return form.dataset.servicio;
        }

        const tarjeta = form.closest(".booking-card");
        const titulo = tarjeta.querySelector(".booking-title");

        if (titulo) {
            return titulo.textContent.trim();
        }

        return "Servicio";
    }

    function obtenerValorPorLabel(form, textoLabel) {
        const grupos = form.querySelectorAll(".form-group");

        for (let grupo of grupos) {
            const label = grupo.querySelector("label");

            if (label && label.textContent.toLowerCase().includes(textoLabel)) {
                const campo = grupo.querySelector("select, input");

                if (campo) {
                    return campo.value;
                }
            }
        }

        return "";
    }

    function obtenerHorario(form) {
        const horarioSeleccionado = form.querySelector(".time-btn.active");

        if (horarioSeleccionado) {
            return horarioSeleccionado.textContent.trim();
        }

        return "No seleccionado";
    }

    function obtenerDetalle(form) {
        const radioSeleccionado = form.querySelector("input[type='radio']:checked");

        if (radioSeleccionado) {
            const label = radioSeleccionado.closest("label");

            if (label) {
                return label.textContent.replace(/\s+/g, " ").trim();
            }
        }

        return "Sin detalle adicional";
    }

    function limpiarHorarios(form) {
        const botones = form.querySelectorAll(".time-btn");

        botones.forEach(function (btn) {
            btn.classList.remove("active");
        });
    }

    function mostrarModal(reserva) {
        mostrarModalMensaje(
            "¡Reserva Exitosa!",
            "Tu reserva fue registrada correctamente.",
            "✓",
            reserva.mostrarResumen()
        );
    }

    function mostrarModalMensaje(titulo, mensaje, icono, resumenTexto = "") {
        const modal = document.getElementById("success-modal");
        const modalIcon = document.getElementById("modal-icon");
        const modalTitle = document.getElementById("modal-title");
        const modalMessage = document.getElementById("modal-message");
        const resumen = document.getElementById("modal-resumen");

        modalIcon.textContent = icono;
        modalTitle.textContent = titulo;
        modalMessage.textContent = mensaje;
        resumen.textContent = resumenTexto;

        if (icono === "✓") {
            modalIcon.classList.remove("modal-warning");
            modalIcon.classList.add("modal-success");
        } else {
            modalIcon.classList.remove("modal-success");
            modalIcon.classList.add("modal-warning");
        }

        modal.style.display = "flex";
    }

    function closeModal() {
        document.getElementById("success-modal").style.display = "none";
    }

    window.closeModal = closeModal;

    const btnCerrarModal = document.getElementById("btn-cerrar-modal");

    if (btnCerrarModal) {
        btnCerrarModal.addEventListener("click", closeModal);
    }

    const modal = document.getElementById("success-modal");

    modal.addEventListener("click", function (e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    function mostrarReservas() {
    const lista = document.getElementById("lista-reservas");

    if (!lista) {
        return;
    }

    lista.innerHTML = "";

    if (reservas.length === 0) {
        lista.innerHTML = "<p>No hay reservas registradas todavía.</p>";
        return;
    }

    reservas.forEach(function (reserva, index) {
        const item = document.createElement("article");
        item.classList.add("reserva-item");

        if (reserva.estado === "Cancelada") {
            item.classList.add("reserva-cancelada");
        }

        item.innerHTML = `
            <h3>Reserva ${index + 1}: ${reserva.servicio}</h3>
            <p><strong>Sede:</strong> ${reserva.sede}</p>
            <p><strong>Día:</strong> ${reserva.dia}</p>
            <p><strong>Horario:</strong> ${reserva.horario}</p>
            <p><strong>Detalle:</strong> ${reserva.detalle}</p>
            <p><strong>Estado:</strong> 
                <span class="${reserva.estado === "Confirmada" ? "estado-confirmada" : "estado-cancelada"}">
                    ${reserva.estado}
                </span>
            </p>

            ${
                reserva.estado === "Confirmada"
                ? `<button class="btn-cancelar-reserva" data-index="${index}">
                        Cancelar reserva
                   </button>`
                : `<button class="btn-cancelar-reserva" disabled>
                        Reserva cancelada
                   </button>`
            }
        `;

        lista.appendChild(item);
    });

    document.querySelectorAll(".btn-cancelar-reserva").forEach(function (boton) {
        boton.addEventListener("click", function () {
            const index = boton.dataset.index;
            cancelarReserva(index);
        });
    });
}
function cancelarReserva(index) {
    reservas[index].cancelar();

    mostrarReservas();

    mostrarModalMensaje(
        "Reserva cancelada",
        "La reserva fue cancelada correctamente.",
        "!"
    );
}
});