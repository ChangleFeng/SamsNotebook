/** 课程横幅、手绘英文字母和公式图案。 */
class CoverArt {
  static covers = new Map();

  static padUnit(id) {
    return String(id).padStart(2, '0');
  }

  static markerLetters = {
    A: [33, 'M1 49C5 40 12 11 17 2Q20 -3 22 11L32 48M4 33Q18 29 34 28'],
    B: [28, 'M3 2Q2 22 4 49M2 4Q27 -5 24 10C23 17 16 21 4 26Q30 16 27 34C25 46 9 49 3 48'],
    C: [28, 'M25 11C26 -4 11 -2 5 15C-5 43 9 58 26 38'],
    D: [30, 'M3 3L3 48M1 2C39 -6 35 47 3 48'],
    E: [26, 'M25 3Q14 1 4 4L3 47Q14 45 27 46M1 26Q10 23 22 23'],
    F: [25, 'M3 49Q3 27 5 4L26 2M2 25Q12 23 22 22'],
    G: [31, 'M26 11C27 -3 12 0 6 12C-5 33 5 57 21 45Q27 40 29 25L17 26M29 26L30 48'],
    H: [30, 'M3 3Q1 26 4 48M28 0L27 46M0 26Q15 22 30 23'],
    I: [9, 'M5 3C4 19 4 35 6 48'],
    J: [24, 'M22 1Q25 44 14 48C5 52 1 43 1 37'],
    K: [29, 'M4 3Q3 24 3 48M27 1L3 27Q19 36 28 49'],
    L: [25, 'M4 2Q1 23 3 47L26 45'],
    M: [39, 'M2 47L5 7Q6 -4 10 8L19 29Q25 11 31 3Q35 -1 35 11L39 48'],
    N: [31, 'M2 48Q1 20 4 4Q6 -2 9 9L27 46Q32 52 30 38Q29 15 31 1'],
    O: [33, 'M18 3C4 -1 -3 39 9 46C26 56 38 17 27 5Q23 0 17 2'],
    P: [27, 'M3 48Q2 21 5 3C31 -8 35 23 4 27'],
    Q: [34, 'M17 2C3 1 -4 39 9 46C27 56 38 10 24 3Q20 0 16 3M19 34L35 52'],
    R: [28, 'M4 49Q2 26 5 3C25 -4 37 17 5 25Q20 38 28 49'],
    S: [27, 'M24 7C18 -6 0 7 4 17C7 24 26 25 26 35C26 46 9 54 2 41'],
    T: [32, 'M0 5Q17 1 33 2M17 2Q16 25 19 47'],
    U: [31, 'M4 2C0 21 -2 50 13 48Q30 47 30 2'],
    V: [31, 'M1 4L12 44Q14 51 17 41L32 0'],
    W: [43, 'M1 3L8 43Q9 52 13 42L22 15L30 45Q32 50 34 42L43 1'],
    X: [30, 'M2 2L28 46M29 1Q18 14 1 48'],
    Y: [29, 'M1 4L14 24L30 1M14 24L12 48'],
    Z: [29, 'M0 5L29 2L1 48L30 45'],
    1: [20, 'M0 14L14 1L14 46M1 47L23 46'],
    2: [28, 'M1 13C8 -8 34 1 24 17L1 47L29 45'],
    '/': [22, 'M1 49Q10 24 21 1'],
    '&': [34, 'M32 25C25 35 13 56 4 45C-4 35 11 25 18 18C32 1 7 -5 8 10Q9 27 32 48'],
    ' ': [10, ''],
  };

  static caps(word, cl = 'scriptTitle') {
    const angles = [-3, 3, -1, -4, 2, -2, 3, 1, -2, 4, 1, -2];
    let x = 7,
      strokes = '';
    for (const [i, l] of [...word].entries()) {
      const [w, d] = CoverArt.markerLetters[l],
        a = angles[i % angles.length],
        width = [5.8, 5.1, 5.7, 5.4, 5.6][i % 5];
      if (d)
        strokes +=
          '<path transform="translate(' +
          x +
          ' ' +
          (7 + ((i * 7) % 5)) +
          ') rotate(' +
          a +
          ' ' +
          w / 2 +
          ' 24)" d="' +
          d +
          '" stroke-width="' +
          width +
          '"/>';
      x += w + 8;
    }
    return (
      '<svg class="' +
      cl +
      '" viewBox="0 0 ' +
      x +
      ' 67" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="' +
      Dom.escape(word) +
      '" width="' +
      x +
      '" height="67">' +
      strokes +
      '</svg>'
    );
  }

  static bannerNames = {
    mech: 'MECHANICS',
    stats: 'STATISTICS',
    p1: 'PHYSICS 1',
    p2: 'PHYSICS 2',
    em: 'PHYSICS C  E&M',
    bc: 'CALCULUS AB/BC',
    csa: 'COMPUTER SCIENCE A',
    csp: 'CS PRINCIPLES',
    geo: 'HUMAN GEOGRAPHY',
    cyber: 'CYBERSECURITY',
  };

  static sketches() {
    const y = StickFigures.markerInk,
      b = '#181815';
    const p = (d, w = 2, f = 'none', dash = '') =>
      '<path d="' +
      d +
      '" stroke-width="' +
      w +
      '" fill="' +
      f +
      '"' +
      (dash ? ' stroke-dasharray="' + dash + '"' : '') +
      '/>';
    const t = (x, y, str, size = 20, angle = -5) =>
      '<text transform="translate(' +
      x +
      ' ' +
      y +
      ') rotate(' +
      angle +
      ')" fill="#171715" stroke="none" font-size="' +
      size +
      '">' +
      Dom.escape(str) +
      '</text>';
    const dot = (x, y, r = 3, f = b) =>
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke-width="1.8"/>';
    const stroke = (x, z, w) =>
      '<path d="M' +
      x +
      ' ' +
      z +
      ' l' +
      (w - 1) +
      ' -4 -2 5 5 1 -5 9 -4 -2 -' +
      (w - 7) +
      ' 3 3 -5 -4 -1Z" fill="var(--hi)" stroke="none"/>';
    const hatch = (x, z, n, g = 7) =>
      p(
        Array.from(
          {
            length: n,
          },
          (_, i) => 'M' + (x + g * i) + ' ' + (z - (i % 2)) + 'l-6 7',
        ).join(''),
        1.25,
      );
    const ticks = () =>
      p(
        'M21 126Q118 124 223 125l-7-4m7 4-7 4M40 143Q39 84 40 18l-4 8m4-8 4 8M70 ' +
          '122v6m30-6v6m30-6v6m30-6v6m30-6v6M37 100h6m-6-25h6m-6-25h6',
        1.8,
      );
    const spark = (x, z, r = 1) =>
      '<g transform="translate(' +
      x +
      ' ' +
      z +
      ') scale(' +
      r +
      ')">' +
      p('M0 -10Q0 -1 8 0Q0 1 0 10Q0 2 -8 0Q-1 -2 0 -10Z', 1.7, y) +
      '</g>';
    const scatter =
      ticks() +
      p('M56 112Q116 88 204 39', 2) +
      p('M155 42V66', 1.5, 'none', '3 4') +
      [
        [63, 106],
        [74, 88],
        [88, 104],
        [106, 75],
        [116, 84],
        [136, 89],
        [145, 57],
        [155, 42],
        [168, 72],
        [182, 51],
        [203, 33],
      ]
        .map(([x, z], i) => dot(x, z, i === 7 ? 5 : 2.65, i === 7 ? y : b))
        .join('') +
      stroke(54, 24, 97) +
      t(58, 35, 'ŷ = a + bx', 19, -3) +
      t(218, 145, 'x', 16) +
      t(22, 25, 'y', 16);
    const bell =
      p('M8 120Q124 117 235 120l-7-4m7 4-8 4', 2) +
      p('M83 119L83 78Q100 39 120 38Q141 39 158 78L158 119Z', 0.6, y) +
      p('M12 118Q64 118 83 78Q100 39 120 38Q141 38 158 78Q176 118 230 118', 2.55) +
      p('M120 38v85M83 78l1 42m74-42v41', 1.4, 'none', '4 4') +
      p(
        'M87 111l26-36M93 118l23-32M103 118l12-16M125 113l26-35M131 118l22-29M142 118l12-15',
        1.15,
      ) +
      t(111, 141, 'μ', 19) +
      t(58, 141, 'μ−σ', 16) +
      t(144, 140, 'μ+σ', 16) +
      t(89, 27, '≈ 68%', 19, -3) +
      p('M167 24q23 10 12 36m-3-9 3 9 8-6', 1.6) +
      spark(47, 42, 0.8);
    const projectile =
      p('M15 124Q111 125 226 122M24 137L25 22l-4 7m4-7 4 7M225 122l-8-4m8 4-6 5', 2) +
      p('M25 124Q119 -47 207 122', 2, 'none', '7 5') +
      p('M117 38L118 123', 1.25, 'none', '3 6') +
      p('M25 124L42 94Q59 104 59 124Z', 1.6, y) +
      p('M24 125L67 45l-10 7m10-7 1 11', 2.5) +
      dot(117, 38, 7, y) +
      p('M128 38l39-1-7-5m7 5-6 5M117 53l1 26-4-6m4 6 4-7', 1.9) +
      t(10, 23, 'y', 16) +
      t(65, 111, 'θ', 17) +
      t(43, 42, 'v₀', 19) +
      t(129, 77, 'g', 18) +
      t(221, 140, 'x', 15) +
      t(126, 26, 'vₓ', 16) +
      hatch(31, 126, 25) +
      spark(199, 48, 0.84);
    const ramp =
      p('M22 128Q133 74 201 44L202 127Q116 125 22 128Z', 2) +
      hatch(34, 129, 25) +
      p('M23 128L58 111Q66 117 66 127Z', 1.7, y) +
      t(70, 120, 'θ', 17) +
      '<g transform="translate(111 65) rotate(-25)">' +
      p('M-24-18L23-19 22 19 -24 18Z', 2.1, y) +
      p('M-22 10l6-7m-5 12 12-13m-7 14 8-8m-1 8 5-5', 1.25) +
      p('M0 0V-54l-5 9m5-9 4 9', 2.35) +
      '</g>' +
      dot(111, 65, 2.6) +
      p('M111 66L112 116l-5-8m5 8 4-8', 2.3) +
      t(73, 23, 'N', 17) +
      t(120, 109, 'mg', 17) +
      t(132, 30, 'ΣF = ma', 19, -4) +
      spark(33, 72, 0.67);
    const pendulum =
      p('M38 24Q117 25 176 23M107 25L163 108', 2.3) +
      hatch(45, 16, 19) +
      dot(107, 25) +
      p('M107 28l1 107M45 104Q106 149 172 102', 1.5, 'none', '5 5') +
      p('M107 26v32q10 0 18-7Z', 1.4, y) +
      dot(163, 108, 10, y) +
      t(112, 76, 'θ', 16) +
      t(153, 63, 'L', 21) +
      t(20, 63, 'g', 20) +
      p('M43 42l1 43-6-9m6 9 5-10', 1.8) +
      spark(203, 72, 0.8);
    const spring =
      p(
        'M8 110Q111 110 216 109M26 35V110M26 73L44 72 51 54 63 90 75 53 87 90 98 54 109 91 121 56 129 73H154',
        2.1,
      ) +
      p('M154 48L207 49 208 107 154 108Z', 2.2, y) +
      hatch(19, 112, 28) +
      p('M166 32l-55 1 8 4m-8-4 7-5', 2) +
      t(172, 84, 'm', 21) +
      t(70, 29, 'F', 19) +
      t(77, 147, 'F = −kx', 19, -3) +
      spark(51, 36, 0.67);
    const wave =
      p('M13 73Q115 76 224 75l-8-4m8 4-7 4M28 124L29 17l-4 6m4-6 4 7', 1.8) +
      p('M29 74Q52 -8 79 75Z', 0.9, y) +
      p('M29 74Q52 -9 79 75T129 75T179 75T229 76', 2.25) +
      p('M54 31V13M155 31V13M55 19H154M62 15l-7 4 7 4m85-8 7 4-7 4', 1.5) +
      t(101, 15, 'λ', 15) +
      t(74, 143, 'v = fλ', 22) +
      spark(199, 30, 0.83);
    const lens =
      p('M16 78L225 77M119 10V147', 1.1, 'none', '5 5') +
      p('M118 14Q92 79 119 141Q145 78 118 14Z', 1.9, y) +
      p(
        'M34 78V38l-4 7m4-7 5 7M34 38L118 38 202 117M34 38L202 117M202 78v39l-4-7m4 7 4-7',
        1.85,
      ) +
      dot(160, 78) +
      dot(76, 78) +
      t(65, 99, 'F', 17) +
      t(159, 64, 'F', 17) +
      spark(192, 24, 0.75);
    const circuit =
      p(
        'M30 73L30 30 61 30 68 20 79 40 90 20 100 40 111 20 120 39 129 30 197 30 197 108 30 108 30 86M13 72H46M20 86H40',
        2.4,
      ) +
      t(88, 66, 'R', 17) +
      t(8, 57, '+', 17) +
      t(10, 103, '−', 16) +
      p('M151 44h31l-6 4m6-4-6-4', 1.9) +
      t(161, 65, 'I', 17) +
      stroke(67, 128, 89) +
      t(70, 140, 'V = IR', 21, -4);
    const field =
      p(
        'M68 75C81 6 166 6 179 75M68 75C96 30 152 30 179 75M68 75C81 144 166 144 179 75M68 75C96 120 152 120 ' +
          '179 75M12 75H231M68 75Q68 24 25 12M68 75Q68 125 25 138M179 75Q179 24 222 12M179 75Q179 125 222 138',
        1.5,
      ) +
      p(
        'M120 19l7 4-7 4M120 37l7 4-7 4M120 71l7 4-7 4M120 105l7 4-7 4M120 123l7 4-7 4M33 71l-7 4 7 4M218 71l-7 4 7 4',
        1.8,
      ) +
      dot(68, 75, 15, y) +
      dot(179, 75, 15, 'white') +
      p('M61 75H75M68 68V82M172 75h14', 2.2);
    const integral =
      ticks() +
      p('M70 125V82Q102 -2 159 57V125Z', 1, y) +
      p('M53 136Q62 102 70 82Q102 -2 159 57Q201 103 224 65', 2.6) +
      p(
        'M70 124V83M159 58V125M78 113L107 47M84 122L123 40M97 122L136 44M110 122L146 49M123 123L155 57M136 122L156 82M148 123L156 106',
        1.1,
      ) +
      t(64, 143, 'a', 16) +
      t(154, 143, 'b', 16) +
      t(169, 42, 'f(x)', 21) +
      t(92, 31, '∫', 29) +
      t(107, 25, 'f(x) dx', 17);
    const tangent =
      ticks() +
      p('M48 111C75 107 97 103 133 71S171 19 210 23', 2.6) +
      p('M78 123L188 16', 2.2) +
      p('M131 71l44-1V29Z', 1.4, y) +
      dot(131, 71, 3.7) +
      t(174, 58, ' Δy', 15) +
      t(143, 88, 'Δx', 16) +
      t(58, 51, 'f′(x)', 24) +
      spark(208, 119, 0.7);
    const tree =
      p('M115 37l-53 33M119 39l53 31M59 87l-26 29m33-29 27 29m77-29-25 29m31-29 25 29', 2.15) +
      dot(117, 29, 16, y) +
      [61, 173].map((x) => dot(x, 79, 13, 'white')).join('') +
      [32, 96, 142, 204].map((x) => dot(x, 123, 10, '#fff')).join('') +
      t(111, 35, '1', 17) +
      t(55, 85, '2', 17) +
      t(168, 85, '3', 17) +
      spark(57, 28, 0.74);
    const program =
      p('M20 18Q95 16 211 20L212 133Q116 135 21 132ZM21 42L210 43', 2.15, '#fff') +
      [33, 45, 57].map((x) => dot(x, 31, 2.3)).join('') +
      stroke(53, 81, 94) +
      t(37, 71, 'for (int i = 0;', 19, -2) +
      t(54, 95, 'i < n; i++)', 19, -2) +
      t(81, 118, 'sum += i;', 18, -1);
    const graph =
      p('M49 51l70-21 72 36-53 61-89-76M49 51l-17 72 106 4-19-97', 1.9) +
      [
        [49, 51],
        [119, 30],
        [191, 66],
        [138, 127],
        [32, 123],
      ]
        .map(([x, z], i) => dot(x, z, 10, i % 2 ? y : 'white'))
        .join('') +
      spark(188, 23, 0.83) +
      t(68, 118, '101', 17, -4);
    const code =
      t(10, 34, '0  1  0  0  1  1  0  1', 21, 1) +
      stroke(12, 69, 198) +
      t(12, 84, '1  1  0  1  0  0  0  1', 21, -2) +
      t(12, 128, '0  0  0  1  1  0  1  0', 21, 2);
    const lock =
      p('M77 65V44C79 0 156 0 157 44V64H143L142 44C142 20 92 20 92 44V62Z', 2.4, 'white') +
      p('M62 65L170 63 171 136Q118 133 62 136Z', 2.6, y) +
      dot(118, 91, 7) +
      p('M118 95L117 114', 6) +
      p(
        'M37 40l14 11M25 69l20-1M185 48l17-14M188 68l23-1M66 124l9-10m-6 16 15-15m-5 15 10-10',
        1.8,
      );
    const world =
      '<g transform="translate(119 74) rotate(16)">' +
      dot(0, 0, 61, 'white') +
      p(
        'M-58 -19L-31 -48 -12 -42 -9 -26 -27 -22 -24 -4 -42 1 -44 -16ZM-29 4Q-9 -1 6 18L-20 49 -21 25 -32 ' +
          '17ZM9 -55Q37 -57 53 -23L43 -17 27 -22 31 -8 14 13 0 -17 21 -33 6 -42Z',
        1.7,
        y,
      ) +
      p(
        'M0 -60C-42 -48 -44 44 0 61C45 44 42 -47 0 -60ZM-61 0Q6 15 61 0M-53 -30Q2 -14 53 -30M-53 30Q1 46 53 30M0 -61V61',
        1.35,
      ) +
      '</g>' +
      spark(38, 34, 0.85) +
      spark(197, 124);
    const city =
      p(
        'M15 123Q130 126 222 122M31 123V80H65V121M77 123V55H98V34H115V123M104 32V17M126 123V68L143 50L161 69V123M172 123V84H203V122',
        2.2,
      ) +
      p('M91 33H115V122H96L95 56H91Z', 0, y) +
      p(
        'M96 34h19v89M42 93h10m-10 11h9m36-36h16m-16 11h16m-16 11h16m-16 11h16m35-20h11m-11 11h11m-11 11h11m35-6h8m-8 9h8',
        2,
      ) +
      dot(188, 34, 11, y) +
      p('M188 16V8M213 33h-7m-35 0h-8m42-17-5 6', 1.5) +
      hatch(28, 126, 25);
    return {
      mech: [projectile, ramp],
      stats: [bell, scatter],
      p1: [pendulum, spring],
      p2: [wave, lens],
      em: [field, circuit],
      bc: [integral, tangent],
      csa: [program, tree],
      csp: [tree, graph],
      geo: [world, city],
      cyber: [lock, code],
    };
  }

  static motionNotes = {
    1: 'vₓ = {dx|dt}',
    2: 'ΣFₓ = maₓ',
    3: 'K = ½mv²',
    4: 'p = mv',
    5: 'Στ = Iα',
    6: 'Kᵣ = ½Iω²',
    7: 'T = {2π|ω}',
  };

  static unitNotes = {
    mech: CoverArt.motionNotes,
    p1: {
      ...CoverArt.motionNotes,
      1: 'v̄ = {Δx|Δt}',
      8: 'ρ = {m|V}',
    },
    p2: {
      9: 'PV = nRT',
      10: 'ΔU = qΔV',
      11: 'P = IV',
      12: 'Φ = BA cos θ',
      13: 'n = {c|v}',
      14: 'v = fλ',
      15: 'E = hf',
    },
    em: {
      8: 'F = qE',
      9: 'ΔU = qΔV',
      10: 'C = {Q|ΔV}',
      11: 'P = I²R',
      12: 'F = qv × B',
      13: 'ε = −{dΦ|dt}',
    },
    bc: {
      1: 'lim (x + 1) = 1',
      2: '{d|dx} x² = 2x',
      3: '(f ∘ g)′ = (f′ ∘ g) g′',
      4: 'a(t) = v′(t)',
      5: 'f′ > 0  ⇒  f ↗',
      6: '∫ 2x dx = x² + C',
      7: 'y = eˣ  ⇒  y′ = y',
      8: 'A = πr²',
      9: 'x = r cos θ',
      10: '1 + ½ + ¼ + ⋯ = 2',
    },
    stats: {
      1: 'z = {x − μ|σ}',
      2: 'P(Aᶜ) = 1 − P(A)',
      3: 'p̂ = {x|n}',
      4: 'x̄ = {Σxᵢ|n}',
      5: 'ŷ = a + bx',
    },
    csa: {
      1: '√(9) = 3',
      2: '0 ≤ i < n',
      3: 'A = w × h',
      4: 'i = 0, …, n − 1',
    },
    csp: {
      1: '○  →  △  →  □',
      2: '101₂ = 5₁₀',
      3: 'n mod 2 ∈ {0, 1}',
      4: '1 byte = 8 bits',
      5: '% = {part|total} × 100',
    },
    geo: {
      1: '1 ∶ 50 000',
      2: 'density = {people|area}',
      3: 'A  ↔  B',
      4: '1 km² = 100 ha',
      5: 'yield = {output|area}',
      6: 'd = vt',
      7: '{GDP|population}',
    },
    cyber: {
      1: 'A ∩ B ⊆ A',
      2: '360° = 2π rad',
      3: '2⁸ = 256',
      4: '1 KiB = 2¹⁰ B',
      5: '0 ∨ 1 = 1',
    },
  };

  static marginNote(k, id) {
    const note = CoverArt.unitNotes[k]?.[id];
    if (!note) return '';
    const code = Dom.escape(note)
      .replace(
        /₁₀|₂|₀|ₓ|ᵣ|ᵢ/g,
        (s) =>
          '<sub>' +
          {
            '₁₀': '10',
            '₂': '2',
            '₀': '0',
            ₓ: 'x',
            ᵣ: 'r',
            ᵢ: 'i',
          }[s] +
          '</sub>',
      )
      .replace(
        /\{([^{}|]+)\|([^{}|]+)\}/g,
        '<span class="inkRatio"><span>$1</span><span>$2</span></span>',
      )
      .replace('lim', '<span class="inkLimit">lim<small>x → 0</small></span>');
    const fit = note.length > 17 ? ' compact' : note.length > 12 ? ' medium' : '';
    return (
      '<div class="mapEquation' +
      fit +
      '" aria-hidden="true"><span class="inkMath">' +
      code +
      '</span></div>'
    );
  }

  static inkFigures;

  static courseHeading(c) {
    if (CoverArt.covers.has(ViewState.course)) return CoverArt.covers.get(ViewState.course);
    const facts = [
      [
        c.units.length,
        ViewState.course === 'csp'
          ? Language.english
            ? 'Big ideas'
            : '大概念'
          : Language.english
            ? 'Units'
            : '单元',
      ],
      [c.ts.length, Language.english ? 'Topics' : '主题'],
      [new Set(c.ls.map((x) => x.id)).size, Language.english ? 'Goals' : '学习目标'],
      [c.ss.length, Language.english ? 'Skills' : '技能'],
    ];
    if (QuestionBank.hasBank())
      facts.push([QuestionBank.questions.length, Language.english ? 'Questions ' : '原题']);
    const pic = (art, cl) =>
      '<svg class="engraving ' +
      cl +
      '" viewBox="0 0 ' +
      (cl === 'skLeft' ? 312 : 240) +
      ' 154" fill="none"  stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" aria-hidden="true">' +
      art +
      '</svg>';
    const [left, right] = CoverArt.inkFigures[ViewState.course],
      label = CoverArt.bannerNames[ViewState.course];
    const result =
      '<div class="cover">' +
      pic(
        StickFigures.inkGroup('translate(75 0)', left) +
          StickFigures.marginStudent(ViewState.course),
        'skLeft',
      ) +
      '<div class="coverCopy">' +
      '<h1>' +
      Dom.button(
        'courses',
        Dom.escape(c.name) + Dom.icon('down', 17),
        'courseTitle',
        '',
        (Language.english ? 'Switch courses. You’re on ' : '切换课程，当前为') + c.name,
      ) +
      '</h1>' +
      '<div class="courseEn" title="' +
      Dom.escape(c.en) +
      '">' +
      CoverArt.caps(label) +
      '</div><div class="courseFacts">' +
      facts.map(([v, n]) => '<span><b>' + v + '</b>' + n + '</span>').join('') +
      '</div></div>' +
      pic(right, 'skRight') +
      '</div>';
    CoverArt.covers.set(ViewState.course, result);
    return result;
  }

  // 准备界面绘图所需的资源。
  static prepare() {
    CoverArt.inkFigures = CoverArt.sketches();
  }
}
