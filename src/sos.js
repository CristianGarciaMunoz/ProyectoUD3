import { Vibration } from "react-native";

// Vibra con el código Morse de SOS: · · ·  – – –  · · ·
// (pausa, vibración, pausa, vibración… en milisegundos)
const PATRON_SOS = [0, 150, 100, 150, 100, 150, 250, 450, 100, 450, 100, 450, 250, 150, 100, 150, 100, 150];

export function vibrarSOS() {
  Vibration.vibrate(PATRON_SOS);
}
