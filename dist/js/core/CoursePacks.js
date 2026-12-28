/** 共用课程索引常驻。切换成功后再替换视图，避免网络失败或快速切课破坏草稿。 */
class CoursePacks {
  static payloads = {};
  static inflight = new Map();
  static loaded = new Map();
  static navigation = 0;

  static async unpack(encoded) {
    const bytes = Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).json();
  }

  static url(id) {
    return './data/banks/' + id + '.js?v=' + App.data.banks[id].rev;
  }

  static async read(id) {
    if (!Object.hasOwn(CoursePacks.payloads, id)) {
      await new Promise((resolve, reject) => {
        const tag = document.createElement('script');
        tag.src = CoursePacks.url(id);
        const finish = (error) => {
          tag.remove?.();
          error ? reject(new Error('Failed to load ' + id)) : resolve();
        };
        tag.onload = () => finish(!Object.hasOwn(CoursePacks.payloads, id));
        tag.onerror = () => finish(true);
        document.head.appendChild(tag);
      });
    }
    const encoded = CoursePacks.payloads[id];
    delete CoursePacks.payloads[id];
    const piece = await CoursePacks.unpack(encoded);
    if (piece.bank.bank.length !== App.data.banks[id].count) throw Error('Wrong course version');
    Object.assign(App.data.answers, piece.answers);
    Object.assign(App.data.assetPaths, piece.assets);
    QuestionBank.byCourse[id] = piece.bank;
    if (id === 'geo') App.data.geoBank = piece.bank;
    CoursePacks.loaded.set(id, piece);
    return piece;
  }

  static load(id) {
    if (!QuestionBank.hasBank(id) || CoursePacks.loaded.has(id)) return CoursePacks.loaded.get(id);
    if (!CoursePacks.inflight.has(id))
      CoursePacks.inflight.set(id, CoursePacks.read(id).finally(() => CoursePacks.inflight.delete(id)));
    return CoursePacks.inflight.get(id);
  }

  static async navigate(id) {
    const ticket = ++CoursePacks.navigation;
    if (!Object.hasOwn(Courses.catalog, id)) return false;
    const waiting = QuestionBank.hasBank(id) && !CoursePacks.loaded.has(id);
    const box = Dom.byId('page');
    if (waiting) {
      box.setAttribute('aria-busy', 'true');
      document.documentElement.dataset.loadingBank = 'true';
    }
    try {
      await CoursePacks.load(id);
      return ticket === CoursePacks.navigation;
    } catch {
      if (ticket === CoursePacks.navigation)
        Dom.notify(Language.english ? 'Course unavailable. Connect to download it first.' : '题库加载失败，请联网重试或切换到已缓存的课程。');
      return false;
    } finally {
      if (ticket === CoursePacks.navigation) {
        box.removeAttribute('aria-busy');
        delete document.documentElement.dataset.loadingBank;
      }
    }
  }
}
