/** 各科主题色和页面配色。 */
class CourseTheme {
  static palette = [
    '#3569e9',
    '#0a9c94',
    '#e58437',
    '#7b60d4',
    '#3989cc',
    '#d46688',
    '#138964',
    '#ba7b27',
    '#6855c7',
    '#428a62',
  ];
  static paint(i) {
    return ' style="--tone:' + CourseTheme.palette[i % CourseTheme.palette.length] + '"';
  }

  static applyCourseTheme() {
    const root = document.documentElement;
    if (!root || root.dataset.course === ViewState.course) return;
    root.dataset.course = ViewState.course;
    const marker = getComputedStyle(root).getPropertyValue('--hi').trim();
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 70 70" fill="none" stroke="#191a17" ' +
      'stroke-linejoin="round" stroke-linecap="round">' +
      StickFigures.face(55, 26, 1.29, -5, 'down') +
      StickFigures.inkGroup('translate(55 46) scale(1.12)', StickFigures.readerBook(0, 0, -2)) +
      StickFigures.lineInk('M28 57l3 1M82 55l-3 1', 6) +
      '</svg>';
    const favicon = Dom.byId('courseIcon') || document.createElement('link');
    favicon.id = 'courseIcon';
    favicon.rel = 'icon';
    favicon.type = 'image/svg+xml';
    favicon.href =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg.replaceAll(StickFigures.markerInk, marker));
    if (!favicon.isConnected) document.head.appendChild(favicon);
  }
}
