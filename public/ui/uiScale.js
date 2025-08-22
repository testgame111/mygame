import { uiScaleRef } from "../state.js";

/**
 * Настраивает масштабирование UI через Ctrl + колесо
 */
export function setupUiScale() {
    window.addEventListener(
        "wheel",
        (e) => {
            if (e.ctrlKey) {
                e.preventDefault();
                if (e.deltaY < 0) {
                    uiScaleRef.value = Math.min(2, uiScaleRef.value + 0.1);
                } else {
                    uiScaleRef.value = Math.max(0.5, uiScaleRef.value - 0.1);
                }
            }
        },
        { passive: false }
    );
}
