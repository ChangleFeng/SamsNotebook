/** 读书小人、课程人物、道具与手绘表情。 */
class StickFigures {
  static lineInk(d, w = 2.6, fill = 'none') {
    return '<path d="' + d + '" stroke-width="' + w + '" fill="' + fill + '"/>';
  }

  static inkGroup(transform, shapes) {
    return '<g transform="' + transform + '">' + shapes + '</g>';
  }

  static markerInk = 'var(--hi)';

  static face(x, y, scale = 1, lean = 0, look = 'right') {
    const p = StickFigures.lineInk,
      front = look === 'front',
      eyes = front
        ? 'M-5-2l.1 2m10-2v2'
        : look === 'down'
          ? 'M-7 1q2 3 4 0m6 0q2 3 4 0'
          : 'M1-3v2m8-3v2';
    return StickFigures.inkGroup(
      'translate(' + x + ' ' + y + ') rotate(' + lean + ') scale(' + scale + ')',
      p(
        'M-2 -15C8 -16 16 -9 15 0C15 9 9 15 0 15C-10 16 -16 8 -15 -1Q-14 -14 -2 -15Z',
        2.8,
        '#fffefb',
      ) +
        p(eyes, 2.8) +
        p(front || look === 'down' ? 'M-4 6q4 4 8-.5' : 'M2 5q4 3 8-1', 1.6) +
        p('M-10-12q-4-3-4-7m6 6q-1-6 3-8', 1.85),
    );
  }

  static glint(x, y, s = 1) {
    return StickFigures.inkGroup(
      'translate(' + x + ' ' + y + ') scale(' + s + ')',
      StickFigures.lineInk(
        'M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z',
        1.65,
        StickFigures.markerInk,
      ),
    );
  }

  static scarf(x, y) {
    return StickFigures.inkGroup(
      'translate(' + x + ' ' + y + ')',
      StickFigures.lineInk(
        'M-3 0Q-12-1-17-6L-29-4 -24 0 -29 4Q-20 8-12 5L-3 3Z',
        1.8,
        StickFigures.markerInk,
      ) + StickFigures.lineInk('M-6-2Q-1 0 6-2L7 3Q0 6-7 3Z', 2, StickFigures.markerInk),
    );
  }

  static pencil(x, y, a, s = 1) {
    return StickFigures.inkGroup(
      'translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s + ')',
      StickFigures.lineInk('M-5 3L-4-41 0-51 5-41 5 4Q1 8-5 3Z', 1.95, StickFigures.markerInk) +
        StickFigures.lineInk('M-4-41L0-51 5-41Z M-5-4H5V4Q0 8-5 4Z', 1.6, 'white') +
        StickFigures.lineInk('M-1-48L0-51 2-48Z', 1.1, 'currentColor') +
        StickFigures.lineInk('M-1-39V-7M-4-1H4', 1.2),
    );
  }

  static bulb(x, y, s) {
    return StickFigures.inkGroup(
      'translate(' + x + ' ' + y + ') scale(' + s + ') rotate(14)',
      StickFigures.lineInk(
        'M-5 8C-5 3-12 0-10-8C-8-18 8-19 10-8C12 0 5 2 5 8Z',
        2.1,
        StickFigures.markerInk,
      ) +
        StickFigures.lineInk(
          'M-5 11h10m-9 3h8m-6 3h4M0 7V0L-4-4M0 0L4-5M-17-2l-5 1M-14-14l-4-4M0-22v-5M15-13l5-4M16-1l6 2',
          1.9,
        ),
    );
  }

  static readerBook(x, y, a = 0) {
    return StickFigures.inkGroup(
      'translate(' + x + ' ' + y + ') rotate(' + a + ')',
      StickFigures.lineInk('M-22-4Q-14-6 0 0Q11-5 21-5L19 10 1 16-20 12Z', 1.8, 'white') +
        StickFigures.lineInk(
          'M-24-1Q-15-2 0 4Q14-2 24-2L22 14Q11 15 0 21L-21 15Z',
          2.2,
          StickFigures.markerInk,
        ) +
        StickFigures.lineInk('M0 5V20M-18 5l9 3m-9-1 4 2', 1.35),
    );
  }

  static marginStudent(k) {
    const p = StickFigures.lineInk;
    const feet = p('M36 83L33 103 19 125l-7-1M33 103L54 113 58 126l7-1', 3.4);
    const shadow = p('M9 129Q28 127 67 129M19 133l31-1', 1.4);
    const standing = shadow + feet;
    let body = '';
    switch (k) {
      case 'mech':
        body =
          shadow +
          p(
            'M44 76Q35 88 32 103L17 119 9 118 10 114M32 103L49 106 58 125 66 125M40 81Q31 85 19 80L11 72M41 82L58 74 67 57',
            3.3,
          ) +
          StickFigures.scarf(43, 76) +
          StickFigures.face(43, 59, 1.02, -8) +
          p('M66 57l-1-6m2 5 5-4M8 87l8 2M6 94h15M2 100h8', 1.8) +
          p('M68 44q3-11 12-18', 1.7) +
          p('M64 36l3-6M72 31l4-6', 1.5) +
          StickFigures.inkGroup(
            'translate(-11 -2)',
            p('M90 25q-8-3-6-10t10-5q8 4 4 11-3 6-8 4Z', 1.9, StickFigures.markerInk) +
              p('M86 13q3 2 11 7M93 10l-4 13', 1.2),
          );
        break;
      case 'stats':
      case 'bc':
        body =
          standing +
          p('M36 83L37 66M36 81Q19 87 27 100M37 82L55 88 68 78', 3.25) +
          StickFigures.scarf(37, 71) +
          StickFigures.face(37, 54, 1.04, -7) +
          (k === 'stats'
            ? p('M63 82L157 74', 2.35) + p('M157 74h.3', 5) + p('M54 42l4-7m1 12 8-3', 1.8)
            : StickFigures.pencil(61, 85, 42, 1.04)) +
          p('M67 78l2-1', 4.6);
        break;
      case 'p1':
      case 'em':
      case 'cyber':
        body =
          standing +
          p('M36 83L38 67M36 80Q22 84 21 96M38 83L53 91 64 74', 3.2) +
          StickFigures.scarf(37, 72) +
          StickFigures.face(38, 54, 1.06, 3) +
          (k === 'p1'
            ? p('M64 78L71 61M68 36h6m-3 2v5', 2.3) +
              p('M71 42a10 10 0 1 0 1 0Z', 2.1, StickFigures.markerInk) +
              p('M71 47v5l-4 2', 1.6)
            : k === 'em'
              ? p('M60 57L74 32 71 48 81 47 62 71 68 55Z', 2, StickFigures.markerInk) +
                p('M59 39l-3-6m22 27 6 3', 2)
              : p('M60 80L74 60', 4) +
                p('M79 37a14 14 0 1 0 .1 28 14 14 0 1 0-.1-28', 2.45, 'var(--wash)') +
                p('M72 51q1-7 7-8', 2.3)) +
          p('M62 76l2-2', 4.4);
        break;
      case 'p2':
        body =
          standing +
          p('M36 83L34 71M36 85L18 82 11 68M37 83Q56 82 67 64', 3.35) +
          StickFigures.scarf(35, 73) +
          StickFigures.face(35, 56, 1, -6) +
          p('M60 36q9 9 0 17M66 29q15 16 1 31M72 23q20 22 1 42', 2.25) +
          StickFigures.glint(14, 36, 0.65);
        break;
      case 'geo':
        body =
          standing +
          p('M16 75Q5 74 5 99Q11 107 24 103L26 79Z', 2.2, StickFigures.markerInk) +
          p('M7 92l7 1m-7 4 7 1', 1.5) +
          p('M34 72L34 104M34 81L24 74M36 84L50 91M37 83L70 92', 3.3) +
          StickFigures.face(34, 54, 1.08, 5) +
          p('M44 73L57 79 68 73 81 79 76 100 63 95 54 101 41 95Z', 2, 'white') +
          p('M57 79l-3 22m14-28-5 22M49 82q3 9 10 3t13 2', 1.4) +
          p('M18 47Q27 28 46 43L55 50Q38 44 18 47Z', 1.9, StickFigures.markerInk);
        break;
      default:
        body =
          shadow +
          p(
            'M31 71Q30 84 29 95L15 122 9 122M29 95L33 125l7-1M31 81l18 11 13-1M31 84l10 10 18-2',
            3.1,
          ) +
          p('M40 98h42v4H40ZM46 102l1 23m27-23 3 23', 2.3) +
          StickFigures.scarf(31, 72) +
          StickFigures.face(32, 54, 1.07, 6) +
          p('M47 97L72 97 81 73 61 73 53 94 43 94Z', 2, StickFigures.markerInk) +
          p('M66 86l1-2', 3.6) +
          StickFigures.glint(75, 51, 0.86);
    }
    return '<g class="marginStudent" aria-hidden="true">' + body + '</g>';
  }

  static readingStudent(brand = false) {
    const p = StickFigures.lineInk;
    return (
      StickFigures.seatedLegs +
      p('M55 66L57 42M55 47Q31 43 32 59M57 48Q78 44 79 59', brand ? 3.8 : 3.2) +
      StickFigures.face(55, brand ? 27 : 29, brand ? 1.15 : 1.02, -5, 'down') +
      StickFigures.readerBook(55, 46, -2) +
      p('M32 56l3 1M78 55l-3 1', brand ? 6 : 5.2) +
      StickFigures.glint(brand ? 22 : 17, 32, brand ? 0.95 : 0.8) +
      p(
        brand ? 'M79 26l7-8m-4 15 9-2M75 18l1-8' : 'M80 28l8-8m-4 15 13-2M73 20l2-8',
        brand ? 3 : 2.2,
      )
    );
  }

  static seatedLegs = StickFigures.lineInk(
    'M56 65L39 70 27 79 21 76M55 65L69 69 79 80 86 78',
    3.5,
  );
  static readerMark =
    '<svg class="readerMark" viewBox="90.5 71.5 725 725" width="51" height="51" fill="#000" stroke="none" ' +
    'aria-hidden="true" focusable="false"><ellipse cx="233.95" cy="248.7" rx="46.45" ry="45"/>' +
    '<ellipse cx="672.4" cy="248.7" rx="46.45" ry="45"/>' +
    '<path d="M189.5 489.5C358 724 535 725 716.7 479.8" fill="none" stroke="#000" stroke-width="1.25" ' +
    'vector-effect="non-scaling-stroke"/></svg>';
  static mapStudent(pose) {
    const p = StickFigures.lineInk;
    let body = '';
    const legs = StickFigures.seatedLegs;
    switch (pose % 4) {
      case 0:
        body = StickFigures.readingStudent();
        break;
      case 1:
        body =
          p(
            'M55 45L55 62M55 62L43 69 40 75 34 75M55 62L65 68 69 75 76 74M54 49q-12 1-18-15m20 15q11 7 25-6',
            3.35,
          ) +
          StickFigures.face(54, 29, 0.97, -10) +
          StickFigures.scarf(54, 46) +
          StickFigures.bulb(88, 31, 0.93) +
          StickFigures.glint(20, 29, 0.65);
        break;
      case 2:
        body =
          legs +
          p('M57 41L54 65M56 50L40 57 26 50M56 49L69 58 79 52', 3.3) +
          StickFigures.face(54, 28, 1.05, 6, 'front') +
          StickFigures.pencil(75, 66, 17, 1.1) +
          p('M78 53l3-3M24 50l2 1', 4.7) +
          StickFigures.glint(19, 28) +
          StickFigures.glint(98, 42, 0.65);
        break;
      case 3:
        body =
          legs +
          p('M48 41L52 65M50 49l-17 4 7-14M51 48L74 61', 3.3) +
          StickFigures.face(48, 26, 1, 4) +
          p('M32 64h23L61 43 87 42 81 66 31 67Z', 2.35, StickFigures.markerInk) +
          p('M71 54l1-1', 4.4) +
          StickFigures.glint(86, 23) +
          p('M24 24l-8-3m9-4-6-7', 2.2);
    }
    return (
      '<svg class="mapMascot" viewBox="0 0 110 86" fill="none" stroke="currentColor" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body +
      '</svg>'
    );
  }
}
