const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function preguntar(texto) {
    return new Promise(resolve => {
        rl.question(texto, resp => resolve(resp));
    });
}

let libros = [];

async function agregarLibro() {
    console.log("\n--- Agregar Libro ---");

    let titulo = (await preguntar("Titulo: ")).trim();
    while (titulo === "") {
        console.log("El titulo no puede estar vacio.");
        titulo = (await preguntar("Titulo: ")).trim();
    }

    let autor = (await preguntar("Autor: ")).trim();
    let anio = parseInt(await preguntar("Año: "));
    while (isNaN(anio) || anio < 0) {
        console.log("Año inválido.");
        anio = parseInt(await preguntar("Año: "));
    }

    let genero = (await preguntar("Genero: ")).trim();

    libros.push({ titulo, autor, anio, genero });
    console.log("Libro agregado correctamente.");
}

async function buscarLibro() {
    console.log("\n--- Buscar Libro ---");

    let criterio = (await preguntar("Buscar por (titulo/autor): ")).toLowerCase();
    let valor = (await preguntar("Valor a buscar: ")).toLowerCase();

    let encontrados = libros.filter(l =>
        (criterio === "titulo" && l.titulo.toLowerCase().includes(valor)) ||
        (criterio === "autor" && l.autor.toLowerCase().includes(valor))
    );

    if (encontrados.length === 0) {
        console.log("No se encontraron libros.");
    } else {
        console.log("Libros encontrados:");
        encontrados.forEach(l =>
            console.log(`- ${l.titulo} (${l.autor}, ${l.anio})`)
        );
    }
}

async function listarLibros() {
    console.log("\n--- Listar Libros ---");

    if (libros.length === 0) {
        console.log("No hay libros registrados.");
        return;
    }

    let opt = (await preguntar("¿Filtrar por género? (si/no): ")).toLowerCase();

    if (opt === "si") {
        let genero = (await preguntar("Genero: ")).toLowerCase();
        let filtrados = libros.filter(l => l.genero.toLowerCase() === genero);

        if (filtrados.length === 0) {
            console.log("No hay libros de ese género.");
        } else {
            filtrados.forEach(l =>
                console.log(`- ${l.titulo} (${l.autor}, ${l.anio}) [${l.genero}]`)
            );
        }
    } else {
        libros.forEach(l =>
            console.log(`- ${l.titulo} (${l.autor}, ${l.anio}) [${l.genero}]`)
        );
    }
}

async function eliminarLibro() {
    console.log("\n--- Eliminar Libro ---");

    let titulo = (await preguntar("Titulo a eliminar: ")).toLowerCase();
    let index = libros.findIndex(l => l.titulo.toLowerCase() === titulo);

    if (index === -1) {
        console.log("Libro no encontrado.");
    } else {
        libros.splice(index, 1);
        console.log("Libro eliminado.");
    }
}

async function estadisticas() {
    console.log("\n--- Estadísticas ---");

    if (libros.length === 0) {
        console.log("No hay libros registrados.");
        return;
    }

    let masAntiguo = libros.reduce((a, b) => a.anio < b.anio ? a : b);
    let masReciente = libros.reduce((a, b) => a.anio > b.anio ? a : b);
    let generos = [...new Set(libros.map(l => l.genero))];

    console.log(`Total de libros: ${libros.length}`);
    console.log(`Libro más antiguo: ${masAntiguo.titulo} (${masAntiguo.anio})`);
    console.log(`Libro más reciente: ${masReciente.titulo} (${masReciente.anio})`);
    console.log(`Géneros disponibles: ${generos.join(", ")}`);
}

async function menu() {
    let opcion;

    do {
        console.log(`
=========================
   GESTOR DE BIBLIOTECA
=========================
1. Agregar libro
2. Buscar libro
3. Listar libros
4. Eliminar libro
5. Estadísticas
6. Salir
`);

    opcion = await preguntar("Elige una opción: ");

    switch (opcion) {
        case "1": await agregarLibro(); break;
        case "2": await buscarLibro(); break;
        case "3": await listarLibros(); break;
        case "4": await eliminarLibro(); break;
        case "5": await estadisticas(); break;
        case "6": console.log("Saliendo..."); break;
        default: console.log("Opción inválida.");
        }

    } while (opcion !== "6");

    rl.close();
}

menu();
