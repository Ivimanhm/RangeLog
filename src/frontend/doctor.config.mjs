export default {
  rules: {
    // Preact admite class y for como atributos nativos; TypeScript comprueba sus tipos.
    "react-doctor/no-unknown-property": "off",
  },
  ignore: {
    overrides: [
      {
        // Son casillas sin estado: solo se añade o retira el último disparo, sin reordenar.
        files: ["src/pages/calculator/Calculator.tsx"],
        rules: ["react-doctor/no-array-index-as-key"],
      },
      {
        // El diálogo nativo tiene foco, botón Cerrar, Escape y Atrás; el clic cierra el fondo.
        files: ["src/components/ui/Modal.tsx"],
        rules: ["react-doctor/no-noninteractive-element-interactions"],
      },
      {
        // El mismo URL se libera en finally, tanto al cargar como al fallar la imagen.
        files: ["src/services/photos.ts"],
        rules: ["react-doctor/no-create-object-url-without-revoke"],
      },
    ],
  },
};
