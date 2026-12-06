import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { Boton, Etiqueta } from "taskflow-ui";

import Voz from "./components/Voz";
import Movimiento from "./components/Movimiento";
import RealidadAumentada from "./components/RealidadAumentada";
import { InterfazContext } from "./components/ui/interfaz";
import BotonPropio from "./components/ui/BotonPropio";
import EtiquetaPropia from "./components/ui/EtiquetaPropia";
import { crearTema, estiloBoton } from "./theme";

const MODOS = [
  { id: "voz", titulo: "Voz", nombre: "Órdenes por voz" },
  { id: "movimiento", titulo: "Movimiento", nombre: "Agitar e inclinar" },
  { id: "camara", titulo: "Cámara", nombre: "Lupa y gestos con la cámara" },
];

// Versión 1: botones de taskflow-ui. Versión 2: botones de diseño propio.
const VERSIONES = {
  1: { Boton, Etiqueta, estiloBoton, ruta: "/", otra: 2 },
  2: {
    Boton: BotonPropio,
    Etiqueta: EtiquetaPropia,
    estiloBoton: (tema) => ({ minHeight: tema.tactil }), // la tecla ya trae su alto contraste
    ruta: "/v2",
    otra: 1,
  },
};

export default function App({ version = 1 }) {
  // Al cambiar de versión se conservan el modo, el contraste y la letra (llegan como parámetros).
  const parametros = useLocalSearchParams();
  const [modo, setModo] = useState(MODOS.some((m) => m.id === parametros.modo) ? parametros.modo : "voz");
  // El alto contraste y la letra grande se activan desde el modo Voz y se aplican a toda la app.
  const [altoContraste, setAltoContraste] = useState(parametros.contraste === "1");
  const [letraGrande, setLetraGrande] = useState(parametros.letra === "1");
  const tema = crearTema(altoContraste, letraGrande);
  const { c, letra } = tema;
  const modoActual = MODOS.find((m) => m.id === modo);

  const juego = VERSIONES[version];
  const interfaz = { ...juego, version, altoContraste };
  const { Boton: B, Etiqueta: E } = interfaz;

  function cambiarModo(id) {
    setModo(id);
  }

  function cambiarVersion() {
    router.replace({
      pathname: VERSIONES[juego.otra].ruta,
      params: { modo, contraste: altoContraste ? "1" : "0", letra: letraGrande ? "1" : "0" },
    });
  }

  return (
    <InterfazContext.Provider value={interfaz}>
      <SafeAreaView style={[styles.pantalla, { backgroundColor: c.fondo }]} edges={["top", "left", "right"]}>
        <StatusBar style={altoContraste ? "light" : "dark"} />

        <View style={styles.cabecera}>
          <Text accessibilityRole="header" style={[styles.titulo, { color: c.tinta, fontSize: letra.titulo }]}>
            Asistente SOS
          </Text>
          <Text style={[styles.subtitulo, { color: c.suave, fontSize: letra.pequena }]}>
            Pide ayuda, lee y controla el móvil sin depender de la vista ni de las manos.
          </Text>
          <E texto={"Modo: " + modoActual.nombre} tipo={altoContraste ? "aviso" : "info"} />
        </View>

        <View style={styles.selector} accessibilityRole="tablist">
          {MODOS.map((m) => {
            const activo = m.id === modo;
            return (
              <View key={m.id} style={styles.celda} accessibilityState={{ selected: activo }}>
                <B
                  titulo={m.titulo}
                  variante={activo ? "primario" : "secundario"}
                  onPress={() => cambiarModo(m.id)}
                  estilo={[
                    interfaz.estiloBoton(tema, activo),
                    styles.botonModo,
                    version === 1 && activo && !altoContraste && styles.activo,
                  ]}
                />
              </View>
            );
          })}
          {/* Cambia a la otra versión: la misma pantalla con otro estilo de botones */}
          <B
            titulo={"V" + juego.otra}
            variante="peligro"
            onPress={cambiarVersion}
            estilo={[interfaz.estiloBoton(tema), styles.botonModo, styles.version]}
          />
        </View>

        <View style={styles.contenido}>
          {modo === "voz" && (
            <Voz
              tema={tema}
              altoContraste={altoContraste}
              setAltoContraste={setAltoContraste}
              setLetraGrande={setLetraGrande}
              cambiarModo={cambiarModo}
            />
          )}
          {modo === "movimiento" && <Movimiento tema={tema} />}
          {modo === "camara" && <RealidadAumentada tema={tema} />}
        </View>
      </SafeAreaView>
    </InterfazContext.Provider>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  cabecera: { paddingHorizontal: 20, paddingTop: 12, gap: 6 },
  titulo: { fontWeight: "900", letterSpacing: -0.5 },
  subtitulo: { lineHeight: 21, maxWidth: 420, marginBottom: 4 },
  selector: { flexDirection: "row", gap: 6, paddingHorizontal: 16, paddingVertical: 14 },
  // Cada botón parte del ancho de su texto y el hueco que sobra se reparte a partes iguales:
  // «Voz» ocupa menos y «Movimiento» cabe sin partirse.
  celda: { flexGrow: 1, flexShrink: 1, flexBasis: "auto" },
  // Menos relleno lateral para que «Movimiento» quepa con cuatro botones en fila.
  botonModo: { paddingHorizontal: 6 },
  version: { minWidth: 52 },
  // El modo activo se distingue por color (primario) y por un borde inferior grueso.
  activo: { borderBottomWidth: 5, borderBottomColor: "#14213D" },
  contenido: { flex: 1 },
});
