// Paletas y tamaños de la app. Inspiradas en la señalética de emergencia:
// fondo frío y neutro, tinta azul marino y el rojo reservado SOLO para la alerta SOS.

const NORMAL = {
  fondo: "#E9EEF2",
  superficie: "#FFFFFF",
  tinta: "#14213D",
  suave: "#46546B",
  borde: "#C3CEDA",
  sos: "#C62828",
  ok: "#1B6E4F",
  aviso: "#9A4A00",
  neutro: "#2E5597",
  sobreColor: "#FFFFFF",
};

// Alto contraste: negro y amarillo, la combinación más legible para baja visión.
const CONTRASTE = {
  fondo: "#000000",
  superficie: "#000000",
  tinta: "#FFD60A",
  suave: "#FFFFFF",
  borde: "#FFD60A",
  sos: "#D50000",
  ok: "#00692E",
  aviso: "#8A4B00",
  neutro: "#1F3B73",
  sobreColor: "#FFFFFF",
};

export function crearTema(altoContraste, letraGrande = false) {
  const c = altoContraste ? CONTRASTE : NORMAL;
  // La letra crece en alto contraste y con «letra grande» (las dos juntas, un poco más).
  const escala = (altoContraste ? 1.25 : 1) * (letraGrande ? 1.25 : 1);
  return {
    altoContraste,
    c,
    letra: {
      titulo: Math.round(32 * escala),
      grande: Math.round(26 * escala),
      cuerpo: Math.round(18 * escala),
      pequena: Math.round(15 * escala),
    },
    tactil: 56, // altura mínima de los controles (≥ 48 dp)
  };
}

// Estilo extra para el Boton de taskflow-ui según el tema.
// En alto contraste: fondo negro con borde amarillo (el texto del Boton siempre es blanco).
export function estiloBoton(tema, activo = true) {
  const base = { minHeight: tema.tactil, justifyContent: "center" };
  if (!tema.altoContraste) return base;
  return {
    ...base,
    backgroundColor: "#000000",
    borderWidth: activo ? 4 : 2,
    borderColor: activo ? "#FFD60A" : "#FFFFFF",
  };
}
