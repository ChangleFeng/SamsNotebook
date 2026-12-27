/** 人文地理原卷截图、历年 FRQ、作答和评分标准。 */
class Geography {
  static geoFirstPages = {
    F025: ['data/geo-F025-1.webp'],
    F050: ['data/geo-F050-1.webp'],
  };

  static geoPast =
    'https://apcentral.collegeboard.org/courses/ap-human-geography/exam/past-exam-questions';
  static geoKind(q, k) {
    if (k === 'F') return q.book === 'F';
    if (q.book !== 'M') return false;
    return k === 'P'
      ? Boolean(q.sample)
      : k === 'H'
        ? QuestionBank.toughIds.has(q.id)
        : k === 'L'
          ? QuestionBank.labIds.has(q.id)
          : k === 'M' && !q.web;
  }

  static geoZoneData() {
    const make = (k, icon, desc) => ({
      name: Labels.geoKinds[k],
      book: k === 'F' ? 'F' : 'M',
      icon,
      desc,
      rows: QuestionBank.questions.filter((q) => Geography.geoKind(q, k)),
    });
    return {
      hard: make(
        'H',
        'target',
        Language.english
          ? 'Try level 4–5 questions that ask you to compare scales and work through several steps.'
          : '从难度 4–5 级的选择题中抽题，练习跨尺度比较与多步推理。',
      ),
      reading: make(
        'L',
        'map',
        Language.english
          ? 'Practice reading maps, tables, photos and passages by unit. Each question comes with the material you need.'
          : '按单元练地图、统计表、景观照片和共用材料。每题都附所需的材料。',
      ),
      frq: make(
        'F',
        'booklet',
        Language.english
          ? 'Each unit includes questions that cover several topics. Each question appears only once when you ' +
              'choose all units. You can filter past FRQs by year and set.'
          : '各单元包含相关的跨单元题，全部单元按题号去重。进入题库的「历年 FRQ」可按年份和套卷练习。',
      ),
      samples: make(
        'P',
        'book',
        Language.english
          ? 'These samples come from the official AP course guide. If the same question is in your bank, your progress carries over.'
          : 'College Board 课程说明中的选择题示例。与题库重合的题目共用进度。',
      ),
    };
  }

  static geoOrigin(q) {
    if (q.year) return Language.text(q.group) + '　';
    if (q.sample && CatalogFilters.catalogState().kind === 'P')
      return q.sample.year + ' · Q' + q.sample.num + '　';
    return '';
  }

  static geoBadge(q) {
    return q.year
      ? (Language.english ? 'Past exams · ' : '历年考频 · ') + Language.text(q.chance)
      : q.sample
        ? (Language.english ? 'AP sample ' : 'CB 样题 ') + q.sample.year
        : Language.english
          ? 'No estimate yet'
          : '考查概率待定';
  }

  static geoInfo(c) {
    const f = QuestionBank.questions.filter((q) => q.year),
      years = [...new Set(f.map((q) => String(q.year)))].reverse();
    const forms = [
      ...new Set(f.filter((q) => !c.year || String(q.year) === c.year).map((q) => q.form)),
    ].sort();
    const details =
      (Language.english
        ? '<details class="cspNote"><summary>Sources and past exams</summary>'
        : '<details class="cspNote"><summary>来源、去重和考频说明</summary>') +
      (Language.english
        ? '<p>The seven units contain 475 MCQs from Drive with answers, Chinese explanations and common ' +
          'pitfalls. Handwritten responses and corrections were checked against the question. Items without a ' +
          'verified year are not labeled as exam questions. Frequency remains unknown.</p>'
        : '<p>7 个单元共 475 道 Drive 选择题，附参考答案、中文解析和易错点。批注卷含手写作答与订正，已按题面整理。没有可核实年份的题不标成实考题，考查概率保留待定。</p>') +
      (Language.english
        ? '<p>Of 36 public CB sample questions, 14 match bank items and 22 are listed separately. The urban ' +
          'population table has two sets of choices. Use the materials from the relevant year.</p>'
        : '<p>CB 的 36 道公开样题中，14 道与题库合并，22 道单独收录。城市人口表有两组选项，分开核对。旧版题目按当年的资料作答。</p>') +
      (Language.english
        ? '<p>Released FRQs come from 31 exam sets from 2001–2026. For 2020 only a'
        : '<p>历年 FRQ 来自 2001–2026 年间的 31 套公开卷。2020 年仅核到') +
      Dom.externalLink(
        'https://apcentral.collegeboard.org/media/pdf/ap-2020exam-sample-questions-human-geography.pdf',
        Language.english ? 'public sample' : '公开样题',
        'text',
      ) +
      (Language.english
        ? 'was verified and excluded. Some older materials are archived. Open any question to see exam images, ' +
          'also included in the PDF. The answer panel links to the scoring guide by page.</p>'
        : '，未计入。较早的原卷或评分资料有些由第三方存档。点击题目即可看原卷截图，下载的练习 PDF 也含原图。查看答案时可按页码打开原评分标准。</p>') +
      (Language.english
        ? '<p>Across 93 FRQs, a topic is high frequency at 5 or more appearances, medium at 3–4 and low at 1–2. ' +
          'Each question uses its main topic. Use frequency and difficulty to plan revision.'
        : '<p>同一考点在 93 道 FRQ 中出现 5 次以上（含 5 次）标高，3–4 次标中，1–2 次标低。每道题按主考点显示。考频和难度供安排复习使用。') +
      Dom.externalLink(
        Geography.geoPast,
        Language.english ? 'Past CB exams' : 'CB 历年试题',
        'text',
      ) +
      ' ' +
      Dom.externalLink(
        Courses.catalog.geo.url + '#page=167',
        Language.english ? 'Official sample' : '官方样题',
        'text',
      ) +
      '</p></details>';
    return details;
  }

  static geoPublic(url) {
    return /^https:\/\/([a-z0-9-]+\.)*collegeboard\.org\//i.test(url);
  }

  static geoPageURL(url, loc) {
    return /\.pdf($|\?)/i.test(url) ? url + '#page=' + loc.page + '&zoom=page-width' : url;
  }

  static geoLinks(q, doc) {
    const loc = q.drive;
    let s = q.web
      ? ''
      : Dom.externalLink(
          doc.url + '#page=' + loc.page,
          Dom.escape(Language.text(doc.name)) +
            ' · ' +
            QuestionSources.pageRef(loc) +
            (Language.english ? ' · Question ' : ' · 原题 ') +
            loc.num,
          'text',
        );
    if (!q.web && q.sample)
      s +=
        ' ' +
        Dom.externalLink(
          Geography.geoPageURL(QuestionBank.driveDocs[q.sample.src].url, q.sample),
          (Language.english ? 'CB sample · Q' : 'CB 样题 · 第 ') +
            q.sample.num +
            (Language.english ? ' ' : ' 题'),
          'text',
        );
    if (loc.src === '2023-1')
      s +=
        ' ' +
        Dom.externalLink(
          'https://learnlyai.co.uk/en/past-papers/ap/college-board/geography/viewer/5822',
          Language.english ? 'Another copy of the exam' : '备用原卷阅读页',
          'text',
        );
    if (q.id === 'S01' || q.id === App.data.geoBank.variant)
      s += Language.english
        ? '<small>The US–China cities table has two sets of choices. Use the version shown here.</small>'
        : '<small>中美城市表有两个选项版本，请按本页原题作答。</small>';
    return s;
  }

  static geoReader(q, doc) {
    const loc = q.drive,
      source = Geography.geoPublic(doc.url)
        ? Language.english
          ? 'Official exam'
          : '官方原卷'
        : Language.english
          ? 'Public archive'
          : '公开存档',
      pdf = /\.pdf($|\?)/i.test(doc.url);
    const prompt = q.prompt
      ? (Language.english
          ? '<details class="geoPrompt"><summary>Prompt guide</summary><p>'
          : '<details class="geoPrompt"><summary>中文审题卡</summary><p>') +
        Dom.escape(Language.text(q.prompt)) +
        '</p></details>'
      : '';
    const key = QuestionBank.bankKey('geo') + '.draft.' + q.id;
    let note = '';
    try {
      note = localStorage.getItem(key) || '';
    } catch {}
    const pad = q.year
      ? (Language.english
          ? '<label class="geoNote"><b>My answer</b><span id="geoSave">'
          : '<label class="geoNote"><b>我的作答</b><span id="geoSave">') +
        (note
          ? Language.english
            ? 'Saved in this browser'
            : '已保存在此浏览器'
          : Language.english
            ? 'Saved only here'
            : '仅存此浏览器') +
        (Language.english
          ? '</span><textarea id="geoResponse" rows="5" maxlength="14000" placeholder="Write each part ' +
            'separately. Check your work before setting your level.">'
          : '</span><textarea id="geoResponse" rows="5" maxlength="14000" placeholder="按原题小问分段写。核对后再标记掌握情况。">') +
        Dom.escape(note) +
        '</textarea></label>'
      : '';
    return (
      '<article class="geoWeb"><div class="geoHead"><div><small>© College Board · ' +
      source +
      ' · ' +
      QuestionSources.pageRef(loc) +
      '</small><h3>' +
      Dom.escape(Language.text(doc.name)) +
      (Language.english ? ' · Q ' : ' · 第 ') +
      loc.num +
      (Language.english ? ' </h3></div>' : ' 题</h3></div>') +
      Dom.externalLink(
        Geography.geoPageURL(doc.url, loc),
        pdf
          ? Language.english
            ? 'Full exam'
            : '完整原卷'
          : Language.english
            ? 'Open exam'
            : '试卷阅读页',
        'light',
      ) +
      '</div>' +
      (q.samePage
        ? Language.english
          ? '<small class="geoHint">The full exam includes answers on the same page. The image here shows only the question.</small>'
          : '<small class="geoHint">完整原卷同页含答案，本站截图只保留题目。</small>'
        : '') +
      prompt +
      pad +
      '</article>'
    );
  }

  static geoDraft(e) {
    if (
      e.target.id !== 'geoResponse' ||
      ViewState.popup !== 'practice' ||
      ViewState.course !== 'geo'
    )
      return;
    const q = PracticeView.session?.items[PracticeView.session.at];
    if (q?.book !== 'F') return;
    const k = QuestionBank.bankKey('geo') + '.draft.' + q.id;
    try {
      if (e.target.value) localStorage.setItem(k, e.target.value);
      else localStorage.removeItem(k);
      Dom.byId('geoSave').textContent = e.target.value
        ? Language.english
          ? 'Saved in this browser'
          : '已保存在此浏览器'
        : Language.english
          ? 'Answer cleared'
          : '内容已清空';
    } catch {
      Dom.byId('geoSave').textContent = Language.english
        ? 'This browser can’t save your work. Copy your answer first.'
        : '浏览器无法保存，请先复制作答';
    }
  }

  static geoAnswerSource(a) {
    if (!a.url) return '';
    return Dom.externalLink(
      Geography.geoPageURL(a.url, a),
      Dom.escape(Language.text(a.label)) +
        (Geography.geoPublic(a.url) || a.label.includes('镜像') ? '' : ' · 存档') +
        ' · ' +
        QuestionSources.pageRef(a),
      'text keyLink',
    );
  }

  static geoAnswer(q, a) {
    return (
      (Language.english
        ? '<div class="answerRow"><b>How to approach it</b>'
        : '<div class="answerRow"><b>参考思路</b>') +
      Geography.geoAnswerSource(a) +
      '</div>' +
      '<div class="answerText"><p>' +
      Translation.originalBilingual(a.answer) +
      (Language.english
        ? '</p></div><p class="answerNote"><b>Common mistake </b>'
        : '</p></div><p class="answerNote"><b>易错点　</b>') +
      Translation.originalBilingual(a.trap) +
      '</p>' +
      (!a.url
        ? Language.english
          ? '<p class="answerNote">No accessible scoring guide has been verified. The approach above is a study aid.</p>'
          : '<p class="answerNote">这道题尚未核到可打开的评分文件，以上为整理的答题思路。</p>'
        : '')
    );
  }

  // 页面启动时绑定一次事件。
  static listen() {
    // A failed image should not hide later pages or prevent a student from keeping a draft.
    document.addEventListener(
      'error',
      (e) => {
        const img = e.target;
        if (
          img?.tagName !== 'IMG' ||
          img.parentElement?.id !== 'paperZoom' ||
          ViewState.course !== 'geo'
        )
          return;
        if (img.hasAttribute('srcset')) {
          img.removeAttribute('srcset');
          return;
        }
        const msg = document.createElement('p');
        msg.className = 'geoImageError';
        msg.setAttribute('role', 'status');
        msg.textContent =
          img.alt +
          (Language.english
            ? 'couldn’t load. Open the question again or use the exam link below.'
            : '未能加载。请重新打开本题，或用下方链接查看原卷。');
        img.replaceWith(msg);
      },
      true,
    );
  }
}
