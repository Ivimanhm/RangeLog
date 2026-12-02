import { es } from "@/i18n/es";
import { useApp } from "@/state";
import { ArrowLeft } from "lucide-preact";
import { version } from "../../package.json";
export function Hero() {
  const { page, editor, back } = useApp();
  return (
    <header class={`hero hero-${editor ? "sessions" : page}`}>
      <div class="hero-art" />
      <div class="brand-row">
        {editor && (
          <button
            class="icon-button back"
            aria-label={es.common.volver}
            onClick={back}
          >
            <ArrowLeft />
          </button>
        )}
        <div class="brand">
          <h1>{es.brand}</h1>
          <p>{editor ? es.layout.tituloEditor : es.subtitles[page]}</p>
        </div>
        <span class="version-badge" title={es.layout.versionApp(version)}>
          {es.layout.versionVisible(version)}
        </span>
      </div>
    </header>
  );
}
