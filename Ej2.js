const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function preguntar(texto) {
  return new Promise(resolve => rl.question(texto, ans => resolve(ans)));
}

function pedirNumero(texto, validar = v => true, msgError = "Valor inválido.") {
  return (async () => {
    let n;
    do {
      const resp = (await preguntar(texto)).trim();
      n = Number(resp);
      if (!isFinite(n) || !validar(n)) {
        console.log(msgError);
        n = NaN;
      }
    } while (isNaN(n));
    return n;
  })();
}

async function interesSimpleFlow() {
  console.log("\n--- Interés simple ---");
  const C = await pedirNumero("Capital inicial: ", v => v >= 0, "Ingresa capital >= 0.");
  const tasa = await pedirNumero("Tasa anual (%) : ", v => v >= 0, "Tasa inválida.");
  const años = await pedirNumero("Tiempo (años): ", v => v >= 0, "Años inválidos.");
  const interes = C * (tasa / 100) * años;
  const monto = C + interes;
  console.log(`Interés: ${interes.toFixed(2)} | Monto final: ${monto.toFixed(2)}`);
  return { interes, monto };
}

async function interesCompuestoFlow() {
  console.log("\n--- Interés compuesto ---");
  const C = await pedirNumero("Capital inicial: ", v => v >= 0, "Capital inválido.");
  const tasaAnual = await pedirNumero("Tasa anual (%) : ", v => v >= 0, "Tasa inválida.");
  const periodos = await pedirNumero("Períodos por año: ", v => v > 0 && Number.isInteger(v), "Debe ser entero > 0.");
  const años = await pedirNumero("Años: ", v => v >= 0, "Años inválidos.");
  const r = tasaAnual / 100;
  const monto = C * Math.pow(1 + r / periodos, periodos * años);
  console.log(`Monto final: ${monto.toFixed(2)}`);
  return monto;
}

async function tablaAmortizacionFlow() {
  console.log("\n--- Tabla de Amortización (sistema francés) ---");
  const prestamo = await pedirNumero("Monto del préstamo: ", v => v > 0, "Debe ser > 0.");
  const tasaMensualPercent = await pedirNumero("Tasa mensual (%) : ", v => v >= 0, "Tasa inválida.");
  const n = await pedirNumero("Número de cuotas (meses): ", v => v > 0 && Number.isInteger(v), "Debe ser entero > 0.");
  const i = tasaMensualPercent / 100;

  let cuota = i === 0 ? prestamo / n : prestamo * (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
  cuota = Number(cuota.toFixed(10)); 

  let saldo = prestamo;
  let filas = [];
  let totalInteres = 0;
  let totalCapital = 0;

  console.log("\nMes | Interés | Capital | Cuota | Saldo");
  for (let mes = 1; mes <= n; mes++) {
    let interes = Number((saldo * i).toFixed(10));
    let capital = Number((cuota - interes).toFixed(10));
    if (mes === n) {
      capital = saldo;
      cuota = Number((interes + capital).toFixed(10));
    }
    saldo = Number((saldo - capital).toFixed(10));
    totalInteres += interes;
    totalCapital += capital;
    filas.push({ mes, interes, capital, cuota, saldo });
    console.log(`${mes} | ${interes.toFixed(2)} | ${capital.toFixed(2)} | ${cuota.toFixed(2)} | ${saldo.toFixed(2)}`);
  }

  const totalPagado = totalInteres + totalCapital;
  console.log(`\nTotal pagado: ${totalPagado.toFixed(2)} | Intereses pagados: ${totalInteres.toFixed(2)}`);
  return { filas, totalPagado, totalInteres };
}

async function ahorroProgresivoFlow() {
  console.log("\n--- Simulador de ahorro ---");
  const deposito = await pedirNumero("Ahorro mensual (depósito): ", v => v >= 0, "Valor >= 0.");
  const tasaAnual = await pedirNumero("Tasa anual (%) : ", v => v >= 0, "Tasa inválida.");
  const meses = await pedirNumero("Meses: ", v => v > 0 && Number.isInteger(v), "Debe ser entero > 0.");
  const rMensual = (tasaAnual / 100) / 12;

  let saldo = 0;
  let historial = [];
  console.log("\nMes | Deposito | Interés | Saldo");
  for (let m = 1; m <= meses; m++) {
    saldo = saldo + deposito;
    let interes = saldo * rMensual;
    saldo = saldo + interes;
    historial.push({ mes: m, deposito, interes, saldo });
    console.log(`${m} | ${deposito.toFixed(2)} | ${interes.toFixed(2)} | ${saldo.toFixed(2)}`);
  }
  console.log(`\nSaldo final: ${saldo.toFixed(2)}`);
  return { historial, saldoFinal: saldo };
}

async function comparadorFlow() {
  console.log("\n--- Comparador de escenarios ---");
  console.log("Para cada escenario elige: 1=Interés compuesto, 2=Ahorro progresivo, 3=Ingresar monto final manualmente");
  async function resolverEscenario(nro) {
    const tipo = await pedirNumero(`Tipo escenario ${nro} (1/2/3): `, v => [1,2,3].includes(v), "Elige 1,2 o 3.");
    if (tipo === 1) {
      console.log(`--- Escenario ${nro}: Interés compuesto ---`);
      return await interesCompuestoFlow();
    }
    if (tipo === 2) {
      console.log(`--- Escenario ${nro}: Ahorro progresivo ---`);
      const res = await ahorroProgresivoFlow();
      return res.saldoFinal;
    }
    return await pedirNumero(`Ingresa monto final para escenario ${nro}: `, v => true);
  }

  const val1 = await resolverEscenario(1);
  const val2 = await resolverEscenario(2);

  console.log(`\nResultado: Escenario 1 = ${Number(val1).toFixed(2)} | Escenario 2 = ${Number(val2).toFixed(2)}`);
  if (val1 > val2) console.log("Escenario 1 es más beneficioso (mayor monto).");
  else if (val2 > val1) console.log("Escenario 2 es más beneficioso (mayor monto).");
  else console.log("Ambos escenarios son equivalentes.");
  return { val1, val2 };
}

async function menu() {
  let opt;
  do {
    console.log(`
==============================
  CALCULADORA FINANCIERA
==============================
1. Interés simple
2. Interés compuesto
3. Tabla de amortización
4. Ahorro progresivo
5. Comparador de escenarios
6. Salir
`);
    opt = (await preguntar("Elige una opción: ")).trim();
    switch (opt) {
      case "1": await interesSimpleFlow(); break;
      case "2": await interesCompuestoFlow(); break;
      case "3": await tablaAmortizacionFlow(); break;
      case "4": await ahorroProgresivoFlow(); break;
      case "5": await comparadorFlow(); break;
      case "6": console.log("Saliendo..."); break;
      default: console.log("Opción inválida."); 
    }
  } while (opt !== "6");
  rl.close();
}

menu();
