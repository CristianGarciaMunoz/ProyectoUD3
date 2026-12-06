import { useEffect, useEffectEvent, useRef, useState } from "react";
import { View, Text, TextInput, ScrollView, StyleSheet, Linking, AccessibilityInfo } from "react-native";
import * as Speech from "expo-speech";
import { Boton, Etiqueta } from "taskflow-ui";
import { estiloBoton } from "../theme";
import { vibrarSOS } from "../sos";

// Cuando dejas de dictar durante este tiempo, la orden se envía sola.
const PAUSA_ENVIO_MS = 1500;
// Si pulsas «Hablar» y no llega nada en este tiempo, se corta y avisa «No he oído nada».
const ESPERA_SILENCIO_MS = 7000;

// Órdenes que entiende el asistente. Se dictan con el micrófono del teclado (o se escriben).
const ORDENES = [
  { orden: "activa contraste", efecto: "pantalla negra y amarilla con letra grande" },
  { orden: "desactiva contraste", efecto: "vuelve a los colores normales" },
  { orden: "qué hora es", efecto: "muestra y dice la hora" },
  { orden: "pide ayuda", efecto: "lanza el aviso de ayuda" },
  { orden: "cancela ayuda", efecto: "quita el aviso de ayuda" },
  { orden: "llama al 112", efecto: "abre el teléfono con el 112 marcado (tú confirmas la llamada)" },
];

// "  ACTIVA   Contraste " -> "activa contraste"
function normalizar(texto) {
  return texto.trim().toLowerCase().replace(/\s+/g, " ");
}

function hablar(frase) {
  Speech.stop();
  Speech.speak(frase, { language: "es-ES" });
}

export default function Voz({ tema, altoContraste, setAltoContraste }) {
  const { c, letra } = tema;
  const entrada = useRef(null);
  const [texto, setTexto] = useState("");
  const [escuchando, setEscuchando] = useState(false);
  const [respuesta, setRespuesta] = useState({ mensaje: "Pulsa Hablar y di una orden", tipo: "neutro" });
  const [ayudaPedida, setAyudaPedida] = useState(false);

  function responder(mensaje, tipo) {
    setRespuesta({ mensaje, tipo });
    hablar(mensaje);
    // Para quien usa lector de pantalla (TalkBack / VoiceOver).
    AccessibilityInfo.announceForAccessibility(mensaje);
  }

  function escuchar() {
    setTexto("");
    setEscuchando(true);
    entrada.current?.focus(); // abre el teclado: allí está el micrófono del dictado
  }

  // Cortar el micro: al quitar el foco se cierra el teclado y termina el dictado.
  function cortarMicro() {
    setEscuchando(false);
    entrada.current?.blur();
  }

  function ejecutar(textoOrden) {
    const orden = normalizar(textoOrden);
    cortarMicro();
    setTexto("");

    if (orden === "") {
      responder("No he oído nada", "aviso");
    } else if (orden.includes("desactiva")) {
      // «desactiva» contiene «activa»: se comprueba ANTES para no confundirlas.
      setAltoContraste(false);
      responder("Alto contraste desactivado", "ok");
    } else if (orden.includes("activa")) {
      setAltoContraste(true);
      responder("Alto contraste activado", "ok");
    } else if (orden.includes("hora")) {
      const ahora = new Date();
      const hora = ahora.getHours() + ":" + String(ahora.getMinutes()).padStart(2, "0");
      responder("Son las " + hora, "neutro");
    } else if (orden.includes("112") || orden.includes("emergencias")) {
      // Solo abre el marcador con el número puesto: la llamada la confirma la persona.
      responder("Abriendo el teléfono con el 112", "sos");
      Linking.openURL("tel:112");
    } else if (orden.includes("cancela")) {
      // «cancela ayuda» también contiene «ayuda»: por eso va antes que «pide ayuda».
      setAyudaPedida(false);
      responder("Aviso de ayuda cancelado", "ok");
    } else if (orden.includes("ayuda")) {
      setAyudaPedida(true);
      vibrarSOS();
      responder("Pidiendo ayuda. Mantén la calma", "sos");
    } else {
      responder("No te he entendido", "aviso");
    }
  }

  const enviarSolo = useEffectEvent(() => ejecutar(texto));
  const nadaOido = useEffectEvent(() => {
    cortarMicro();
    responder("No he oído nada", "aviso");
  });

  // Envío automático: cada letra que llega del dictado reinicia la cuenta;
  // cuando pasan PAUSA_ENVIO_MS sin cambios (has dejado de hablar), se envía la orden.
  useEffect(() => {
    if (texto.trim() !== "") {
      const t = setTimeout(enviarSolo, PAUSA_ENVIO_MS);
      return () => clearTimeout(t);
    }
    if (escuchando) {
      const t = setTimeout(nadaOido, ESPERA_SILENCIO_MS);
      return () => clearTimeout(t);
    }
  }, [texto, escuchando]);

  const colorPanel = c[respuesta.tipo];

  return (
    <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
      <View
        style={[styles.panel, { backgroundColor: colorPanel }, altoContraste && styles.panelContraste]}
        accessibilityLiveRegion="polite"
        accessible
        accessibilityLabel={"Respuesta: " + respuesta.mensaje}
      >
        <Text style={[styles.respuesta, { color: c.sobreColor, fontSize: letra.grande }]}>{respuesta.mensaje}</Text>
      </View>

      {ayudaPedida && (
        <View style={[styles.alerta, { borderColor: c.sos }]} accessibilityRole="alert">
          <Etiqueta texto="Ayuda solicitada" tipo="error" />
          <Text style={[styles.alertaTexto, { color: c.tinta, fontSize: letra.cuerpo }]}>
            Di «cancela ayuda» cuando ya no la necesites.
          </Text>
        </View>
      )}

      <Boton
        titulo={escuchando ? "Escuchando… (toca para cortar)" : "🎤 Hablar"}
        variante={escuchando ? "peligro" : "primario"}
        onPress={escuchando ? cortarMicro : escuchar}
        estilo={[estiloBoton(tema), styles.micro]}
      />
      <Text style={[styles.pista, { color: c.suave, fontSize: letra.pequena }]}>
        {escuchando
          ? "Toca el micrófono del teclado y habla. Cuando te calles, la orden se envía sola."
          : "También puedes escribir la orden: se envía al dejar de teclear."}
      </Text>

      <TextInput
        ref={entrada}
        value={texto}
        onChangeText={setTexto}
        onSubmitEditing={() => ejecutar(texto)}
        returnKeyType="send"
        placeholder="Aquí aparece lo que dices"
        placeholderTextColor={c.suave}
        accessibilityLabel="Tu orden"
        style={[
          styles.entrada,
          {
            color: c.tinta,
            borderColor: escuchando ? c.sos : c.borde,
            backgroundColor: c.superficie,
            fontSize: letra.cuerpo,
            minHeight: tema.tactil,
          },
        ]}
      />

      <Text style={[styles.rotulo, { color: c.tinta, fontSize: letra.cuerpo }]}>Qué puedes decir</Text>
      {ORDENES.map((o) => (
        <View key={o.orden} style={[styles.fila, { borderColor: c.borde }]}>
          <Text style={[styles.orden, { color: c.tinta, fontSize: letra.cuerpo }]}>«{o.orden}»</Text>
          <Text style={{ color: c.suave, fontSize: letra.pequena }}>{o.efecto}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  panel: { borderRadius: 4, paddingVertical: 36, paddingHorizontal: 20, justifyContent: "center", minHeight: 150 },
  panelContraste: { borderWidth: 3, borderColor: "#FFD60A" },
  respuesta: { fontWeight: "800", lineHeight: 34 },
  alerta: { borderLeftWidth: 8, paddingLeft: 12, paddingVertical: 6, gap: 6 },
  alertaTexto: { lineHeight: 24 },
  micro: { minHeight: 72 },
  pista: { lineHeight: 20 },
  rotulo: { fontWeight: "800", marginTop: 8 },
  entrada: { borderWidth: 2, borderRadius: 8, paddingHorizontal: 14 },
  fila: { borderBottomWidth: 1, paddingVertical: 8, gap: 2 },
  orden: { fontWeight: "700" },
});
