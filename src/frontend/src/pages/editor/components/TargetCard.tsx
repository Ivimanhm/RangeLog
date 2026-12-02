import { Button, Field } from "@/components/ui";
import { es } from "@/i18n/es";
import type { Target } from "@/models";
import { Calculator, Camera, ImagePlus, Trash2, X } from "lucide-preact";
import { useState } from "preact/hooks";
import { PhotoViewer } from "@/components/feedback/PhotoViewer";
export function TargetCard({
  target: t,
  index: i,
  removable,
  photoBusy,
  onChange,
  onPhoto,
  onCalculate,
  onRemove,
}: {
  target: Target;
  index: number;
  removable: boolean;
  photoBusy: string | null;
  onChange: (patch: Partial<Target>) => void;
  onPhoto: (file?: File) => void;
  onCalculate: () => void;
  onRemove: () => void;
}) {
  const [viewPhoto, setViewPhoto] = useState(false);
  return (
    <article class="target-card">
      <header>
        <h3>
          <span class="target-index">{String(i + 1).padStart(2, "0")}</span>
          {es.common.numeroDiana(i + 1)}
        </h3>
        {removable && (
          <button
            type="button"
            class="icon-button"
            aria-label={es.editor.eliminarDiana(i + 1)}
            onClick={onRemove}
          >
            <Trash2 size={18} />
          </button>
        )}
      </header>
      {t.photo ? (
        <div class="photo-preview">
          <button
            type="button"
            class="photo-open"
            aria-label={es.sessions.ampliarFotografiaDeDiana(i + 1)}
            onClick={() => setViewPhoto(true)}
          >
            <img
              src={t.photo.data}
              alt={es.editor.fotoDianaAlternativa(i + 1)}
            />
          </button>
          <button
            type="button"
            class="icon-button"
            aria-label={es.editor.quitarFotografiaDeDiana(i + 1)}
            onClick={() => onChange({ photo: null })}
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <div class="photo-placeholder">
          <span class="target-rings" />
          <p>
            {photoBusy === t.id
              ? es.editor.preparandoFotografia
              : es.editor.sinFotografia}
          </p>
        </div>
      )}
      <div class="photo-actions">
        <label class={`button secondary ${photoBusy ? "disabled" : ""}`}>
          <Camera size={17} />
          {es.editor.camara}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            disabled={!!photoBusy}
            onChange={(e) => {
              onPhoto(e.currentTarget.files?.[0]);
              e.currentTarget.value = "";
            }}
          />
        </label>
        <label class={`button secondary ${photoBusy ? "disabled" : ""}`}>
          <ImagePlus size={17} />
          {es.editor.galeria}
          <input
            type="file"
            accept="image/*"
            disabled={!!photoBusy}
            onChange={(e) => {
              onPhoto(e.currentTarget.files?.[0]);
              e.currentTarget.value = "";
            }}
          />
        </label>
      </div>
      <div class="field-row score-input">
        <Field label={es.common.puntuacion}>
          <input
            required
            type="number"
            min="0"
            max="100000"
            step="1"
            inputMode="numeric"
            value={t.score}
            onInput={(e) =>
              onChange({
                score: e.currentTarget.valueAsNumber,
                shots: [],
              })
            }
          />
        </Field>
        <Button type="button" onClick={onCalculate}>
          <Calculator size={19} />
          {es.editor.calcular}
        </Button>
      </div>
      {t.shots.length > 0 && (
        <p class="target-shots">
          {t.shots.length} {es.editor.secuenciaDisparos}
          {t.shots.join(" · ")}
        </p>
      )}
      {viewPhoto && t.photo && (
        <PhotoViewer
          src={t.photo.data}
          alt={es.editor.fotoDianaAlternativa(i + 1)}
          onClose={() => setViewPhoto(false)}
        />
      )}
    </article>
  );
}
