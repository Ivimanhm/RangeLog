import { Button, Modal, SectionTitle } from "@/components/ui";
import { es, number } from "@/i18n/es";
import { useApp } from "@/state";
import { ArrowLeft, Check, Delete, RotateCcw } from "lucide-preact";
import { useState } from "preact/hooks";
export function Calculator() {
  const { shots, setShots, saveCalculation, calcTarget, back } = useApp();
  const [reset, setReset] = useState(false);
  const sum = shots.reduce((a, b) => a + b, 0);
  return (
    <>
      {calcTarget && (
        <button class="text-button calc-back" onClick={back}>
          <ArrowLeft size={16} />
          {es.calculator.volverAlBorrador}
        </button>
      )}
      <div class="score-display">
        <div class="score-main">
          <span>{es.calculator.puntuacionActual}</span>
          <strong aria-live="polite">{sum}</strong>
        </div>
        <dl>
          <div>
            <dt>{es.common.disparos}</dt>
            <dd>{shots.length}</dd>
          </div>
          <div>
            <dt>{es.calculator.media}</dt>
            <dd>{shots.length ? number(sum / shots.length, 2) : "—"}</dd>
          </div>
          <div>
            <dt>{es.calculator.max}</dt>
            <dd>{shots.length ? Math.max(...shots) : "—"}</dd>
          </div>
        </dl>
      </div>
      <div class="keypad">
        {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((n) => (
          <button
            key={n}
            class={n === 10 ? "ten" : ""}
            onClick={() => setShots([...shots, n])}
            aria-label={es.calculator.anadirPuntos(n)}
          >
            {n}
          </button>
        ))}
        <button
          aria-label={es.calculator.deshacerUltimoDisparo}
          disabled={!shots.length}
          onClick={() => setShots(shots.slice(0, -1))}
        >
          <Delete size={27} strokeWidth={1.5} />
        </button>
      </div>
      <SectionTitle meta={es.calculator.contadorDisparos(shots.length)}>
        {es.calculator.secuenciaDeTiro}
      </SectionTitle>
      <div class="shots" aria-label={es.calculator.historialDeDisparos}>
        {shots.length ? (
          shots.map((n, i) => (
            <span key={i} class={n === 10 ? "perfect" : ""}>
              {n}
            </span>
          ))
        ) : (
          <p>{es.calculator.pulsaUnaPuntuacionParaEmpezar}</p>
        )}
      </div>
      <div class="actions calc-actions">
        <Button disabled={!shots.length} onClick={() => setReset(true)}>
          <RotateCcw size={20} />
          {es.calculator.reiniciar}
        </Button>
        <Button
          variant="primary"
          disabled={!shots.length}
          onClick={saveCalculation}
        >
          <Check size={22} />
          {es.calculator.guardar}
        </Button>
      </div>
      {reset && (
        <Modal
          title={es.calculator.reiniciarLaCalculadora}
          onClose={() => setReset(false)}
        >
          <p>
            {es.calculator.seEliminaranLos}
            {shots.length} {es.calculator.disparosDelCalculoActual}
          </p>
          <div class="actions">
            <Button onClick={() => setReset(false)}>
              {es.common.cancelar}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setShots([]);
                setReset(false);
              }}
            >
              {es.calculator.reiniciar}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
