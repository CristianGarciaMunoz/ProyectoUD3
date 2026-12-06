import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Boton, Etiqueta } from "taskflow-ui";

import Voz from "./components/Voz";
import Movimiento from "./components/Movimiento";
import RealidadAumentada from "./components/RealidadAumentada";
import { crearTema, estiloBoton } from "./theme";

const MODOS = [
  { id: "voz", titulo: "Voz", nombre: "Órdenes por voz" },
  { id: "movimiento", titulo: "Movimiento", nombre: "Agitar e inclinar" },
  { id: "camara", titulo: "Cámara", nombre: "Lupa con la cámara" },
];

export default function App() {
  const [modo, setModo] = useState("voz");
  // El alto contraste se activa desde el modo Voz y se aplica a toda la app.
  const [altoContraste, setAltoContraste] = useState(false);
  const tema = crearTema(altoContraste);
  const { c, letra } = tema;
  const modoActual = MODOS.find((m) => m.id === modo);

  return (
    <SafeAreaView style={[styles.pantalla, { backgroundColor: c.fondo }]} edges={["top", "left", "right"]}>
      <StatusBar style={altoContraste ? "light" : "dark"} />

      <View style={styles.cabecera}>
        <Text accessibilityRole="header" style={[styles.titulo, { color: c.tinta, fontSize: letra.titulo }]}>
          Asistente SOS
        </Text>
        <Text style={[styles.subtitulo, { color: c.suave, fontSize: letra.pequena }]}>
          Pide ayuda, lee y controla el móvil sin depender de la vista ni de las manos.
        </Text>
        <Etiqueta texto={"Modo: " + modoActual.nombre} tipo={altoContraste ? "aviso" : "info"} />
      </View>

      <View style={styles.selector} accessibilityRole="tablist">
        {MODOS.map((m) => {
          const activo = m.id === modo;
          return (
            <View key={m.id} style={styles.celda} accessibilityState={{ selected: activo }}>
              <Boton
                titulo={m.titulo}
                variante={activo ? "primario" : "secundario"}
                onPress={() => setModo(m.id)}
                estilo={[estiloBoton(tema, activo), activo && !altoContraste && styles.activo]}
              />
            </View>
          );
        })}
      </View>

      <View style={styles.contenido}>
        {modo === "voz" && (
          <Voz tema={tema} altoContraste={altoContraste} setAltoContraste={setAltoContraste} />
        )}
        {modo === "movimiento" && <Movimiento tema={tema} />}
        {modo === "camara" && <RealidadAumentada tema={tema} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  cabecera: { paddingHorizontal: 20, paddingTop: 12, gap: 6 },
  titulo: { fontWeight: "900", letterSpacing: -0.5 },
  subtitulo: { lineHeight: 21, maxWidth: 420, marginBottom: 4 },
  selector: { flexDirection: "row", gap: 8, paddingHorizontal: 20, paddingVertical: 14 },
  celda: { flex: 1 },
  // El modo activo se distingue por color (primario) y por un borde inferior grueso.
  activo: { borderBottomWidth: 5, borderBottomColor: "#14213D" },
  contenido: { flex: 1 },
});
