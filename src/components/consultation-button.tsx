"use client";

type ConsultationButtonProps = {
  className?: string;
  children?: React.ReactNode;
};

export function ConsultationButton({ className = "", children = "Получить консультацию" }: ConsultationButtonProps) {
  function openDialog() {
    const dialog = document.getElementById("consultation-dialog");
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  }

  return (
    <button className={className} type="button" onClick={openDialog}>
      {children}
    </button>
  );
}
