import { useEffect, useEffectEvent, useRef, useState } from "react";
import { View, Text, TextInput, ScrollView, StyleSheet, AccessibilityInfo } from "react-native";
import { useInterfaz } from "./ui/interfaz";
import { vibrarSOS } from "../sos";
import { hablar, callar, setVelocidad, VELOCIDAD_DESPACIO, VELOCIDAD_NORMAL } from "../hablar";
import { ORDENES, reconocerOrden } from "../ordenes";
import { CONTACTO_FAMILIA } from "../config";
import { bateria, dondeEstoy, fechaDeHoy, horaActual, llamar, mandarUbicacion } from "../servicios";

// Cuando dejas de dictar durante este tiempo, la orden se envía sola.
const PAUSA_ENVIO_MS = 1500;
// Si tocas la casilla y no llega nada en este tiempo, se corta y avisa «No he oído nada».
const ESPERA_SILENCIO_MS = 10000;

export default function Voz({ tema, altoContraste, setAltoContraste, setLetraGrande, cambiarModo }) {
  const { Etiqueta } = useInterfaz();
  const { c, letra } = tema;
  const entrada = useRef(null);
  const ultimaFrase = useRef("");
  const [texto, setTexto] = useState("");
  const [escuchando, setEscuchando] = useState(false);
  const [respuesta, setRespuesta] = useState({ mensaje: "Toca la casilla y di una orden", tipo: "neutro" });
  const [ayudaPedida, setAyudaPedida] = useState(false);

  function responder(mensaje, tipo) {
    ultimaFrase.current = mensaje;
    setRespuesta({ mensaje, tipo });
    hablar(mensaje);
    // Para quien usa lector de pantalla (TalkBack / VoiceOver).
    AccessibilityInfo.announceForAccessibility(mensaje);
  }

  // Para las órdenes que tardan (ubicación, batería): avisa, espera y contesta.
  async function responderTrasEsperar(aviso, tarea, tipo = "neutro") {
    setRespuesta({ mensaje: aviso, tipo: "neutro" });
    try {
      responder(await tarea(), tipo);
    } catch {
      responder("No he podido hacerlo. Inténtalo otra vez", "aviso");
    }
  }

  // Escuchar empieza al tocar la casilla (se abre el teclado con su micrófono de dictado).
  // Cortar el micro: al quitar el foco se cierra el teclado y termina el dictado.
  function cortarMicro() {
    setEscuchando(false);
    entrada.current?.blur();
  }

  // Qué hace cada orden (cuál es cada una lo decide reconocerOrden, en src/ordenes.js).
  function ejecutar(textoOrden) {
    const accion = reconocerOrden(textoOrden);
    cortarMicro();
    setTexto("");

    switch (accion) {
      case "vacia":
        return responder("No he oído nada", "aviso");
      case "lista":
        return responder("Puedes decir: " + ORDENES.map((o) => o.orden).join(", "), "neutro");
      case "repite":
        return ultimaFrase.current
          ? responder(ultimaFrase.current, respuesta.tipo)
          : responder("Todavía no he dicho nada", "aviso");
      case "calla":
        callar();
        return setRespuesta({ mensaje: "Me callo", tipo: "neutro" });
      case "contrasteNo":
        setAltoContraste(false);
        return responder("Alto contraste desactivado", "ok");
      case "contrasteSi":
        setAltoContraste(true);
        return responder("Alto contraste activado", "ok");
      case "vozDespacio":
        setVelocidad(VELOCIDAD_DESPACIO);
        return responder("Vale, hablaré más despacio", "ok");
      case "vozNormal":
        setVelocidad(VELOCIDAD_NORMAL);
        return responder("Vuelvo a hablar a velocidad normal", "ok");
      case "letraGrande":
        setLetraGrande(true);
        return responder("Letra grande activada", "ok");
      case "letraNormal":
        setLetraGrande(false);
        return responder("Letra normal", "ok");
      case "abreCamara":
        responder("Abriendo la lupa", "neutro");
        return cambiarModo("camara");
      case "abreMovimiento":
        responder("Abriendo el modo movimiento", "neutro");
        return cambiarModo("movimiento");
      case "hora":
        return responder(horaActual(), "neutro");
      case "dia":
        return responder(fechaDeHoy(), "neutro");
      case "bateria":
        return responderTrasEsperar("Mirando la batería…", bateria);
      case "dondeEstoy":
        return responderTrasEsperar("Buscando dónde estás…", dondeEstoy);
      case "mandaUbicacion":
        vibrarSOS();
        return responderTrasEsperar("Preparando tu ubicación…", () => mandarUbicacion(CONTACTO_FAMILIA.telefono), "sos");
      case "llamaFamilia":
        responder("Abriendo el teléfono para llamar a " + CONTACTO_FAMILIA.nombre, "ok");
        return llamar(CONTACTO_FAMILIA.telefono);
      case "llama112":
        responder("Abriendo el teléfono con el 112", "sos");
        return llamar("112");
      case "cancelaAyuda":
        setAyudaPedida(false);
        return responder("Aviso de ayuda cancelado", "ok");
      case "pideAyuda":
        setAyudaPedida(true);
        vibrarSOS();
        return responder("Pidiendo ayuda. Mantén la calma", "sos");
      default:
        return responder("No te he entendido", "aviso");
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

      <TextInput
        ref={entrada}
        value={texto}
        onChangeText={setTexto}
        onFocus={() => setEscuchando(true)}
        onBlur={() => setEscuchando(false)}
        onSubmitEditing={() => ejecutar(texto)}
        returnKeyType="send"
        placeholder="🎤 Toca aquí para dar una orden"
        placeholderTextColor={c.suave}
        accessibilityLabel="Tu orden. Toca y usa el micrófono del teclado"
        style={[
          styles.entrada,
          {
            color: c.tinta,
            borderColor: escuchando ? c.sos : c.borde,
            backgroundColor: c.superficie,
            fontSize: letra.cuerpo,
            minHeight: 72,
          },
        ]}
      />
      <Text style={[styles.pista, { color: escuchando ? c.tinta : c.suave, fontSize: letra.pequena }]}>
        {escuchando
          ? "Escuchando: pulsa el micrófono del teclado y habla. Cuando te calles, la orden se envía sola."
          : "Dicta con el micrófono del teclado o escribe. No hace falta pulsar ningún botón."}
      </Text>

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
  pista: { lineHeight: 20 },
  rotulo: { fontWeight: "800", marginTop: 8 },
  entrada: { borderWidth: 2, borderRadius: 8, paddingHorizontal: 14 },
  fila: { borderBottomWidth: 1, paddingVertical: 8, gap: 2 },
  orden: { fontWeight: "700" },
});
