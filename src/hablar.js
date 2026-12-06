import * as Speech from "expo-speech";

// Voz del asistente, compartida por toda la app para que «habla despacio» se note en
// todos los modos. 1 = velocidad normal.
export const VELOCIDAD_NORMAL = 1;
export const VELOCIDAD_DESPACIO = 0.7;

let velocidad = VELOCIDAD_NORMAL;

export function setVelocidad(nueva) {
  velocidad = nueva;
}

export function hablar(frase) {
  Speech.stop();
  Speech.speak(frase, { language: "es-ES", rate: velocidad });
}

export function callar() {
  Speech.stop();
}
