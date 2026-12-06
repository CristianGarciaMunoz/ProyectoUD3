// reglas.js · TU PARTE. Aquí conviertes los puntos de la mano en gestos y los gestos en acciones.
// (No hace falta tocar index.html.)
//
// TEMA: «Mi voz en mis manos». Tablero de comunicación del Asistente SOS para personas
// que no pueden hablar: cada gesto se convierte en una frase que el móvil DICE en voz alta.

const TITULO = "Mi voz en mis manos · Asistente SOS";

// `puntos` son los 21 puntos de UNA mano. Cada punto tiene x e y (entre 0 y 1).
// OJO: la y crece HACIA ABAJO (arriba del todo es y = 0).
//
//   0 muñeca
//   4 punta del pulgar     8 punta del índice     12 punta del corazón
//   16 punta del anular    20 punta del meñique
//   nudillos (la articulación de en medio):  6 índice · 10 corazón · 14 anular · 18 meñique
//   2, 3 articulaciones del pulgar · 5 base del índice
//   9 base del corazón (la usamos para saber el tamaño de la mano)
//
// Todas las reglas suponen la mano con los dedos hacia ARRIBA.
// Marca «Mostrar el número de cada punto» en la página para verlos.

// Distancia entre dos puntos.
function distancia(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// ¿Está levantado un dedo? Sí si su punta está más arriba (y menor) que su nudillo.
function levantado(puntos, punta, nudillo) {
  return puntos[punta].y < puntos[nudillo].y;
}

// Cuántos dedos hay levantados (sin contar el pulgar).
function contarDedos(puntos) {
  let total = 0;
  if (levantado(puntos, 8, 6)) total++;
  if (levantado(puntos, 12, 10)) total++;
  if (levantado(puntos, 16, 14)) total++;
  if (levantado(puntos, 20, 18)) total++;
  return total;
}

// Tamaño de la mano: distancia de la muñeca (0) a la base del corazón (9).
// Sirve para que los márgenes funcionen igual con la mano cerca o lejos de la cámara.
function tamano(puntos) {
  return distancia(puntos[0], puntos[9]);
}

// ¿Está doblado un dedo? Con el pulgar arriba la mano está DE LADO y los dedos quedan
// en horizontal, así que «punta más arriba que el nudillo» no sirve. En su lugar miramos
// la distancia a la muñeca (0): si el dedo está doblado, su punta queda MÁS CERCA de la
// muñeca que su nudillo. Funciona igual se vea la palma o el dorso de la mano.
function doblado(puntos, punta, nudillo) {
  return distancia(puntos[punta], puntos[0]) < distancia(puntos[nudillo], puntos[0]);
}

// Cuántos de los cuatro dedos (índice, corazón, anular, meñique) están doblados.
function contarDoblados(puntos) {
  let total = 0;
  if (doblado(puntos, 8, 6)) total++;
  if (doblado(puntos, 12, 10)) total++;
  if (doblado(puntos, 16, 14)) total++;
  if (doblado(puntos, 20, 18)) total++;
  return total;
}

// ¿Pulgar hacia arriba? Tres condiciones:
// 1) El pulgar apunta hacia arriba: punta (4) sobre su articulación (3) y esta sobre la (2).
// 2) La punta del pulgar (4) está más arriba que las puntas y nudillos de los otros dedos
//    (6, 8, 10, 12, 14, 16, 18, 20). No se mira la base del índice (5) porque con la mano
//    de lado queda pegada al pulgar y hacía fallar el gesto.
// 3) Al menos 3 de los 4 dedos doblados: el índice muchas veces no se cierra del todo.
function pulgarArriba(puntos) {
  const apuntaArriba = puntos[4].y < puntos[3].y && puntos[3].y < puntos[2].y;
  if (!apuntaArriba) return false;
  const margen = tamano(puntos) * 0.05;
  for (const i of [6, 8, 10, 12, 14, 16, 18, 20]) {
    if (puntos[4].y > puntos[i].y - margen) return false;
  }
  return contarDoblados(puntos) >= 3;
}

// ¿Gesto de teléfono 🤙? Pulgar (4) y meñique (20) estirados, los otros tres doblados.
// - Meñique estirado: su punta (20) está MÁS LEJOS de la muñeca que su nudillo (18).
// - Índice, corazón y anular doblados (ver doblado).
// - Pulgar estirado: su punta (4) está lejos de la base del índice (5), a más del 60 % del
//   tamaño de la mano. En un puño el pulgar queda encima de los dedos, mucho más cerca.
function telefono(puntos) {
  const meniqueEstirado = !doblado(puntos, 20, 18);
  const tresDoblados = doblado(puntos, 8, 6) && doblado(puntos, 12, 10) && doblado(puntos, 16, 14);
  const pulgarEstirado = distancia(puntos[4], puntos[5]) > tamano(puntos) * 0.6;
  return meniqueEstirado && tresDoblados && pulgarEstirado;
}

// Devuelve el NOMBRE del gesto que reconoces, o "ninguno".
function interpretar(puntos) {
  // TELÉFONO 🤙 («Llama al 112»): ver la función telefono. Va antes que el pulgar arriba
  // porque en los dos el pulgar está estirado; aquí además el meñique está estirado.
  if (telefono(puntos)) return "telefono";

  // PULGAR ARRIBA («Sí»): ver pulgarArriba. Va antes de contar dedos porque con la mano
  // de lado la punta del índice puede quedar un poco por encima de su nudillo y contarse
  // como «levantado», y entonces se confundiría con «solo índice».
  if (pulgarArriba(puntos)) return "pulgar";

  const dedos = contarDedos(puntos);

  // PUÑO («No»): ninguna punta (8, 12, 16, 20) está más arriba que su nudillo (6, 10, 14, 18)
  // y el pulgar no sobresale por arriba.
  if (dedos === 0) return "puño";

  // MANO ABIERTA («Necesito ayuda»): las cuatro puntas están más arriba que sus nudillos.
  if (dedos === 4) return "abierta";

  // PAZ («Gracias»): índice (8 sobre 6) y corazón (12 sobre 10) arriba,
  // anular (16 bajo 14) y meñique (20 bajo 18) doblados.
  if (
    levantado(puntos, 8, 6) &&
    levantado(puntos, 12, 10) &&
    !levantado(puntos, 16, 14) &&
    !levantado(puntos, 20, 18)
  ) {
    return "paz";
  }

  // SOLO ÍNDICE («Llama a mi familia»): solo la punta del índice (8) está sobre su nudillo (6);
  // corazón, anular y meñique doblados (dedos === 1 y ese dedo es el índice).
  if (dedos === 1 && levantado(puntos, 8, 6)) return "indice";

  return "ninguno";
}

// Cuántas veces seguidas se ha pedido ayuda. Al llegar a AVISOS_PARA_112, se llama al 112.
let avisosDeAyuda = 0;
const AVISOS_PARA_112 = 3;

// ¿Está la web dentro de la app (pestaña Gestos)? Entonces la app ya contesta en voz alta
// y abre el teléfono; la web solo dice su frase para que no se oigan dos respuestas.
const dentroDeLaApp = () => Boolean(window.ReactNativeWebView);

// Dice la frase del gesto y, después, el asistente CONTESTA (igual que en la app).
// La respuesta espera a que termine la frase: unos 80 ms por letra, mínimo 1,2 s.
function conversar(texto, color, frase, respuesta, alTerminar) {
  mostrar(texto + "  →  " + respuesta, color);
  decir(frase);
  if (dentroDeLaApp()) return;
  const espera = Math.max(1200, frase.length * 80);
  setTimeout(() => {
    decir(respuesta);
    if (alTerminar) alTerminar();
  }, espera);
}

// Llamar al 112: en el navegador abre el teléfono con el 112 marcado (la llamada la
// confirma la persona). Dentro de la app no hace falta: la app lo abre ella misma.
function llamar112(texto) {
  avisosDeAyuda = 0;
  conversar(texto, "#C62828", "Llama al uno uno dos, por favor", "Abriendo el teléfono con el 112", () =>
    setTimeout(() => (window.location.href = "tel:112"), 1500)
  );
}

// Qué pasa con cada gesto. Puedes usar mostrar(texto, color) y decir(frase).
const ACCIONES = {
  pulgar: () => conversar("👍 Sí", "#1B6E4F", "Sí", "Entendido, has dicho que sí"),
  "puño": () => conversar("✊ No", "#46546B", "No", "Vale, has dicho que no"),
  abierta: () => {
    avisosDeAyuda++;
    if (avisosDeAyuda >= AVISOS_PARA_112) return llamar112("✋ Necesito ayuda (3.er aviso)"); // tercer aviso: 112
    conversar(
      "✋ Necesito ayuda (aviso " + avisosDeAyuda + " de " + AVISOS_PARA_112 + ")",
      "#C62828",
      "Necesito ayuda, por favor",
      "Tranquilo, estoy avisando para que te ayuden"
    );
  },
  paz: () => conversar("✌️ Gracias", "#2E5597", "Gracias", "¡De nada! Para eso estoy"),
  indice: () => conversar("☝️ Llama a mi familia", "#9A4A00", "Por favor, llama a mi familia", "De acuerdo, aviso a tu familia"),
  telefono: () => llamar112("🤙 Llama al 112"),
};
