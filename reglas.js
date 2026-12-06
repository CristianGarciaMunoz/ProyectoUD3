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
//   5 base del índice · 9 base del corazón (la usamos para saber el tamaño de la mano)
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

// ¿Pulgar hacia arriba? La punta del pulgar (4) tiene que estar más arriba que TODOS
// los puntos de los otros cuatro dedos (del 5 al 20), con un margen del 10 % del tamaño
// de la mano, y los cuatro dedos (puntas 8, 12, 16, 20 / nudillos 6, 10, 14, 18) doblados.
function pulgarArriba(puntos) {
  const margen = tamano(puntos) * 0.1;
  for (let i = 5; i <= 20; i++) {
    if (puntos[4].y > puntos[i].y - margen) return false;
  }
  return doblado(puntos, 8, 6) && doblado(puntos, 12, 10) && doblado(puntos, 16, 14) && doblado(puntos, 20, 18);
}

// Devuelve el NOMBRE del gesto que reconoces, o "ninguno".
function interpretar(puntos) {
  // PULGAR ARRIBA («Sí»): el pulgar es lo más alto de la mano y los otros cuatro dedos
  // están doblados (ver pulgarArriba y doblado). Va LO PRIMERO porque con la mano de lado
  // la punta del índice puede quedar un poco por encima de su nudillo y contarse como
  // «levantado», y entonces se confundiría con «solo índice».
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

// Cuántas veces se ha pedido ayuda en esta sesión (se ve en pantalla).
let avisosDeAyuda = 0;

// Qué pasa con cada gesto. Puedes usar mostrar(texto, color) y decir(frase).
const ACCIONES = {
  pulgar: () => {
    mostrar("👍 Sí", "#1B6E4F");
    decir("Sí");
  },
  "puño": () => {
    mostrar("✊ No", "#46546B");
    decir("No");
  },
  abierta: () => {
    avisosDeAyuda++;
    mostrar("✋ Necesito ayuda (aviso nº " + avisosDeAyuda + ")", "#C62828");
    decir("Necesito ayuda, por favor");
  },
  paz: () => {
    mostrar("✌️ Gracias", "#2E5597");
    decir("Gracias");
  },
  indice: () => {
    mostrar("☝️ Llama a mi familia", "#9A4A00");
    decir("Por favor, llama a mi familia");
  },
};
