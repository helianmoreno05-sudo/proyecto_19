let api = "https://lemmy.world/api/v3/";

let carriles = document.getElementById("carriles");
let popup = document.getElementById("popup");
let inputNombre = document.getElementById("inputNombre");
let error = document.getElementById("error");

// lista de subreddits guardados
let lista = JSON.parse(localStorage.getItem("subreddits")) || [];

// mostrar los que ya estaban guardados
for (let i = 0; i < lista.length; i++) {
    crearCarril(lista[i]);
}

function guardar() {
    localStorage.setItem("subreddits", JSON.stringify(lista));
}

// abrir y cerrar el popup
document.getElementById("btnMas").addEventListener("click", function () {
    popup.classList.remove("oculto");
    inputNombre.value = "";
    error.textContent = "";
    inputNombre.focus();
});

document.getElementById("btnCerrar").addEventListener("click", function () {
    popup.classList.add("oculto");
});

document.getElementById("btnAgregar").addEventListener("click", agregar);

inputNombre.addEventListener("keydown", function (e) {
    if (e.key == "Enter") {
        agregar();
    }
});

function agregar() {
    let nombre = inputNombre.value.trim().toLowerCase();

    if (nombre == "") {
        error.textContent = "Escribe un nombre";
        return;
    }

    if (lista.includes(nombre)) {
        error.textContent = "Ese ya esta agregado";
        return;
    }

    error.textContent = "Buscando...";

    // verificar que exista
    fetch(api + "community?name=" + nombre)
        .then(function (respuesta) {
            if (!respuesta.ok) {
                throw new Error("no existe");
            }
            return respuesta.json();
        })
        .then(function () {
            lista.push(nombre);
            guardar();
            crearCarril(nombre);
            popup.classList.add("oculto");
        })
        .catch(function () {
            error.textContent = "Ese subreddit no existe o hubo un error";
        });
}

function crearCarril(nombre) {
    let carril = document.createElement("div");
    carril.className = "carril";

    carril.innerHTML = `
        <div class="carril-arriba">
            <h3>/r/${nombre}</h3>
            <button class="btn-menu">⋮</button>
            <div class="menu oculto">
                <button class="btn-refrescar">Refrescar</button>
                <button class="btn-borrar">Borrar</button>
            </div>
        </div>
        <div class="posts"></div>
    `;

    carriles.appendChild(carril);

    let menu = carril.querySelector(".menu");
    let posts = carril.querySelector(".posts");

    carril.querySelector(".btn-menu").addEventListener("click", function () {
        menu.classList.toggle("oculto");
    });

    carril.querySelector(".btn-refrescar").addEventListener("click", function () {
        menu.classList.add("oculto");
        cargarPosts(nombre, posts);
    });

    carril.querySelector(".btn-borrar").addEventListener("click", function () {
        carril.remove();
        lista = lista.filter(function (n) {
            return n != nombre;
        });
        guardar();
    });

    cargarPosts(nombre, posts);
}

function cargarPosts(nombre, posts) {
    posts.innerHTML = "<p class='cargando'>Cargando...</p>";

    fetch(api + "post/list?community_name=" + nombre + "&sort=Hot&limit=15")
        .then(function (respuesta) {
            return respuesta.json();
        })
        .then(function (datos) {
            posts.innerHTML = "";

            if (datos.posts.length == 0) {
                posts.innerHTML = "<p class='cargando'>No hay posts</p>";
                return;
            }

            for (let i = 0; i < datos.posts.length; i++) {
                let p = datos.posts[i];

                let div = document.createElement("div");
                div.className = "post";
                div.innerHTML = `
                    <div class="votos">^<br>${p.counts.score}</div>
                    <div>
                        <a href="${p.post.ap_id}" target="_blank">${p.post.name}</a>
                        <p class="autor">por ${p.creator.name}</p>
                    </div>
                `;
                posts.appendChild(div);
            }
        })
        .catch(function () {
            posts.innerHTML = "<p class='error'>Error al cargar los posts</p>";
        });
}
