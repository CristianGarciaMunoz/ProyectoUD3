import { Pressable, Text, StyleSheet } from "react-native";
import { useInterfaz } from "./interfaz";

// Botón de la Versión 2. Misma API que el Boton de taskflow-ui
// (titulo, onPress, onLongPress, variante, deshabilitado, estilo), pero con forma de TECLA:
// tiene un canto inferior grueso y al pulsarlo «se hunde». Así se nota qué es pulsable y
// que se ha pulsado, algo útil para personas con baja visión.

const NORMAL = {
  primario: { fondo: "#14213D", canto: "#050A16", texto: "#FFFFFF", borde: "#14213D" },
  secundario: { fondo: "#FFFFFF", canto: "#14213D", texto: "#14213D", borde: "#14213D" },
  peligro: { fondo: "#C62828", canto: "#6E1010", texto: "#FFFFFF", borde: "#C62828" },
};

const CONTRASTE = {
  primario: { fondo: "#FFD60A", canto: "#8C7400", texto: "#000000", borde: "#FFD60A" },
  secundario: { fondo: "#000000", canto: "#FFD60A", texto: "#FFD60A", borde: "#FFD60A" },
  peligro: { fondo: "#D50000", canto: "#FFFFFF", texto: "#FFFFFF", borde: "#FFFFFF" },
};

const CANTO = 5; // grosor del canto inferior de la tecla

export default function BotonPropio({ titulo, onPress, onLongPress, variante = "primario", deshabilitado = false, estilo }) {
  const { altoContraste } = useInterfaz();
  const colores = (altoContraste ? CONTRASTE : NORMAL)[variante] || NORMAL.primario;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: deshabilitado }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: colores.fondo,
          borderColor: colores.borde,
          borderBottomColor: colores.canto,
          borderBottomWidth: pressed ? 2 : CANTO,
          transform: [{ translateY: pressed ? CANTO - 2 : 0 }],
        },
        deshabilitado && styles.deshabilitado,
        estilo,
      ]}
    >
      <Text style={[styles.texto, { color: colores.texto }]} numberOfLines={2}>
        {titulo}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  deshabilitado: { opacity: 0.35 },
  texto: { fontSize: 17, fontWeight: "800", letterSpacing: 0.2, textAlign: "center" },
});
