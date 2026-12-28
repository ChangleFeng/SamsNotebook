/** 按已选顺序生成独立答案卷。题库没有的答案保持空缺，不影响学生卷。 */
class AnswerSheet {
  static button(locked, hasQuestions) {
    if (locked) return '';
    const caption = Language.english ? 'Answer key PDF' : '答案卷 PDF';
    return (
      '<button class="pkMore pkAnswer" id="pkAnswer" type="button" ' +
      (hasQuestions ? '' : 'disabled ') +
      'title="' +
      (Language.english
        ? 'Download a separate PDF with available answers and explanations'
        : '单独下载答案、已有解析和评分图') +
      '">' + Dom.icon('booklet', 17) + caption + '</button>'
    );
  }

  // 公开评分来源白名单。与私人版共用代码时也不把个人网盘或带凭证的地址写入 PDF。
  static scoringHosts = new Set([
    'apcentral.collegeboard.org', 'apstudents.collegeboard.org', 'secure-media.collegeboard.org',
    'www.mymathscloud.com', 'web.archive.org', 'cdn.savemyexams.com', 'smacmathapcalculus.weebly.com',
    'files.cognitoedu.org', 'images.examples.com', 'tdfile-prod.oss-cn-beijing.aliyuncs.com',
    'mathguy.us', 'physicsphorphun.com',
  ]);

  static guideLink(address, page) {
    if (!address) return '';
    try {
      const url = new URL(address);
      if (url.protocol !== 'https:' || url.username || url.password ||
          !AnswerSheet.scoringHosts.has(url.host) ||
          (url.search && !(url.host === 'www.mymathscloud.com' && /^\?id=[a-zA-Z0-9]+$/.test(url.search))))
        return '';
      url.hash = page ? 'page=' + page : '';
      return url.href;
    } catch {
      return '';
    }
  }

  static entry(q, en = Language.english) {
    const id = QuestionBank.activeBank + '-' + q.id;
    const a = App.data.answers?.[id] || {};
    const why = a.explanation || {};
    const panels = [...(StudyGuides.staticAssets['solution-' + id] || [])];
    const rows = [];
    const add = (text, kind = 'body') => {
      if (text) rows.push({ text, kind });
    };
    const source = (q.cb || []).find((r) => r.sg) || {};
    const link = source.sg || a.url || '';
    const page = source.sg ? source.sp : a.page;
    const guide = AnswerSheet.guideLink(link, page);
    if (guide)
      add((en ? 'Open scoring guide' : '查看在线评分资料') + (page ? '  ·  p. ' + page : '') + '  ↗', 'link');
    const noGrade = a.noGrade || q.clarify?.includes('不计分');
    const missing = !panels.length && !a.answer && !why.why && !a.supplement26;
    if (noGrade) add(en ? 'Not scored' : '不计分', 'note');
    if (q.parts) add((en ? 'Check only ' : '仅核对 ') + q.parts, 'note');
    if (a.answer && q.book === 'M') {
      let label = en ? 'Answer' : '答案';
      if (noGrade || (why.caution && !a.corrected)) label = en ? 'Original key' : '原卷标注';
      else if (a.corrected) label = en ? 'Corrected answer' : '按题面订正';
      else if (a.handwritten) label = en ? 'Handwritten key' : '手写参考选项';
      else if (a.inferred || (QuestionBank.activeBank === 'geo' && !a.url))
        label = en ? 'Suggested answer' : '参考选项';
      add(label + '   ' + (q.multiple ? [...a.answer].join(' + ') : a.answer), 'key');
      if (why.verified && !a.corrected)
        add((en ? 'Checked against the question   ' : '按题面核对　') + why.verified);
    } else if (a.answer) {
      add(en ? 'Sample solution' : '参考解答', 'key');
      add(a.answer);
    }
    if (why.why) {
      if (q.book !== 'M' && a.inferred)
        add(en ? 'Suggested approach · Unofficial' : '参考思路，非官方评分', 'key');
      add(why.why);
    }
    const trap = why.trap || a.trap;
    if (trap) add((en ? 'Note   ' : '提示　') + trap, 'note');
    if (a.supplement26)
      add((en ? 'Unofficial solution   ' : '补充推导　') + a.supplement26);
    if (panels.length && a.handwritten && q.book !== 'M')
      add(en ? 'Handwritten solution' : '手写参考解答', 'key');
    if (missing && !noGrade) {
      const notice = guide
        ? (en ? 'Online reference only. No answer included offline.' : '仅收录在线评分资料，本卷未附离线答案。')
        : (en ? 'No confirmed answer in this question bank.' : '题库暂未收录已核实的答案。');
      add(notice, 'note');
    }
    return { rows, panels, guide, missing: missing && !noGrade };
  }

  // 浏览器系统字库绘制中英文、公式和上下标，沿用试卷 PDF 的无损图像与分页逻辑。
  static async textPanel(rows) {
    const canvas = document.createElement('canvas');
    const w = 1280, padding = 8, max = w - padding * 2;
    const ctx = canvas.getContext('2d', { alpha: false });
    const lines = [];
    let y = 4;
    try {
      for (const { text, kind } of rows) {
        const font = (kind === 'key' ? 'bold 30px' : kind === 'body' ? '26px' : '24px') +
          ' system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
        const ink = { key: '#09695f', body: '#1b2a37', note: '#785227', link: '#245a89' }[kind];
        const lineHeight = kind === 'key' ? 44 : 39;
        ctx.font = font;
        const line = (value) => {
          lines.push({ value, ink, font, y: y + lineHeight - 10 });
          y += lineHeight;
        };
        for (const part of String(text).split(/\r?\n/)) {
          let current = '';
          for (const word of part.match(/[a-zA-Z0-9_]+|./gu) || []) {
            if (current && ctx.measureText(current + word).width > max) {
              line(current);
              current = '';
            }
            if (ctx.measureText(word).width > max) {
              for (const ch of word) {
                if (ctx.measureText(current + ch).width > max) {
                  line(current);
                  current = '';
                }
                current += ch;
              }
            } else if (current || word.trim()) current += word;
          }
          if (current) line(current);
        }
        y += 4;
      }
      const h = y + 3;
      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      for (const row of lines) {
        ctx.fillStyle = row.ink;
        ctx.font = row.font;
        ctx.fillText(row.value, padding, row.y, max);
      }
      return PdfExport.compressPixels(w, h, ctx.getImageData(0, 0, w, h).data);
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  static async generate(items, progress, cancelled) {
    const solutions = new Map(items.map((q) => [q.id, AnswerSheet.entry(q)]));
    const loaded = await PdfExport.collectPaperImages(
      items, progress, cancelled, (q) => solutions.get(q.id).panels,
    );
    let done = 0, missing = 0;
    for (const [id, data] of solutions) {
      if (cancelled()) return;
      if (data.missing) missing++;
      if (data.rows.length) {
        const panel = 'answer-text-' + id;
        loaded.set(panel, await AnswerSheet.textPanel(data.rows));
        data.panels.unshift(panel);
      }
      progress(++done, items.length, true);
    }
    if (cancelled()) return;
    return { blob: PdfLayout.create(items, loaded, { picked: true, solutions }), missing };
  }

  static async download() {
    if (ViewState.page !== 'compose' || PaperSelection.paperRun || !QuestionBank.hasBank()) return;
    const draft = PaperSelection.current();
    if (!draft.ids.length) return;
    const items = draft.ids.map((id) => QuestionBank.byId[id]);
    const en = Language.english;
    const file = PaperSelection.paperFile(draft.name, items.length).slice(0, -4) +
      (en ? '_Answers.pdf' : '_答案卷.pdf');
    const run = (PaperSelection.paperRun = { key: ViewState.course, answers: true });
    const cancelled = () => PaperSelection.paperRun !== run ||
      ViewState.course !== run.key || ViewState.page !== 'compose';
    const progress = (n, total, text) => {
      const el = Dom.byId('pkProgress');
      if (!el || cancelled()) return;
      const label = text ? (en ? 'Answers ' : '答案卷 ') : (en ? 'Images ' : '评分图 ');
      el.textContent = total ? label + n + ' / ' + total : (en ? 'Preparing…' : '正在准备…');
    };
    try {
      PaperView.paperUpdate();
      const result = await AnswerSheet.generate(items, progress, cancelled);
      if (cancelled()) return;
      PaperActions.paperGive(result.blob, file);
      const n = result.missing;
      Dom.notify((en ? 'Answer key downloaded' : '已导出答案卷') +
        (n ? (en ? ' · ' + n + ' without offline answers' : '，其中 ' + n + ' 道未附离线答案') : ''));
    } catch (e) {
      if (!cancelled() && e.name !== 'AbortError')
        Dom.notify((en ? 'Couldn’t export answers. ' : '答案卷导出失败，') + e.message);
    } finally {
      if (PaperSelection.paperRun === run) {
        PaperSelection.paperRun = null;
        if (ViewState.page === 'compose') PaperView.paperUpdate();
      }
    }
  }
}

document.addEventListener('click', (event) => {
  if (event.target.closest?.('#pkAnswer')) AnswerSheet.download();
});
