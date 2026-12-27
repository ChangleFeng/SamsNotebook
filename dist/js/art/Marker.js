/** 按钮选中时的手绘荧光笔动画。 */
class Marker {
  static markerRows = [
    '.barBody nav',
    '.toggle',
    '.typePills',
    '.qsources',
    '.labSwitch',
    '.pager',
    '.unitlist',
    '.sectionNav>div',
  ];
  static markerChange(button) {
    if (!button.matches('button:enabled')) return;
    const row = button.parentElement;
    const group = Marker.markerRows.find((selector) => row.matches(selector));
    if (!group) return;
    const layer = button.closest('#page,#over,#dialog');
    const selected = ':scope > button:is(.on,.active,.selected,[aria-pressed=true])';
    const before = row.querySelector(selected);
    const keyboard = button.matches(':focus-visible');
    if (!layer || !before || before === button) return;
    const oldId = before.dataset.id;
    // A second click may reverse the slide before the previous one settles.
    const drift = before.classList.contains('inkTravel')
      ? getComputedStyle(before, group === '.barBody nav' ? '::after' : '::before')
          .translate.split(' ')
          .map(parseFloat)
      : [];
    return () => {
      const bar = layer.querySelector(group);
      if (!bar) return;
      const next = bar.querySelector(selected);
      if (!next || next.dataset.id !== button.dataset.id || next.dataset.id === oldId) return;
      if (keyboard)
        next.focus({
          preventScroll: true,
        });
      if (!window.matchMedia?.('(prefers-reduced-motion:no-preference)').matches) return;
      const prev = Array.from(bar.children).find((el) => el.dataset.id === oldId);
      if (!prev || !prev.offsetWidth || !next.offsetWidth) return;
      // Measure siblings after rebuilding: no transitions across page boundaries.
      const dx = prev.offsetLeft - next.offsetLeft,
        dy = prev.offsetTop - next.offsetTop;
      if (
        (!dx && !dy) ||
        (Math.abs(dy) > 3 && group !== '.unitlist' && group !== '.sectionNav>div')
      )
        return;
      next.style.setProperty(
        '--ink-x',
        dx + (drift[0] || 0) + (prev.offsetWidth - next.offsetWidth) / 2 + 'px',
      );
      next.style.setProperty(
        '--ink-y',
        dy + (drift[1] || 0) + (prev.offsetHeight - next.offsetHeight) / 2 + 'px',
      );
      next.style.setProperty('--ink-w', prev.offsetWidth / next.offsetWidth);
      next.style.setProperty('--ink-h', prev.offsetHeight / next.offsetHeight);
      next.classList.add('inkTravel');
      // Embedded or background tabs may suspend CSS animation events.
      setTimeout(() => {
        if (next.isConnected && next.classList.contains('inkTravel')) Marker.clearMarker(next);
      }, 360);
    };
  }

  static clearMarker(button) {
    button.classList.remove('inkTravel');
    for (const key of ['--ink-x', '--ink-y', '--ink-w', '--ink-h'])
      button.style.removeProperty(key);
  }

  static finishMarker(e) {
    if (e.animationName === 'inkGlide') Marker.clearMarker(e.target);
  }
}
