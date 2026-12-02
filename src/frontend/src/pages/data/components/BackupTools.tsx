import { Button, SectionTitle } from "@/components/ui";
import { es } from "@/i18n/es";
import { Download, ShieldCheck, Upload } from "lucide-preact";
import { useRef } from "preact/hooks";
export function BackupTools({
  count,
  onDownload,
  onImport,
}: {
  count: number;
  onDownload: (backup: boolean) => void;
  onImport: (file?: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <div class="backup-intro">
        <ShieldCheck size={35} strokeWidth={1} />
        <h3>{es.data.tituloCopia}</h3>
        <p>{es.data.descripcionCopia}</p>
      </div>
      <Button class="full" variant="primary" onClick={() => onDownload(true)}>
        <Download size={19} />
        {es.data.crearCopiaDeSeguridad}
      </Button>
      <Button class="full" onClick={() => input.current?.click()}>
        <Upload size={19} />
        {es.data.restaurarUnaCopia}
      </Button>
      <input
        ref={input}
        hidden
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          onImport(e.currentTarget.files?.[0]);
          e.currentTarget.value = "";
        }}
      />
      <SectionTitle>{es.data.hojaDeCalculo}</SectionTitle>
      <p class="muted">{es.data.descripcionCsv}</p>
      <Button class="full" onClick={() => onDownload(false)}>
        <Download size={19} />
        {es.data.exportar}
        {count} {es.data.sesionesEnCsv}
      </Button>
    </>
  );
}
