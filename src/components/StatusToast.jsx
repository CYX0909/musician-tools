const toastStyles = {
  success: "border-gold bg-gold text-deepBlack",
  error: "border-danger bg-danger text-white",
  info: "border-mutedGray bg-panelBlack text-softWhite"
};

function StatusToast({ toast }) {
  if (!toast) {
    return null;
  }

  const style = toastStyles[toast.type] || toastStyles.info;

  return (
    <div className="status-toast pointer-events-none fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 sm:left-auto sm:right-4 sm:translate-x-0">
      <div
        className={`rounded-md border px-4 py-3 text-sm font-semibold shadow-2xl shadow-black/40 ${style}`}
        role="status"
      >
        {toast.message}
      </div>
    </div>
  );
}

export default StatusToast;
