function MobileBottomBar({
  onAddRow,
  onCopyPlainText,
  onCreateNewScore,
  onDownloadJson
}) {
  const buttonClassName =
    "flex min-h-12 flex-1 items-center justify-center rounded-md border border-gold/50 px-2 text-xs font-bold text-gold";

  return (
    <div className="mobile-bottom-bar fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-panelBlack/95 p-3 shadow-2xl shadow-black md:hidden">
      <div className="mx-auto flex max-w-xl gap-2">
        <button className={buttonClassName} onClick={onAddRow} type="button">
          新增行
        </button>
        <button className={buttonClassName} onClick={onCopyPlainText} type="button">
          純文字
        </button>
        <button className={buttonClassName} onClick={onDownloadJson} type="button">
          下載
        </button>
        <button className={buttonClassName} onClick={onCreateNewScore} type="button">
          新譜
        </button>
      </div>
    </div>
  );
}

export default MobileBottomBar;
