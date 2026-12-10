/* Shared purely visual move meter: no changes to gameplay or move spending. */
window.WiredMoves = Object.freeze({
 render(element, {regular=0, max=3, bonus=0, bonusMax=0, active=true}={}) {
   if (!element) return;
   const count = Math.max(0, Math.min(max, Number(regular)||0));
   const total = Math.max(0, Number(bonusMax)||0);
   const remaining = Math.max(0, Math.min(total, Number(bonus)||0));
   element.dataset.level = String(count);
   element.dataset.inactive = String(!active);
   element.setAttribute('aria-label', `Moves left: ${count} of ${max} regular moves` + (total ? `; Field Tech: ${remaining} of ${total} equipment moves` : ''));
   element.innerHTML = `<span class="wired-moves-label">MOVES LEFT</span><span class="wired-moves-number">${count}<span class="wired-moves-total"> / ${max}</span></span>` +
     (total ? `<span class="wired-tech-bonus" data-spent="${remaining===0}"><span class="wired-bolt" aria-hidden="true">⚡</span>FIELD TECH ${remaining} / ${total}</span>` : '');
 }
});
