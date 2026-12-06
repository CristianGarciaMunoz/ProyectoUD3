import { Linking, Platform } from "react-native";
import * as Location from "expo-location";
import * as Battery from "expo-battery";

// Funciones del móvil que usan las órdenes de voz. Devuelven el texto que se dirá.

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export function fechaDeHoy() {
  const hoy = new Date();
  return "Hoy es " + DIAS[hoy.getDay()] + ", " + hoy.getDate() + " de " + MESES[hoy.getMonth()];
}

export function horaActual() {
  const ahora = new Date();
  return "Son las " + ahora.getHours() + ":" + String(ahora.getMinutes()).padStart(2, "0");
}

export function llamar(telefono) {
  // Solo abre el marcador con el número puesto: la llamada la confirma la persona.
  return Linking.openURL("tel:" + telefono);
}

// Pide permiso y devuelve las coordenadas, o null si no hay permiso.
async function posicion() {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return null;
  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return coords;
}

export async function dondeEstoy() {
  const coords = await posicion();
  if (!coords) return "Necesito permiso de ubicación para saber dónde estás";
  const [direccion] = await Location.reverseGeocodeAsync(coords);
  if (!direccion) return "No he podido averiguar la dirección";
  const calle = [direccion.street, direccion.streetNumber].filter(Boolean).join(" ");
  const lugar = [calle || direccion.name, direccion.city].filter(Boolean).join(", ");
  return lugar ? "Estás en " + lugar : "No he podido averiguar la dirección";
}

export async function mandarUbicacion(telefono) {
  const coords = await posicion();
  if (!coords) return "Necesito permiso de ubicación para mandarla";
  const mapa = "https://maps.google.com/?q=" + coords.latitude.toFixed(5) + "," + coords.longitude.toFixed(5);
  const texto = encodeURIComponent("Necesito ayuda. Estoy aquí: " + mapa);
  // Android usa «?body=» y iOS «&body=». El mensaje lo envía la persona.
  const separador = Platform.OS === "ios" ? "&" : "?";
  await Linking.openURL("sms:" + telefono + separador + "body=" + texto);
  return "He preparado un mensaje con tu ubicación. Pulsa enviar";
}

export async function bateria() {
  const nivel = await Battery.getBatteryLevelAsync();
  if (nivel < 0) return "Este móvil no me deja saber la batería";
  const estado = await Battery.getBatteryStateAsync();
  const cargando = estado === Battery.BatteryState.CHARGING ? ", y se está cargando" : "";
  return "Te queda un " + Math.round(nivel * 100) + " por ciento de batería" + cargando;
}
