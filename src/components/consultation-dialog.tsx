"use client";

import { LeadForm } from "./lead-form";

export function ConsultationDialog() {
  function close() {
    const dialog = document.getElementById("consultation-dialog");
    if (dialog instanceof HTMLDialogElement) dialog.close();
  }

  return (
    <dialog className="consultation-dialog" id="consultation-dialog" aria-labelledby="dialog-title">
      <div className="dialog-inner">
        <button className="dialog-close" type="button" onClick={close} aria-label="Закрыть форму">
          ×
        </button>
        <p className="eyebrow">Обратная связь</p>
        <h2 id="dialog-title">Расскажите, чем мы можем помочь</h2>
        <LeadForm compact onSuccess={close} />
      </div>
    </dialog>
  );
}
