
// events.js - Handles event listeners and event-related logic

/**
 * Wires up drag, touch, and activation events for all .cell elements in the
 * game board. Removes previous listeners by cloning each cell, then attaches
 * new listeners and restores focus if the active cell was replaced.
 * @param {HTMLElement} gameBoard - The game board container.
 * @param {Function} onDragStart - Handler for dragstart.
 * @param {Function} onDrop - Handler for drop.
 * @param {Function} onTouchStart - Handler for touchstart.
 * @param {Function} onTouchEnd - Handler for touchend.
 * @param {Function} [onActivate] - Handler for tap/click/keyboard select-and-swap.
 */
export function wireUpCellEvents(gameBoard, onDragStart, onDrop, onTouchStart, onTouchEnd, onActivate) {
  // Replace each cell with a clone to remove old listeners
  const cells = Array.from(gameBoard.querySelectorAll('.cell'));
  const focusedCell = gameBoard.ownerDocument.activeElement;
  let focusedCellReplacement;
  cells.forEach(cell => {
    const newCell = cell.cloneNode(true);
    newCell.draggable = true;
    cell.replaceWith(newCell);
    if (cell === focusedCell) {
      focusedCellReplacement = newCell;
    }
  });

  // Attach new listeners to all cells
  const updatedCells = Array.from(gameBoard.querySelectorAll('.cell'));
  updatedCells.forEach(cell => {
    cell.draggable = true;
    cell.addEventListener('dragstart', onDragStart);
    cell.addEventListener('dragover', e => e.preventDefault());
    cell.addEventListener('drop', onDrop);
    cell.addEventListener('touchstart', onTouchStart);
    cell.addEventListener('touchend', onTouchEnd);
    if (typeof onActivate === 'function') {
      cell.addEventListener('click', onActivate);
      cell.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
          event.preventDefault();
          onActivate(event);
        }
      });
    }
  });

  focusedCellReplacement?.focus({ preventScroll: true });
}
