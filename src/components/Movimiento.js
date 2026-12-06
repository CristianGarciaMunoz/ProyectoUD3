import { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Accelerometer } from "expo-sensors";
import * as Speech from "expo-speech";
import { Boton, Etiqueta } from "taskflow-ui";
import { estiloBoton } from "../theme";
import { vibrarSOS } from "../sos";

// Umbrales calibrados con MI móvil (ver informe, apartado 2). Unidades: g (1 g = gravedad).
// Medidas: quieto 1.00 · agitar suave ~1.20 · normal ~1.50 · fuerte ~2.00
//          inclinado |x| ~0.95 · recto x = 0.00
const UMBRAL_AGITADO = 1.4; // por encima del agitado suave (1.2) para no lanzar un SOS sin querer,
//                            pero por debajo del normal (1.5) para que pedir ayuda no cueste
const UMBRAL_INCLINADO = 0.6; // a medio camino entre recto (0) e inclinado (0.95)
const INTERVALO_MS = 100; // cada cuánto lee el sensor
const PAUSA_AVISO_MS = 4000; // para no repetir el aviso de voz sin parar

export default function Movimiento({ tema }) {
  const { c, letra } = tema;
  const [datos, setDatos] = useState({ x: 0, y: 0, z: 0 });
  const [activo, setActivo] = useState(false);
  const suscripcion = useRef(null);
  const ultimoAviso = useRef(0);

  function empezar() {
    Accelerometer.setUpdateInterval(INTERVALO_MS);
    suscripcion.current = Accelerometer.addListener(setDatos);
    setActivo(true);
  }

  function parar() {
    suscripcion.current?.remove(); // cancela la suscripción: el sensor deja de gastar batería
    suscripcion.current = null;
    setActivo(false);
    setDatos({ x: 0, y: 0, z: 0 });
  }

  // Si se cambia de modo sin pulsar «Parar», también se cancela la suscripción.
  useEffect(() => () => suscripcion.current?.remove(), []);

  // Los gestos NO se guardan en un estado: se calculan con los datos de cada lectura.
  const fuerza = Math.sqrt(datos.x ** 2 + datos.y ** 2 + datos.z ** 2);
  const agitado = activo && fuerza > UMBRAL_AGITADO;
  const inclinado = activo && !agitado && Math.abs(datos.x) > UMBRAL_INCLINADO;

  useEffect(() => {
    if (agitado && Date.now() - ultimoAviso.current > PAUSA_AVISO_MS) {
      ultimoAviso.current = Date.now();
      vibrarSOS();
      Speech.speak("Alerta SOS. Pidiendo ayuda", { language: "es-ES" });
    }
  }, [agitado]);

  let panel = { color: c.neutro, texto: activo ? "Agita para pedir ayuda o inclina para agrandar la letra" : "Pulsa Empezar para usar el sensor" };
  if (agitado) panel = { color: c.sos, texto: "¡Alerta SOS! Pidiendo ayuda…" };
  else if (inclinado) panel = { color: c.ok, texto: "Letra grande" };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <View
        style={[styles.panel, { backgroundColor: panel.color }, tema.altoContraste && styles.panelContraste]}
        accessibilityLiveRegion="assertive"
        accessible
        accessibilityLabel={panel.texto}
      >
        <Text style={[styles.panelTexto, { color: c.sobreColor, fontSize: inclinado ? letra.grande * 1.6 : letra.grande }]}>
          {panel.texto}
        </Text>
      </View>

      <View style={styles.fila}>
        <Etiqueta texto={activo ? "Sensor encendido" : "Sensor apagado"} tipo={activo ? "exito" : "info"} />
        {agitado && <Etiqueta texto="Agitado" tipo="error" />}
        {inclinado && <Etiqueta texto="Inclinado" tipo="aviso" />}
      </View>

      <Boton
        titulo={activo ? "Parar" : "Empezar"}
        variante={activo ? "peligro" : "primario"}
        onPress={activo ? parar : empezar}
        estilo={estiloBoton(tema)}
      />

      <View style={[styles.medidas, { borderColor: c.borde, backgroundColor: c.superficie }]}>
        <Text style={[styles.rotulo, { color: c.tinta, fontSize: letra.cuerpo }]}>Medidas del sensor (g)</Text>
        {["x", "y", "z"].map((eje) => (
          <Text key={eje} style={[styles.dato, { color: c.tinta, fontSize: letra.cuerpo }]}>
            {eje}: {datos[eje].toFixed(2)}
          </Text>
        ))}
        <Text style={[styles.fuerza, { color: c.tinta, fontSize: letra.grande }]}>Fuerza total: {fuerza.toFixed(2)}</Text>
        <Text style={{ color: c.suave, fontSize: letra.pequena }}>
          Umbrales: agitar por encima de {UMBRAL_AGITADO} g, inclinar con |x| mayor que {UMBRAL_INCLINADO}.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  panel: { borderRadius: 4, paddingVertical: 36, paddingHorizontal: 20, minHeight: 170, justifyContent: "center" },
  panelContraste: { borderWidth: 3, borderColor: "#FFD60A" },
  panelTexto: { fontWeight: "800" },
  fila: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  medidas: { borderWidth: 1, borderRadius: 8, padding: 16, gap: 4 },
  rotulo: { fontWeight: "800", marginBottom: 4 },
  dato: { fontVariant: ["tabular-nums"] },
  fuerza: { fontWeight: "800", marginTop: 6, fontVariant: ["tabular-nums"] },
});
