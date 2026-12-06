import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useInterfaz } from "./ui/interfaz";
import GestosWeb from "./GestosWeb";

// Niveles de la lupa. El zoom de CameraView va de 0 (sin zoom) a 1 (zoom máximo del móvil).
const ZOOMS = [0, 0.15, 0.3, 0.45, 0.6];

export default function RealidadAumentada({ tema }) {
  const { Boton, Etiqueta, estiloBoton } = useInterfaz();
  const { c, letra } = tema;
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [vista, setVista] = useState("lupa"); // "lupa" (capa sobre la cámara) o "gestos" (web con IA)
  const [camara, setCamara] = useState("back");
  const [nivel, setNivel] = useState(0);
  const [linterna, setLinterna] = useState(false);

  if (!permiso) {
    return (
      <View style={styles.centro}>
        <Text style={{ color: c.tinta, fontSize: letra.cuerpo }}>
          Preparando la cámara…
        </Text>
      </View>
    );
  }

  if (!permiso.granted) {
    return (
      <View style={styles.centro}>
        <Text
          style={[styles.aviso, { color: c.tinta, fontSize: letra.grande }]}
        >
          Para usar la lupa necesito ver por la cámara.
        </Text>
        <Text
          style={{ color: c.suave, fontSize: letra.cuerpo, marginBottom: 16 }}
        >
          La imagen se queda en tu móvil: no se guarda ni se envía.
        </Text>
        <Boton
          titulo="Dar permiso"
          onPress={pedirPermiso}
          estilo={estiloBoton(tema)}
        />
      </View>
    );
  }

  const aumentos = "Lupa ×" + (nivel + 1);
  const trasera = camara === "back";

  return (
    <View style={styles.pantalla}>
      {/* Pestañas: solo una vista usa la cámara a la vez */}
      <View style={styles.pestanas}>
        {[
          { id: "lupa", titulo: "Lupa" },
          { id: "gestos", titulo: "Gestos" },
        ].map((p) => (
          <View
            key={p.id}
            style={styles.celda}
            accessibilityState={{ selected: vista === p.id }}
          >
            <Boton
              titulo={p.titulo}
              variante={vista === p.id ? "primario" : "secundario"}
              onPress={() => setVista(p.id)}
              estilo={estiloBoton(tema, vista === p.id)}
            />
          </View>
        ))}
      </View>

      {vista === "gestos" && <GestosWeb tema={tema} />}

      {vista === "lupa" && (
        <View style={styles.contenedor}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing={camara}
            zoom={ZOOMS[nivel]}
            enableTorch={linterna && trasera}
          />

          {/* Capa encima de la cámara */}
          <View style={styles.capaArriba} pointerEvents="box-none">
            <View
              accessible
              accessibilityLiveRegion="polite"
              accessibilityLabel={aumentos}
            >
              <Etiqueta texto={aumentos} tipo="aviso" />
            </View>
            <Text style={[styles.pista, { fontSize: letra.pequena }]}>
              Acerca el móvil al prospecto o la etiqueta que quieras leer
            </Text>
          </View>

          <View style={styles.capaAbajo}>
            <View style={styles.fila}>
              <View style={styles.celda}>
                <Boton
                  titulo="− Alejar"
                  variante="secundario"
                  deshabilitado={nivel === 0}
                  onPress={() => setNivel(nivel - 1)}
                  estilo={estiloBoton(tema)}
                />
              </View>
              <View style={styles.celda}>
                <Boton
                  titulo="+ Acercar"
                  deshabilitado={nivel === ZOOMS.length - 1}
                  onPress={() => setNivel(nivel + 1)}
                  estilo={estiloBoton(tema)}
                />
              </View>
            </View>
            <View style={styles.fila}>
              <View style={styles.celda}>
                <Boton
                  titulo={linterna ? "Apagar luz" : "Linterna"}
                  variante={linterna ? "primario" : "secundario"}
                  deshabilitado={!trasera}
                  onPress={() => setLinterna(!linterna)}
                  estilo={estiloBoton(tema)}
                />
              </View>
              <View style={styles.celda}>
                <Boton
                  titulo={trasera ? "Girar: delantera" : "Girar: trasera"}
                  variante="secundario"
                  onPress={() => setCamara(trasera ? "front" : "back")}
                  estilo={estiloBoton(tema)}
                />
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  pestanas: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  centro: { flex: 1, padding: 24, justifyContent: "center", gap: 8 },
  aviso: { fontWeight: "800" },
  contenedor: { flex: 1, backgroundColor: "#000", overflow: "hidden" },
  capaArriba: { position: "absolute", top: 16, left: 16, right: 16, gap: 8 },
  pista: {
    alignSelf: "flex-start",
    color: "#FFFFFF",
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
  },
  capaAbajo: { position: "absolute", bottom: 20, left: 16, right: 16, gap: 10 },
  fila: { flexDirection: "row", gap: 10 },
  celda: { flex: 1 },
});
