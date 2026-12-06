import { useRef, useState } from "react";
import { View, Text, Linking, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";
import * as Speech from "expo-speech";
import { Boton } from "taskflow-ui";
import { estiloBoton } from "../theme";
import { URL_GESTOS } from "../config";
import { vibrarSOS } from "../sos";

// La IA que detecta la mano (MediaPipe) corre DENTRO de la web de gestos.
// La app solo la muestra en una WebView y CONTESTA a cada gesto en voz alta.
const RESPUESTAS = {
  pulgar: { dices: "Sí", contesta: "Entendido, has dicho que sí" },
  "puño": { dices: "No", contesta: "Vale, has dicho que no" },
  abierta: { dices: "Necesito ayuda", contesta: "Tranquilo, estoy avisando para que te ayuden", sos: true },
  paz: { dices: "Gracias", contesta: "¡De nada! Para eso estoy" },
  indice: { dices: "Llama a mi familia", contesta: "De acuerdo, aviso a tu familia" },
};

// Se inyecta en la web SIN modificar index.html: vigila el texto «Gesto: …» que la página
// ya actualiza cuando un gesto se mantiene estable, y se lo envía a la app.
const ESPIA_GESTOS = `
  (function () {
    var caja = document.getElementById("gesto");
    if (!caja) return;
    new MutationObserver(function () {
      var gesto = caja.textContent.replace("Gesto:", "").trim();
      window.ReactNativeWebView.postMessage(gesto);
    }).observe(caja, { childList: true, characterData: true, subtree: true });
  })();
  true;
`;

const RETRASO_RESPUESTA_MS = 1200; // deja que la web diga su frase antes de contestar

export default function GestosWeb({ tema }) {
  const { c, letra } = tema;
  const [ultimo, setUltimo] = useState(null);
  const temporizador = useRef(null);

  function alRecibir(evento) {
    const respuesta = RESPUESTAS[evento.nativeEvent.data];
    if (!respuesta) return; // «ninguno» u otro gesto sin respuesta
    setUltimo(respuesta);
    if (respuesta.sos) vibrarSOS();
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => {
      Speech.stop();
      Speech.speak(respuesta.contesta, { language: "es-ES" });
    }, RETRASO_RESPUESTA_MS);
  }

  if (!URL_GESTOS) {
    return (
      <View style={[styles.centro, { backgroundColor: c.fondo }]}>
        <Text style={[styles.titulo, { color: c.tinta, fontSize: letra.grande }]}>Falta publicar la web de gestos</Text>
        <Text style={{ color: c.suave, fontSize: letra.cuerpo, lineHeight: 26 }}>
          Sube la carpeta gestos a GitHub Pages y escribe su dirección https en src/config.js (URL_GESTOS).
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <WebView
        source={{ uri: URL_GESTOS }}
        style={styles.web}
        injectedJavaScript={ESPIA_GESTOS}
        onMessage={alRecibir}
        javaScriptEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        mediaCapturePermissionGrantType="grant"
        accessibilityLabel="Web de gestos con la cámara"
      />

      <View
        style={[styles.conversacion, { backgroundColor: c.superficie, borderColor: c.borde }]}
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={ultimo ? "Tú: " + ultimo.dices + ". Asistente: " + ultimo.contesta : "Haz un gesto"}
      >
        {ultimo ? (
          <>
            <Text style={{ color: c.suave, fontSize: letra.pequena }}>Tú: {ultimo.dices}</Text>
            <Text style={[styles.contesta, { color: ultimo.sos ? c.sos : c.tinta, fontSize: letra.cuerpo }]}>
              {ultimo.contesta}
            </Text>
          </>
        ) : (
          <Text style={{ color: c.suave, fontSize: letra.pequena }}>
            Pulsa «Empezar cámara» en la web y haz un gesto: 👍 ✊ ✋ ✌️ ☝️
          </Text>
        )}
      </View>

      <Boton
        titulo="Abrir en el navegador"
        variante="secundario"
        onPress={() => Linking.openURL(URL_GESTOS)}
        estilo={[estiloBoton(tema), styles.navegador]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, gap: 8, paddingBottom: 12 },
  web: { flex: 1, backgroundColor: "#0f172a" },
  centro: { flex: 1, padding: 24, justifyContent: "center", gap: 10 },
  titulo: { fontWeight: "800" },
  conversacion: { marginHorizontal: 16, borderWidth: 1, borderRadius: 8, padding: 12, gap: 2 },
  contesta: { fontWeight: "800" },
  navegador: { marginHorizontal: 16 },
});
