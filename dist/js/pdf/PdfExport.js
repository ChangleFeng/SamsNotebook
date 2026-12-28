/** 读取题图，处理分页素材，下载练习和自选试卷。 */
class PdfExport {
  // 共用无损压缩，以保留题图和答案卷中的公式、细线与文字。
  static async compressPixels(w, h, raw) {
    const rgb = new Uint8Array(w * h * 3);
    for (let i = 0, j = 0; i < raw.length; i += 4) {
      rgb[j++] = raw[i];
      rgb[j++] = raw[i + 1];
      rgb[j++] = raw[i + 2];
    }
    const stream = new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'));
    return {
      w,
      h,
      pixels: new Uint8Array(await new Response(stream).arrayBuffer()),
    };
  }

  static async collectPaperImages(
    items,
    onProgress = () => {},
    cancelled = () => false,
    imageUrls = null,
  ) {
    const ctrl = new AbortController(),
      key = ViewState.course;
    const check = () => {
      if (
        ctrl.signal.aborted ||
        cancelled() ||
        ViewState.course !== key ||
        QuestionBank.activeBank !== key
      ) {
        const error = new Error(Language.english ? 'Canceled' : '已取消组卷');
        error.name = 'AbortError';
        throw error;
      }
    };
    check();
    const owners = new Map(),
      loaded = new Map();
    for (const q of items) {
      if (!q || QuestionBank.byId[q.id] !== q)
        throw new Error(
          Language.english ? 'Pick questions from this course again' : '请在当前课程重新选题',
        );
      const urls = imageUrls ? imageUrls(q) : PracticeView.imageUrls(q);
      if (!imageUrls && !urls.length && !q.reference)
        throw new Error(
          (Language.english ? 'Missing ' : '缺少 ') +
            q.id +
            (Language.english ? ' image' : ' 的原图'),
        );
      for (const u of urls) owners.set(u, q.id);
    }
    const queue = [...owners.keys()],
      total = queue.length;
    onProgress(0, total);
    async function loadImage(url) {
      const res = await fetch(url, {
        credentials: 'same-origin',
        signal: ctrl.signal,
      });
      check();
      if (!res.ok)
        throw new Error(Language.english ? 'Couldn’t download the image' : '原图下载失败');
      if (!url.endsWith('.webp')) return new Uint8Array(await res.arrayBuffer());
      const bit = await createImageBitmap(await res.blob()),
        w = bit.width,
        h = bit.height;
      const canvas = document.createElement('canvas');
      let raw;
      try {
        check();
        canvas.width = w;
        canvas.height = h;
        const cx = canvas.getContext('2d', {
          alpha: false,
        });
        cx.fillStyle = 'white';
        cx.fillRect(0, 0, w, h);
        cx.drawImage(bit, 0, 0);
        raw = cx.getImageData(0, 0, w, h).data;
      } finally {
        bit.close();
        canvas.width = 0;
        canvas.height = 0;
      }
      return PdfExport.compressPixels(w, h, raw);
    }
    async function pull() {
      while (queue.length) {
        check();
        const url = queue.pop();
        let image;
        try {
          image = await loadImage(url);
        } catch (error) {
          check();
          throw new Error(
            owners.get(url) +
              (Language.english ? ' image didn’t load. Try again.' : ' 的题图加载失败，请重试'),
            {
              cause: error,
            },
          );
        }
        check();
        loaded.set(url, image);
        onProgress(loaded.size, total);
      }
    }
    try {
      await Promise.all(
        Array.from(
          {
            length: Math.min(4, total),
          },
          pull,
        ),
      );
      check();
      return loaded;
    } catch (error) {
      ctrl.abort();
      throw error;
    }
  }

  static async exportPickedPaper(items, onProgress = () => {}, cancelled = () => false) {
    if (!Array.isArray(items) || !items.length)
      throw new Error(Language.english ? ' Pick at least one question' : '请先勾选题目');
    const key = ViewState.course,
      selected = items.slice();
    if (new Set(selected.map((q) => q?.id)).size !== selected.length)
      throw new Error(
        Language.english ? 'This test includes the same question twice' : '试卷中存在重复题目',
      );
    const loaded = await PdfExport.collectPaperImages(selected, onProgress, cancelled);
    if (ViewState.course !== key || QuestionBank.activeBank !== key || cancelled()) {
      const error = new Error(Language.english ? 'Canceled' : '已取消组卷');
      error.name = 'AbortError';
      throw error;
    }
    return PdfLayout.create(selected, loaded, {
      picked: true,
    });
  }

  static printing = false;

  static async downloadSet() {
    if (!PracticeView.session || PdfExport.printing) return;
    const current = PracticeView.session,
      key = ViewState.course;
    const button = document.querySelector('[data-act="savePractice"]');
    PdfExport.printing = true;
    if (button) button.disabled = true;
    try {
      const loaded = await PdfExport.collectPaperImages(
        current.items,
        (done, total) => {
          if (button)
            button.textContent =
              (Language.english ? 'Making your test ' : '正在制卷 ') + done + ' / ' + total;
        },
        () => current !== PracticeView.session || ViewState.course !== key,
      );
      if (current !== PracticeView.session || ViewState.course !== key) return;
      const url = URL.createObjectURL(PdfLayout.create(current.items, loaded));
      const { scope, format } = PracticeView.session.s;
      const title = current.s.offline ? 'Offline' :
        ViewState.course === 'csp'
          ? format === 'F'
            ? 'Create'
            : 'MCQ'
          : scope.zone === 'hard'
            ? 'Challenge_MCQ'
            : scope.zone === 'lab' && format === 'M'
              ? 'Lab_MCQ'
              : {
                  M: 'MCQ',
                  F: 'FRQ',
                  E: 'Lab_FRQ',
                }[format];
      const tag = scope.zoneUnit ? '_U' + scope.zoneUnit : '';
      const a = document.createElement('a');
      a.href = url;
      a.download =
        'SamsNotebook_' +
        (Physics.isPhysicsBank()
          ? Physics.physicsEnglish().replaceAll(' ', '_')
          : ViewState.course === 'bc'
            ? 'Calculus_AB_BC'
            : ViewState.course === 'geo'
              ? 'Human_Geography'
              : ViewState.course === 'csa'
                ? 'CSA'
                : ViewState.course === 'csp'
                  ? 'CSP'
                  : ViewState.course === 'stats'
                    ? 'Statistics'
                    : 'Mechanics') +
        '_' +
        title +
        tag +
        '_' +
        PracticeView.session.items[0].id +
        '_' +
        PracticeView.session.items.length +
        'Q.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 90000);
    } catch (error) {
      if (error.name !== 'AbortError')
        Dom.notify(
          Language.english
            ? 'Some images didn’t load. Check your connection and try again.'
            : '原题图片未能完整加载，请检查网络后重新导出。',
        );
    } finally {
      PdfExport.printing = false;
      if (button) {
        button.disabled = false;
        button.innerHTML =
          Dom.icon('download', 16) +
          (Language.english ? 'Download PDF' : DrawPicker.scopeTitle(current.s) + ' 试卷 PDF');
      }
    }
  }
}
