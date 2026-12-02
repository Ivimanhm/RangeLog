import { Button } from "@/components/ui";
import { es } from "@/i18n/es";
import { Calculator } from "@/pages/calculator/Calculator";
import { Data } from "@/pages/data/Data";
import { Editor } from "@/pages/editor/Editor";
import { Home } from "@/pages/home/Home";
import { Sessions } from "@/pages/sessions/Sessions";
import { useApp } from "@/state";
import { Crosshair } from "lucide-preact";

const pages = {
  home: Home,
  sessions: Sessions,
  calculator: Calculator,
  data: Data,
};

export function AppContent() {
  const { page, editor, loading, loadFailed, reload } = useApp();
  if (loading)
    return (
      <div class="loading" role="status">
        <Crosshair class="loading-icon" size={32} />
        <p>{es.app.cargandoDatos}</p>
      </div>
    );
  if (loadFailed)
    return (
      <div class="loading">
        <p>{es.app.errorCarga}</p>
        <Button onClick={() => void reload()}>{es.app.reintentar}</Button>
      </div>
    );
  if (editor) return <Editor />;
  const Page = pages[page];
  return <Page />;
}
