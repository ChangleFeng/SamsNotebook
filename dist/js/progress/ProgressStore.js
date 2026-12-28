/** 本地保存、校验和合并等级、笔记及复习记录。 */
class ProgressStore {
  static storageKey = 'zhitu.ap.atlas.v1';
  static persistent = true;
  static data = {
    version: 1,
    events: [],
    notes: {},
    sync: true,
    scores: [],
    review: [],
    csaReview: [],
    mechReview: [],
    cspReview: [],
    geoReview: [],
    bcReview: [],
    emReview: [],
    p2Review: [],
    p1Review: [],
  };

  static savedView = {};

  static validLevel(v) {
    return Number.isInteger(v) && v >= 0 && v <= 5;
  }

  static newId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  }

  static moment(v) {
    return new Date(v).toLocaleString(Language.english ? 'en-US' : 'zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  static validTime(x) {
    return Number.isSafeInteger(x) && x > 0 && x <= Date.now() + 86400000;
  }

  // 旧备份没有 scores。仅保留对错与题目索引，不保存所选选项。
  static validateScores(scores = []) {
    const invalid = () => new Error(Language.english ? 'Invalid question scores' : '选择题判分记录损坏');
    if (!Array.isArray(scores)) throw invalid();
    const rows = new Map();
    for (const { id, time, course, topic, ref, correct } of scores) {
      if (typeof id !== 'string' || !/^[a-z0-9-]{5,60}$/.test(id) ||
          !ProgressStore.validTime(time) || typeof correct !== 'boolean' ||
          typeof course !== 'string' || !Object.hasOwn(App.data.reviewIndex, course) ||
          typeof ref !== 'string' || !Object.hasOwn(App.data.reviewIndex[course], ref) ||
          typeof topic !== 'string' || !App.data.reviewIndex[course][ref].includes(topic))
        throw invalid();
      rows.set(id, { id, time, course, topic, ref, correct });
    }
    return [...rows.values()];
  }

  // 逐项检查备份格式。保留旧版本的等级、时间和笔记。
  static validate(obj) {
    if (
      obj?.version !== 1 ||
      !Array.isArray(obj.events) ||
      !obj.notes ||
      typeof obj.notes !== 'object' ||
      typeof obj.sync !== 'boolean'
    )
      throw Error(Language.english ? 'Check your backup file' : '备份格式不对');
    let events = obj.events.map((e) => {
      const source = e.source === 'coach' ? 'previous' : e.source;
      if (
        !Object.hasOwn(Courses.byKey, e.key) ||
        !ProgressStore.validTime(e.time) ||
        !['self', 'previous', 'reset', 'inherit'].includes(source) ||
        typeof e.id !== 'string' ||
        !/^[a-z0-9-]{5,60}$/.test(e.id) ||
        typeof e.why !== 'string' ||
        e.why.length > 1400 ||
        !(['inherit', 'reset'].includes(source)
          ? e.level === null
          : ProgressStore.validLevel(e.level))
      )
        throw Error(Language.english ? 'We couldn’t read this record' : '记录无法识别');
      return {
        id: e.id,
        key: e.key,
        time: e.time,
        source,
        level: e.level,
        why: source === 'previous' ? '' : e.why,
      };
    });
    let notes = {};
    for (let [key, o] of Object.entries(obj.notes)) {
      if (
        !Object.hasOwn(Courses.byKey, key) ||
        typeof o.text !== 'string' ||
        o.text.length > 12000 ||
        !ProgressStore.validTime(o.time)
      )
        throw Error(Language.english ? 'We couldn’t read this note' : '笔记格式不对');
      notes[key] = {
        text: o.text,
        time: o.time,
      };
    }
    return {
      version: 1,
      sync: obj.sync,
      events,
      notes,
      scores: ProgressStore.validateScores(obj.scores),
      review: ReviewLog.reviewData(obj.review),
      csaReview: ReviewLog.reviewData(obj.csaReview, 'csa'),
      mechReview: ReviewLog.reviewData(obj.mechReview, 'mech'),
      cspReview: ReviewLog.reviewData(obj.cspReview, 'csp'),
      geoReview: ReviewLog.reviewData(obj.geoReview, 'geo'),
      bcReview: ReviewLog.reviewData(obj.bcReview, 'bc'),
      emReview: ReviewLog.reviewData(obj.emReview, 'em'),
      p2Review: ReviewLog.reviewData(obj.p2Review, 'p2'),
      p1Review: ReviewLog.reviewData(obj.p1Review, 'p1'),
    };
  }

  static combine(a, b) {
    const notes = {
      ...a.notes,
    };
    for (let [key, n] of Object.entries(b.notes))
      if (!notes[key] || notes[key].time < n.time) notes[key] = n;
    const events = [...new Map(a.events.concat(b.events).map((e) => [e.id, e])).values()].sort(
      (x, y) => x.time - y.time,
    );
    const mergeLogs = (k) =>
      [...new Map([...(a[k] || []), ...(b[k] || [])].map((e) => [e.id, e])).values()].sort(
        (x, y) => x.time - y.time,
      );
    return {
      version: 1,
      sync: a.sync,
      events,
      notes,
      scores: mergeLogs('scores'),
      review: mergeLogs('review'),
      csaReview: mergeLogs('csaReview'),
      mechReview: mergeLogs('mechReview'),
      cspReview: mergeLogs('cspReview'),
      geoReview: mergeLogs('geoReview'),
      bcReview: mergeLogs('bcReview'),
      emReview: mergeLogs('emReview'),
      p2Review: mergeLogs('p2Review'),
      p1Review: mergeLogs('p1Review'),
    };
  }

  static save() {
    try {
      if (!ProgressStore.persistent) {
        Levels.indexGrades();
        return;
      }
      let old = localStorage.getItem(ProgressStore.storageKey);
      if (old)
        ProgressStore.data = ProgressStore.combine(
          ProgressStore.data,
          ProgressStore.validate(JSON.parse(old)),
        );
      localStorage.setItem(ProgressStore.storageKey, JSON.stringify(ProgressStore.data));
    } catch {
      ProgressStore.persistent = false;
      Dom.notify(
        Language.english
          ? 'This browser can’t save your work. Download a backup in Settings.'
          : '当前浏览器无法保存，请到进度管理导出备份',
      );
    }
    Levels.indexGrades();
  }

  // 恢复本机保存的状态。
  static restore() {
    try {
      let saved = localStorage.getItem(ProgressStore.storageKey);
      if (saved) ProgressStore.data = ProgressStore.validate(JSON.parse(saved));
      localStorage.setItem(ProgressStore.storageKey, JSON.stringify(ProgressStore.data));
      ProgressStore.savedView =
        JSON.parse(localStorage.getItem(ProgressStore.storageKey + '.ui') || '{}') || {};
      if (Courses.courseIds.includes(ProgressStore.savedView.course)) {
        ViewState.course = ProgressStore.savedView.course;
        ViewState.page =
          ['catalog', 'compose'].includes(ProgressStore.savedView.page) &&
          ['mech', 'stats', 'bc', 'csp', 'geo', 'p1', 'p2', 'em', 'csa'].includes(
            ViewState.course,
          )
            ? ProgressStore.savedView.page
            : 'map';
      }
      if (Courses.catalog[ViewState.course].units[ProgressStore.savedView.unit])
        ViewState.unitIndex = Number(ProgressStore.savedView.unit);
      if (ProgressStore.savedView.mode === 'list') ViewState.mapMode = 'list';
    } catch {
      ProgressStore.persistent = false;
    }
  }
}
