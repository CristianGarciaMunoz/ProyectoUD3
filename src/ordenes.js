// Reconocimiento de las órdenes de voz. Está separado de la pantalla (Voz.js) para que
// se vea claro QUÉ se entiende; Voz.js decide QUÉ HACER con cada orden.

// Órdenes que se muestran (y se leen con «qué puedo decir»).
export const ORDENES = [
  { orden: "qué puedo decir", efecto: "lee en voz alta todas las órdenes" },
  { orden: "repite", efecto: "vuelve a decir la última respuesta" },
  { orden: "calla", efecto: "corta la voz del móvil" },
  { orden: "activa contraste", efecto: "pantalla negra y amarilla con letra grande" },
  { orden: "desactiva contraste", efecto: "vuelve a los colores normales" },
  { orden: "letra grande", efecto: "agranda el texto de toda la app" },
  { orden: "letra normal", efecto: "vuelve al tamaño de texto normal" },
  { orden: "habla despacio", efecto: "el asistente habla más lento" },
  { orden: "habla normal", efecto: "el asistente vuelve a su velocidad" },
  { orden: "abre la lupa", efecto: "va al modo Cámara" },
  { orden: "abre movimiento", efecto: "va al modo Movimiento" },
  { orden: "qué hora es", efecto: "dice la hora" },
  { orden: "qué día es", efecto: "dice el día y la fecha" },
  { orden: "cuánta batería tengo", efecto: "dice el porcentaje de batería" },
  { orden: "dónde estoy", efecto: "dice la calle en la que estás" },
  { orden: "manda mi ubicación", efecto: "prepara un SMS a tu familia con tu ubicación" },
  { orden: "llama a mi familia", efecto: "abre el teléfono con el número de tu familia" },
  { orden: "llama al 112", efecto: "abre el teléfono con el 112 (tú confirmas la llamada)" },
  { orden: "pide ayuda", efecto: "lanza el aviso de ayuda" },
  { orden: "cancela ayuda", efecto: "quita el aviso de ayuda" },
];

// "  ¿Qué   DÍA es? " -> "que dia es": minúsculas, sin tildes, sin signos y sin espacios de más.
export function normalizar(texto) {
  return texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[¿?¡!.,;:]/g, "")
    .replace(/\s+/g, " ");
}

const tiene = (orden, ...frases) => frases.some((f) => orden.includes(f));

// Devuelve el nombre de la acción. EL ORDEN DE LAS COMPROBACIONES IMPORTA: cuando una
// orden contiene la palabra de otra, la más concreta va antes.
export function reconocerOrden(texto) {
  const o = normalizar(texto);

  if (o === "") return "vacia";
  if (tiene(o, "puedo decir", "que ordenes", "que sabes hacer")) return "lista";
  if (tiene(o, "repite", "otra vez")) return "repite";
  if (tiene(o, "calla", "silencio")) return "calla";

  // «desactiva» contiene «activa»: se comprueba ANTES para no confundirlas.
  if (o.includes("desactiva")) return "contrasteNo";
  if (o.includes("activa")) return "contrasteSi";

  if (tiene(o, "despacio", "mas lento")) return "vozDespacio";
  if (tiene(o, "habla normal", "velocidad normal", "mas rapido")) return "vozNormal";
  if (tiene(o, "letra normal", "letra pequena")) return "letraNormal";
  if (tiene(o, "letra grande", "agranda")) return "letraGrande";

  // «llama al 112» y «llama a mi familia» empiezan igual: se distinguen por el final.
  if (tiene(o, "112", "uno uno dos", "emergencia")) return "llama112";
  if (o.includes("familia")) return "llamaFamilia";

  // «manda mi ubicación» contiene «ubicación»: va antes que «dónde estoy / mi ubicación».
  if (o.includes("ubicacion") && tiene(o, "manda", "envia", "comparte")) return "mandaUbicacion";
  if (tiene(o, "donde estoy", "ubicacion")) return "dondeEstoy";
  if (o.includes("bateria")) return "bateria";

  if (tiene(o, "lupa", "camara")) return "abreCamara";
  if (tiene(o, "movimiento", "sensor")) return "abreMovimiento";

  if (/\bdia\b|fecha/.test(o)) return "dia";
  if (o.includes("hora")) return "hora";

  // «cancela ayuda» también contiene «ayuda»: por eso va antes que «pide ayuda».
  if (o.includes("cancela")) return "cancelaAyuda";
  if (o.includes("ayuda")) return "pideAyuda";

  return "desconocida";
}
