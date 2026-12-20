/**
 * Penunda eksekusi fungsi agar pencarian tidak berjalan di setiap ketukan tombol.
 */
export function debounce(fn, delayMs = 240) {
  let timerId = null;
  return (...args) => {
    if (timerId !== null) window.clearTimeout(timerId);
    timerId = window.setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delayMs);
  };
}
