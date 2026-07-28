import { clampRowHeight, pxToCm } from "../utils/unitConverter";

export function useRowResize({ rowId, height, onHeightChange }) {
  function startResize(startY) {
    const startHeight = Number(height) || 1.1;

    function handleMove(clientY) {
      const deltaCm = pxToCm(clientY - startY);
      onHeightChange(rowId, clampRowHeight(startHeight + deltaCm));
    }

    function handleMouseMove(event) {
      handleMove(event.clientY);
    }

    function handleTouchMove(event) {
      event.preventDefault();
      const touch = event.touches[0];

      if (touch) {
        handleMove(touch.clientY);
      }
    }

    function stopResize() {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopResize);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", stopResize);
    }

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopResize);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", stopResize);
  }

  return {
    resizeHandleProps: {
      onMouseDown: (event) => {
        event.preventDefault();
        startResize(event.clientY);
      },
      onTouchStart: (event) => {
        const touch = event.touches[0];

        if (touch) {
          event.preventDefault();
          startResize(touch.clientY);
        }
      }
    }
  };
}
