/** 生成可打印的 PDF，控制题间距、页眉、笑脸、题图和分页。 */
class PdfLayout {
  // 将原题图片按打印尺寸排入页面，使用浏览器本地生成的 PDF 对象。
  static create(items, loaded, { picked = false, solutions = null } = {}) {
    if (!Array.isArray(items) || !items.length)
      throw new Error(Language.english ? ' No questions to download' : '没有可以导出的原题');
    if (!picked && ViewState.course === 'bc' && items.some((q) => !QuestionBank.isEligible(q)))
      throw new Error(
        Language.english
          ? 'Turn off “AB only” to include BC questions'
          : '只抽 AB 时不包含 BC 专属题目',
      );
    const mixed = items.some((q) => q.book !== items[0].book);
    if (mixed && !picked)
      throw new Error(
        Language.english ? 'Choose one question type to download' : '请选择同一题型导出',
      );
    const encoder = new TextEncoder(),
      bytes = (s) => encoder.encode(s),
      num = (x) => Number(x.toFixed(3));
    const objects = [
      null,
      null,
      null,
      [
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica' +
          (['geo', 'bc', 'p1', 'p2', 'em', 'csa', 'mech'].includes(ViewState.course)
            ? ' /Encoding /WinAnsiEncoding'
            : '') +
          ' >>',
      ],
      ['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'],
    ];
    const add = (...pieces) => objects.push(pieces) - 1;
    const escapePDF = (s) =>
      String(s)
        .replace(/[^ -~]/g, ' ')
        .replace(/[\\()]/g, '\\$&');
    // WinAnsi Helvetica represents © with one octal byte, not UTF-8.
    const pdfText = (s) =>
      ['geo', 'bc', 'p1', 'p2', 'em', 'csa', 'mech'].includes(ViewState.course)
        ? String(s).split('©').map(escapePDF).join('\\251')
        : escapePDF(s);
    const label = (s, x, y, size = 10, bold = false, ink = '0.104 0.184 0.225') =>
      'BT /F' +
      (bold ? 2 : 1) +
      ' ' +
      size +
      ' Tf ' +
      ink +
      ' rg ' +
      num(x) +
      ' ' +
      num(y) +
      ' Td (' +
      pdfText(s) +
      ') Tj ET\n';
    const navy = '0.101 0.164 0.218',
      teal = '0.015 0.414 0.378',
      muted = '0.320 0.397 0.435';
    function imageRef(url) {
      const arr = loaded.get(url);
      if (arr.pixels) {
        const { w, h, pixels } = arr;
        const ref = add(
          '<< /Type /XObject /Subtype /Image /Width ' +
            w +
            ' /Height ' +
            h +
            ' /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /FlateDecode /Length ' +
            pixels.length +
            ' >>\nstream\n',
          pixels,
          '\nendstream',
        );
        return {
          ref,
          ratio: h / w,
        };
      }
      const rd = new DataView(arr.buffer),
        w = rd.getUint32(16),
        h = rd.getUint32(20),
        depth = arr[24];
      if (
        rd.getUint32(0) !== 0x89504e47 ||
        !w ||
        !h ||
        arr[25] !== 3 ||
        arr[28] ||
        ![1, 2, 4, 8].includes(depth)
      )
        throw new Error(
          Language.english ? 'This image can’t be added to the PDF' : '原图格式无法嵌入 PDF',
        );
      let palette = null,
        length = 0,
        parts = [];
      for (let i = 8; i + 12 <= arr.length;) {
        let n = rd.getUint32(i),
          type = rd.getUint32(i + 4),
          start = i + 8;
        if (i + 12 + n > arr.length)
          throw new Error(Language.english ? 'Incomplete image data' : '原图片段不完整');
        if (type === 0x504c5445) palette = arr.subarray(start, start + n);
        if (type === 0x49444154) {
          parts.push(arr.subarray(start, start + n));
          length += n;
        }
        if (type === 0x49454e44) break;
        i += 12 + n;
      }
      if (!palette || palette.length % 3 || !length)
        throw new Error(Language.english ? 'Missing image or palette' : '缺少原图或调色板');
      let colors = '';
      for (let v of palette) colors += v.toString(16).padStart(2, '0');
      const ref = add(
        '<< /Type /XObject /Subtype /Image /Width ' +
          w +
          ' /Height ' +
          h +
          ' /BitsPerComponent ' +
          depth +
          ' /ColorSpace [/Indexed /DeviceRGB ' +
          (palette.length / 3 - 1) +
          ' <' +
          colors +
          '>] /Filter /FlateDecode /DecodeParms << /Predictor 15 /Colors 1 /BitsPerComponent ' +
          depth +
          ' /Columns ' +
          w +
          ' >> /Length ' +
          length +
          ' >>\nstream\n',
        ...parts,
        '\nendstream',
      );
      return {
        ref,
        ratio: h / w,
      };
    }
    // Keep all questions in draw order. Treat a question as a single block
    // unless even a fresh sheet cannot hold it. Never split through a scan.
    const pageW = 595.28,
      margin = 31,
      width = pageW - 2 * margin,
      top = 800,
      base = 39;
    const capacity = top - base,
      caption = 19,
      between = 11,
      within = 4,
      shrinkFloor = 0.91;
    const maxImage = capacity - caption;
    const blocks = [],
      pageRefs = [];
    const docName = Physics.isPhysicsBank()
      ? Physics.physicsEnglish()
      : {
          bc: 'AP CALCULUS AB/BC',
          geo: 'AP HUMAN GEOGRAPHY',
          csp: 'AP COMPUTER SCIENCE PRINCIPLES',
          stats: 'AP STATISTICS',
          csa: 'AP COMPUTER SCIENCE A',
          mech: 'AP PHYSICS C  /  MECHANICS',
        }[ViewState.course];
    const paperKind = mixed
      ? 'MIXED PAPER'
      : items[0].book === 'M'
        ? 'MCQ'
        : items[0].book === 'E'
          ? 'EXPERIMENTAL FRQ'
          : ViewState.course === 'csp'
            ? 'CREATE PRACTICE'
            : 'FRQ';
    // Minimize sheet count first, then avoid shrinking type for no page saving.
    // A variable-height row can shrink slightly; captions and gutters never do.
    function pack(rows, space, available) {
      const n = rows.length,
        best = new Array(n + 1);
      best[n] = {
        sheets: 0,
        cost: 0,
      };
      for (let i = n - 1; i >= 0; --i) {
        let fixed = 0,
          flex = 0;
        for (let j = i; j < n; j++) {
          const r = rows[j];
          fixed += r.fixed + (j > i ? space : 0);
          flex += r.flex;
          if (fixed + flex * shrinkFloor > available + 0.0001) break;
          const scale = flex ? Math.min(1, (available - fixed) / flex) : 1;
          const tail = best[j + 1],
            sheets = 1 + tail.sheets;
          const unused = Math.max(0, available - fixed - flex) / available;
          const cost =
            tail.cost +
            Math.pow(1 - scale, 2) * 320 * (j - i + 1) +
            unused * unused * (j === n - 1 ? 0.08 : 1);
          if (
            !best[i] ||
            sheets < best[i].sheets ||
            (sheets === best[i].sheets && cost < best[i].cost)
          ) {
            best[i] = {
              next: j + 1,
              sheets,
              cost,
            };
          }
        }
        if (!best[i])
          throw new Error(Language.english ? ' Can’t read the image height' : '题图高度异常');
      }
      const groups = [];
      for (let i = 0; i < n; i = best[i].next) groups.push(rows.slice(i, best[i].next));
      return groups;
    }
    items.forEach((q, qi) => {
      const urls = solutions ? solutions.get(q.id).panels : PracticeView.imageUrls(q);
      if (!urls?.length) {
        if (!q.reference)
          throw new Error(
            (Language.english ? 'Missing ' : '缺少 ') +
              q.id +
              (Language.english ? ' image' : ' 的原图'),
          );
        blocks.push({
          q,
          qi,
          ims: [],
          part: 1,
          total: 1,
          fixed: caption + 25,
          flex: 0,
        });
        return;
      }
      const panels = urls.map((url) => {
        const im = imageRef(url);
        if (!(im.ratio > 0 && Number.isFinite(im.ratio)))
          throw new Error(Language.english ? 'Can’t read the image size' : '原图尺寸异常');
        return {
          ...im,
          flex: Math.min(maxImage, im.ratio * width),
          fixed: 0,
        };
      });
      const groups = pack(panels, within, maxImage);
      groups.forEach((ims, i) =>
        blocks.push({
          q,
          qi,
          ims,
          part: i + 1,
          total: groups.length,
          fixed: caption + (ims.length - 1) * within,
          flex: ims.reduce((sum, im) => sum + im.flex, 0),
        }),
      );
    });
    const pages = pack(blocks, between, capacity);
    // Bound metadata to its column, including long lists of syllabus topics.
    const span = (s, x, y, limit, pt, bold = false, color = muted) => {
      let em = 0;
      for (const c of String(s))
        em += ' ilI.,:!/|'.includes(c)
          ? 0.29
          : 'MwWm@%'.includes(c)
            ? 0.96
            : /[A-Z]/.test(c)
              ? 0.75
              : 0.57;
      return label(s, x, y, num(Math.min(pt, limit / Math.max(0.1, em))), bold, color);
    };
    const rule = (y, x = margin, end = pageW - margin) =>
      '0.765 0.825 0.837 RG 0.55 w ' +
      num(x) +
      ' ' +
      num(y) +
      ' m ' +
      num(end) +
      ' ' +
      num(y) +
      ' l S\n';
    const pad = (n) => String(n).padStart(2, '0');
    const isDual = typeof QuestionSources.dualBank === 'function' && QuestionSources.dualBank();
    function origin(q) {
      if (q.cb && typeof ReleasedExams.cbPDFName === 'function')
        return ReleasedExams.cbPDFName(ReleasedExams.cbPrimary(q));
      if (ViewState.course === 'geo')
        return q.year
          ? 'CB ' + q.year + (q.form === 'Main' ? '' : ' Set ' + q.form)
          : q.sample
            ? 'CB sample ' + q.sample.year
            : '© College Board';
      if (isDual && q.modern) return q.legacy ? '2026 + Original' : '2026 edition';
      if (isDual) return 'Original';
      if (Physics.isPhysicsBank())
        return q.premium ? 'Premium 2027' : q.modern ? '2026 edition' : 'Original';
      return ViewState.course === 'bc' ? '© College Board' : '';
    }
    function detail(q) {
      if (isDual)
        return q.historical
          ? 'Legacy'
          : q.book === 'M'
            ? 'Unit ' + (q.unit || q.topics[0]?.split('.')[0] || '-')
            : q.cbYears
              ? 'CB: ' + q.cbYears + ' yrs'
              : '';
      if (!q.chance) return '';
      const rating = {
        高: 'High',
        中: 'Med',
        低: 'Low',
      }[q.chance];
      if (ViewState.course === 'csp') return 'AP: medium';
      return (
        (ViewState.course === 'geo'
          ? 'History: '
          : ViewState.course === 'bc'
            ? 'AP: '
            : ViewState.course === 'stats'
              ? 'S1 est. '
              : 'Est. ') + (rating || String(q.chance).replaceAll('–', '-'))
      );
    }
    // The supplied smile traced in the original coordinate space, cropped to
    // the ink. A shared vector form keeps a 6 mm mark crisp on every sheet.
    const face = bytes(
      [
        'q 1 0 0 -1 -185 670 cm 0 g 0 G',
        '187.5 248.7 m 187.5 223.85 208.3 203.7 233.95 203.7 c',
        '259.6 203.7 280.4 223.85 280.4 248.7 c',
        '280.4 273.55 259.6 293.7 233.95 293.7 c',
        '208.3 293.7 187.5 273.55 187.5 248.7 c f',
        '625.95 248.7 m 625.95 223.85 646.75 203.7 672.4 203.7 c',
        '698.05 203.7 718.85 223.85 718.85 248.7 c',
        '718.85 273.55 698.05 293.7 672.4 293.7 c',
        '646.75 293.7 625.95 273.55 625.95 248.7 c f',
        '7.5 w 0 J 189.5 489.5 m 358 724 535 725 716.7 479.8 c S Q',
      ].join('\n'),
    );
    const smile = add(
      '<< /Type /XObject /Subtype /Form /FormType 1 /BBox [0 0 536 470] /Resources << >> /Length ' +
        face.length +
        ' >>\nstream\n',
      face,
      '\nendstream',
    );
    pages.forEach((rows, i) => {
      const links = [],
        ims = [],
        first = rows[0].qi + 1,
        last = rows[rows.length - 1].qi + 1;
      const fixed = rows.reduce((sum, r) => sum + r.fixed, between * (rows.length - 1));
      const flex = rows.reduce((sum, r) => sum + r.flex, 0),
        scale = flex ? Math.min(1, (capacity - fixed) / flex) : 1;
      let code =
        'q\n' +
        span(docName, margin, 813, 292, 10.5, true, navy) +
        span(solutions ? 'ANSWER KEY' : paperKind, 336, 813, 100, 8.5, true, muted) +
        span(
          items.length + (items.length === 1 ? ' QUESTION' : ' QUESTIONS'),
          453,
          813,
          81,
          8.5,
          true,
          muted,
        ) +
        'q 0.032 0 0 0.032 547 808 cm /Smile Do Q\n';
      let y = top;
      for (const row of rows) {
        const { q, qi, part, total } = row,
          ref = q.drive,
          cb =
            q.cb && typeof ReleasedExams.cbPrimary === 'function'
              ? ReleasedExams.cbPrimary(q)
              : null;
        const heading = y - 12,
          flags = [];
        if (mixed)
          flags.push(
            q.book === 'M'
              ? 'MCQ'
              : q.book === 'E'
                ? 'LAB FRQ'
                : ViewState.course === 'csp'
                  ? 'CREATE'
                  : 'FRQ',
          );
        if (q.multiple) flags.push('SELECT TWO');
        if (ViewState.course === 'bc' && Calculus.calcOnly(q)) flags.push('BC only');
        if (q.parts) flags.push(q.parts.replaceAll('–', '-'));
        if (total > 1) flags.push('PART ' + part + '/' + total);
        const topics = 'Topic ' + q.topics.join(', '),
          tag = flags.join(mixed ? ' / ' : '  /  ');
        const notes = detail(q),
          originTag = origin(q);
        const pp = ref.only?.length
          ? ref.only.join(',')
          : ref.page + (ref.end > ref.page ? '-' + ref.end : '');
        const locator =
          cb && q.cbNew
            ? 'p. ' + pp
            : (ViewState.course === 'csp' ? 'Set ' + ref.src : ref.src) +
              '   Q' +
              ref.num +
              '   p. ' +
              pp;
        code +=
          rule(y) +
          teal +
          ' rg ' +
          margin +
          ' ' +
          num(y - 0.75) +
          ' 17 1.5 re f\n' +
          span(pad(qi + 1), margin, heading, 22, 10.5, true, teal) +
          span(q.id, 57, heading, 35, 9.5, true, navy);
        if (mixed) {
          code += span(tag + '   |   ' + topics, 96, heading, 208, 8, true, teal);
        } else {
          const flagWidth = tag ? Math.min(81, Math.ceil(tag.length * 4.7) + 6) : 0;
          if (tag) code += span(tag, 96, heading, flagWidth - 4, 8, true, teal);
          code += span(topics, 96 + flagWidth, heading, 138 - flagWidth, 8.5, false, navy);
        }
        code +=
          span(
            'Difficulty ' + q.difficulty + '/5' + (notes ? '   /   ' + notes : ''),
            mixed ? 312 : 251,
            heading,
            mixed ? 94 : 103,
            8,
          ) +
          span(
            [originTag, locator].filter(Boolean).join('   /   '),
            mixed ? 414 : 374,
            heading,
            mixed ? 150 : 190,
            8,
          );
        y -= caption;
        const guide = solutions?.get(q.id)?.guide;
        if (guide && part === 1) {
          // 第一行包含评分资料标记，打印时保留原卷页码，屏幕上可点按。
          const link = add(
            '<< /Type /Annot /Subtype /Link /Rect [' +
              [margin, num(y - 19), num(pageW - margin), num(y)].join(' ') +
              '] /Border [0 0 0] /F 0 /A << /S /URI /URI (' + escapePDF(guide) + ') >> >>',
          );
          links.push(link + ' 0 R');
        }
        if (!row.ims.length) {
          code += label(
            'See original paper, page ' + cb.page + ', question ' + cb.num + '.',
            margin + 5,
            y - 12,
            10,
            false,
            navy,
          );
          // A few legacy items only have a paper locator. Keep that sentence
          // actionable on screen with a nonprinting invisible border.
          const link = add(
            '<< /Type /Annot /Subtype /Link /Rect [' +
              (margin + 4) +
              ' ' +
              num(y - 15) +
              ' ' +
              (margin + 215) +
              ' ' +
              num(y - 2) +
              '] /Border [0 0 0] /F 0 /A << /S /URI /URI (' +
              escapePDF(ReleasedExams.cbLink(cb)) +
              ') >> >>',
          );
          links.push(link + ' 0 R');
          y -= 25;
        }
        row.ims.forEach((im, j) => {
          if (j) y -= within;
          const h = im.flex * scale,
            w = h / im.ratio;
          y -= h;
          ims.push(im);
          code +=
            'q ' +
            num(w) +
            ' 0 0 ' +
            num(h) +
            ' ' +
            num((pageW - w) / 2) +
            ' ' +
            num(y) +
            ' cm /I' +
            im.ref +
            ' Do Q\n';
        });
        if (y < base - 0.01)
          throw new Error(Language.english ? 'Page out of range' : '分页超出范围');
        y -= between;
      }
      code +=
        rule(31) +
        label(
          'QUESTION' +
            (last === first ? '  ' + pad(first) : 'S  ' + pad(first) + ' - ' + pad(last)),
          margin,
          18,
          8,
          true,
          muted,
        ) +
        label('PAGE   ' + (i + 1) + ' / ' + pages.length, 490, 18, 8.5, true, muted) +
        'Q\n';
      const stream = bytes(code),
        contentRef = add('<< /Length ' + stream.length + ' >>\nstream\n', stream, '\nendstream');
      const resources =
        '/Smile ' +
        smile +
        ' 0 R ' +
        ims.map((im) => '/I' + im.ref + ' ' + im.ref + ' 0 R').join(' ');
      const annotation = links.length ? ' /Annots [' + links.join(' ') + ']' : '';
      const pageRef = add(
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ' +
          resources +
          ' >> >> /Contents ' +
          contentRef +
          ' 0 R' +
          annotation +
          ' >>',
      );
      pageRefs.push(pageRef + ' 0 R');
    });
    objects[1] = ['<< /Type /Catalog /Pages 2 0 R >>'];
    objects[2] = [
      '<< /Type /Pages /Kids [' + pageRefs.join(' ') + '] /Count ' + pageRefs.length + ' >>',
    ];
    let len = 0,
      parts = [],
      offsets = ['0000000000 65535 f \n'];
    function write(chunk) {
      if (typeof chunk === 'string') chunk = bytes(chunk);
      parts.push(chunk);
      len += chunk.byteLength;
    }
    write('%PDF-1.5\n');
    write(new Uint8Array([37, 226, 227, 207, 211, 10]));
    for (let j = 1; j < objects.length; j++) {
      offsets.push(String(len).padStart(10, '0') + ' 00000 n \n');
      write(j + ' 0 obj\n');
      objects[j].forEach(write);
      write('\nendobj\n');
    }
    let start = len;
    write(
      'xref\n0 ' +
        objects.length +
        '\n' +
        offsets.join('') +
        'trailer\n<< /Size ' +
        objects.length +
        ' /Root 1 0 R >>\nstartxref\n' +
        start +
        '\n%%EOF\n',
    );
    return new Blob(parts, {
      type: 'application/pdf',
    });
  }
}
