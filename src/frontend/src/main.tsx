import { App } from "@/app/App";
import { AppProvider } from "@/state";
import "@/styles/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import { render } from "preact";
render(
  <AppProvider>
    <App />
  </AppProvider>,
  document.getElementById("app")!,
);
