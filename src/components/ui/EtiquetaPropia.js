import { View, Text, StyleSheet } from "react-native";
import { useInterfaz } from "./interfaz";

// Etiqueta de la Versión 2. Misma API que la Etiqueta de taskflow-ui (texto, tipo),
// pero más grande y con un punto de color delante: el estado no depende solo del color
// de fondo, también de la forma.

const COLORES = {
  info: "#2E5597",
  exito: "#1B6E4F",
  aviso: "#9A4A00",
  error: "#C62828",
};

export default function EtiquetaPropia({ texto, tipo = "info" }) {
  const { altoContraste } = useInterfaz();
  const color = COLORES[tipo] || COLORES.info;

  return (
    <View
      style={[
        styles.base,
        altoContraste
          ? { backgroundColor: "#000000", borderColor: "#FFD60A" }
          : { backgroundColor: "#FFFFFF", borderColor: color },
      ]}
    >
      <View style={[styles.punto, { backgroundColor: altoContraste ? "#FFD60A" : color }]} />
      <Text style={[styles.texto, { color: altoContraste ? "#FFD60A" : color }]}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  punto: { width: 10, height: 10, borderRadius: 5 },
  texto: { fontSize: 14, fontWeight: "800" },
});
