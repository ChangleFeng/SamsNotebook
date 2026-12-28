/** 导航、课程和工具按钮使用的矢量图标。 */
class Icons {
  static paths = {
    moon: 'M20.8 14.6A9.1 9.1 0 0 1 9.4 3.2 9.1 9.1 0 1 0 20.8 14.6Z',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
    brand: 'M3 6l9-4 9 4-9 4z M3 11l9 4 9-4 M3 16l9 4 9-4',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
    graph: 'M4 5h5v5H4z M15 14h5v5h-5z M4 15h4v4H4z M9 7.5h8.5V14 M6 10v5',
    time: 'M3 11a9 9 0 1 1 2 7M3 5v6h6 M12 7v5l3 2',
    db: 'M4 5a8 3 0 1 0 16 0 8 3 0 1 0-16 0v14a8 3 0 0 0 16 0V5 M4 12a8 3 0 0 0 16 0',
    down: 'M6 9l6 6 6-6',
    right: 'M9 6l6 6-6 6',
    left: 'M15 6l-6 6 6 6',
    close: 'M6 6l12 12M6 18L18 6',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
    ok: 'M4 12l5 5L20 6',
    up: 'M4 19L19 4M6 4h13v13',
    atom: 'M12 11.8v.4M4 4c3-3 19 10 16 16S-1 9 4 4z M20 4c-3-3-19 10-16 16S25 9 20 4z',
    orbit: 'M3 19C5-1 18-2 21 18 M3 20h18 M16 7a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
    arrow: 'M4 20L19 5 M10 5h9v9 M4 12v8h8',
    wave: 'M2 12c4 0 4-16 8-6s5 20 8 11l4-10',
    bolt: 'M14 2L4 14h7l-1 8 10-13h-7z',
    circle: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 3v9l7 4',
    rotate: 'M3 9c2-8 15-9 18 1 M21 4v6h-6M21 15c-2 8-15 9-18-1 M3 20v-6h6',
    func: 'M4 20h3c4 0 4-16 8-16h3 M5 10h11M14 15l6 6m0-6l-6 6',
    code: 'M7 6l-5 6 5 6 M17 6l5 6-5 6 M14 3l-4 18',
    box: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10',
    globe: 'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0 M3 12h18M12 3Q4 12 12 21Q20 12 12 3',
    shield: 'M12 2l8 3v6q0 6-8 11-8-5-8-11V5zM9 12l2 2 4-5',
    bars: 'M4 20v-6h3v6z M11 20V9h3v11z M18 20V3h3v17z',
    book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
    booklet: 'M4 3h16v18H4zM8 3v18M12 8h5M12 12h3',
    download: 'M12 3v12M7 10l5 5 5-5M3 16v5h18v-5',
    upload: 'M12 15V3M7 8l5-5 5 5M3 16v5h18v-5',
    copy: 'M8 8h12v13H8zM4 16V3h12',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5 M12 7v.3',
    link: 'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
    motion: 'M3 17h13M14 11l6 6-6 6 M3 11h6 M4 5h12',
    target: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  };

  static unitIcons = [
    'orbit',
    'arrow',
    'bolt',
    'motion',
    'rotate',
    'circle',
    'wave',
    'box',
    'func',
    'bars',
  ];

  // 准备界面绘图所需的资源。
  static prepare() {
    Object.assign(Icons.paths, {
      rail: 'M4 6h16M4 12h16M4 18h10',
      expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
      shrink: 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
      sort: 'M7 9l5-5 5 5M7 15l5 5 5-5',
      east: 'M3 12.4Q9 11.7 20 12M14 6.7l6.5 5.4-7 5.8',
      manage:
        'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    });
    Icons.paths.shuffle =
      'M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3.5-2 4-3m4-6c1-2 2-3 4-3h3m-4-4 4 4-4 4';
    Icons.paths.options = 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z';
    Icons.paths.flask = 'M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M7 14h10';
    // Only attach the current solution after an explicit click. Never persist this state.
    Icons.paths.eye =
      'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0';
    Icons.paths.eyeOff =
      'M3 3l18 18M9.7 5.3A10 10 0 0 1 12 5c6.4 0 10 7 10 7s-.9 1.7-2.6 3.4M6.3 6.9A17.4 17.4 0 0 0 2 12s3.6 ' +
      '7 10 7c1.9 0 3.6-.6 5-1.4M9.9 9.9a3 3 0 0 0 4.2 4.2';
    // Manual papers have their own selection, order and filters per course.
    // They never write to the practice, grading or question-history stores.
    Object.assign(Icons.paths, {
      paper: 'M5 3h10l4 4v14H5z M14 3v5h5M8 13h8m-8 4h5',
      inspect: 'M16 16l5 5M16.7 10A6.7 6.7 0 1 1 3.3 10a6.7 6.7 0 1 1 13.4 0M7 10h6m-3-3v6',
      earlier: 'M12 20V4m-7 7 7-7 7 7',
      later: 'M12 4v16m-7-7 7 7 7-7',
      stack: 'M3 6l9-4 9 4-9 4zM3 12l9 4 9-4M3 18l9 4 9-4',
    });
  }
}
