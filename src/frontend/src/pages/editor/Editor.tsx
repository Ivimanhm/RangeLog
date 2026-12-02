import { Button, Field, Modal, SectionTitle } from "@/components/ui";
import { es } from "@/i18n/es";
import { type Target } from "@/models";
import { newTarget, total } from "@/utils/session";
import { localDate } from "@/utils/date";
import { readPhoto } from "@/services/photos";
import { useApp } from "@/state";
import { Check, Plus } from "lucide-preact";
import { useState } from "preact/hooks";
import { TargetCard } from "./components/TargetCard";

export function Editor() {
  const {
    draft,
    discardAndLeave,
    updateDraft,
    calculate,
    save,
    busy,
    setError,
    back,
  } = useApp();
  const [discard, setDiscard] = useState(false);
  const [photoBusy, setPhotoBusy] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);
  if (!draft) return null;
  const update = (patch: Partial<typeof draft>) =>
    updateDraft((current) => ({ ...current, ...patch }));
  const target = (id: string, patch: Partial<Target>) =>
    updateDraft((current) => ({
      ...current,
      targets: current.targets.map((t) =>
        t.id === id ? { ...t, ...patch } : t,
      ),
    }));
  async function photo(id: string, file?: File) {
    if (!file) return;
    setPhotoBusy(id);
    try {
      const p = await readPhoto(file);
      target(id, { photo: p });
    } catch (e) {
      setError(String(e));
    } finally {
      setPhotoBusy(null);
    }
  }
  return (
    <form
      class="editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (busy || photoBusy) return;
        void save(draft);
      }}
    >
      <SectionTitle meta={es.editor.borradorLocal}>
        {draft.id && es.editor.tituloSesion}
      </SectionTitle>
      <div class="field-row">
        <Field label={es.editor.fechaDeLaSesion}>
          <input
            required
            type="date"
            max={localDate()}
            value={draft.date}
            onInput={(e) => update({ date: e.currentTarget.value })}
          />
        </Field>
        <Field label={es.editor.distanciaMetros}>
          <input
            required
            type="number"
            min="0"
            max="5000"
            step="0.5"
            value={draft.distance}
            onInput={(e) => update({ distance: e.currentTarget.valueAsNumber })}
          />
        </Field>
      </div>
      <SectionTitle meta={es.editor.registradas(draft.targets.length)}>
        {es.editor.tituloDianas}
      </SectionTitle>
      <div class="target-list">
        {draft.targets.map((t, i) => (
          <TargetCard
            key={t.id}
            target={t}
            index={i}
            removable={draft.targets.length > 1}
            photoBusy={photoBusy}
            onChange={(patch) => target(t.id, patch)}
            onPhoto={(file) => void photo(t.id, file)}
            onCalculate={() => calculate(t.id)}
            onRemove={() => setRemoveTarget(t.id)}
          />
        ))}
      </div>
      <Button
        type="button"
        class="full dashed"
        disabled={draft.targets.length >= 100}
        onClick={() => update({ targets: [...draft.targets, newTarget()] })}
      >
        <Plus size={19} />
        {es.editor.anadirDiana}
      </Button>
      <Field label={es.editor.observacionesOpcional}>
        <textarea
          rows={3}
          maxLength={20000}
          placeholder={es.editor.notasPlaceholder}
          value={draft.notes}
          onInput={(e) => update({ notes: e.currentTarget.value })}
        />
      </Field>
      <div class="editor-total">
        <span>{es.editor.puntuacionDeLaSesion}</span>
        <strong>
          {Number.isFinite(total(draft)) ? total(draft) : "—"}
          <small> {es.common.unidadPuntos}</small>
        </strong>
      </div>
      <div class="actions">
        <Button type="button" onClick={back}>
          {es.common.volver}
        </Button>
        <Button type="submit" variant="primary" disabled={busy || !!photoBusy}>
          <Check size={19} />
          {busy ? es.editor.guardando : es.editor.guardarSesion}
        </Button>
      </div>
      <button
        type="button"
        class="text-button danger-text"
        onClick={() => setDiscard(true)}
      >
        {es.editor.descartarBorrador}
      </button>
      {discard && (
        <Modal
          title={es.editor.descartarElBorrador}
          onClose={() => setDiscard(false)}
        >
          <p>{es.editor.avisoDescartarBorrador}</p>
          <div class="actions">
            <Button type="button" onClick={() => setDiscard(false)}>
              {es.editor.conservar}
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                discardAndLeave();
              }}
            >
              {es.editor.descartar}
            </Button>
          </div>
        </Modal>
      )}
      {removeTarget && (
        <Modal
          title={es.editor.eliminarEstaDiana}
          onClose={() => setRemoveTarget(null)}
        >
          <p>{es.editor.avisoEliminarDiana}</p>
          <div class="actions">
            <Button type="button" onClick={() => setRemoveTarget(null)}>
              {es.common.cancelar}
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                update({
                  targets: draft.targets.filter((t) => t.id !== removeTarget),
                });
                setRemoveTarget(null);
              }}
            >
              {es.common.eliminar}
            </Button>
          </div>
        </Modal>
      )}
    </form>
  );
}
