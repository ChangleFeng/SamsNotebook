/** 按用户选择保存到当前浏览器。不同课程的学习记录独立于离线文件。 */
class Offline {
  static task = null;
  static message = '';
  static get root() { return new URL('./', document.baseURI); }
  static name(k) { return 'sams-offline-v1-' + Offline.root.pathname + '-' + k; }
  static marker(k) { return new URL('__offline_course__/' + k, Offline.root).href; }
  static supported() {
    return typeof navigator !== 'undefined' && 'serviceWorker' in navigator &&
      typeof caches !== 'undefined' && window.isSecureContext;
  }
  static async saved() {
    const result = {};
    if (!Offline.supported()) return result;
    try {
      const keys = await caches.keys();
      for (const id of Courses.courseIds) {
        const name = Offline.name(id);
        if (!keys.includes(name)) continue;
        const marker = await caches.match(Offline.marker(id), { cacheName: name });
        result[id] = marker ? await marker.json() : { scope: 'partial' };
      }
    } catch {}
    return result;
  }
  static async available() {
    return Object.entries(await Offline.saved())
      .filter(([id,v]) => v.scope !== 'partial' && v.rev === App.data.banks[id]?.rev).map(([id]) => id);
  }
  static open() {
    const en = Language.english;
    Dialogs.modal('offline', en ? 'Offline study' : '离线学习',
      '<div id="offlineBody" class="offlineBody"></div>', 'offModal');
    Offline.refresh();
  }
  static async refresh() {
    const saved = await Offline.saved();
    const body = Dom.byId('offlineBody');
    if (ViewState.popup !== 'offline' || !body) return;
    const en = Language.english, k = ViewState.course, pack = App.data.banks[k];
    const count = pack ? PaperSelection.current().ids.length : 0;
    const task = Offline.task;
    const button = (act, title, param = '', style = 'light') => Dom.button(act, title, style, param);
    const list = Object.entries(saved).map(([id, item]) => {
      const label = item.scope === 'partial' ? (en ? 'Incomplete · resume to finish' : '未完成 · 可续存')
        : item.rev !== App.data.banks[id]?.rev ? (en ? 'Update needed' : '题库有更新')
        : item.scope === 'full' ? (en ? 'Full course' : '整门课') + (item.ids?.length ? (en ? ' · Test ' : ' · 已选 ') + item.ids.length : '')
        : (en ? 'Selected questions · ' : '选题 · ') + item.count;
      return '<div class="offRow"><span>' + Dom.escape(Courses.catalog[id].name) + '<small>' +
        label + '</small></span>' +
        (!task && item.scope !== 'partial' && item.rev === App.data.banks[id]?.rev
          ? (item.scope === 'full' ? button('offlineOpen', en ? 'Open course' : '进入课程', id, 'light') : '') +
            (item.ids?.length ? button('offlinePractice', en ? 'Practice' : '离线练习', id, 'light') : '') : '') + (task ? '' : button('offlineRemove', en ? 'Remove' : '移除', id, 'text')) + '</div>';
    }).join('');
    body.innerHTML = '<div class="offlineCard"><b>' + Dom.escape(Courses.catalog[k].name) + '</b><p>' +
      (pack ? (en ? pack.count + ' questions · about ' : pack.count + ' 道题 · 题图和讲义约 ') +
      (pack.bytes / 1000000).toFixed(1) + ' MB' : (en ? 'Course map and study materials' : '课程地图与学习资料')) +
      '</p>' +
      (!Offline.supported()
        ? '<p>' + (en ? 'Open the HTTPS site in a browser that supports offline storage.' : '请用支持离线存储的浏览器打开 HTTPS 网站。') + '</p>'
        : task ? '<progress id="offBar" value="' + task.done + '" max="' + task.total + '"></progress>' +
          '<div class="offRow"><span id="offStatus" role="status"></span>' +
          button('offlineStop', en ? 'Pause' : '暂停') + '</div>'
        : '<div class="offButtons">' +
          button('offlineSave', en ? 'Save course' : '保存整门课', 'full', 'primary') +
          (count ? button('offlineSave', (en ? 'Save selected · ' : '保存已选试卷 · ') + count, 'selected') : '') +
          '</div>') + '</div>' +
      '<div role="status">' + Dom.escape(Offline.message) + '</div>' +
      (list ? '<h3>' + (en ? 'On this device' : '本机离线资料') + '</h3>' + list : '') +
      '<p class="offHint">' + (en
        ? 'Save on Wi-Fi and reopen this address in the same browser. Saving a selection replaces the previous offline test for this course. External links require internet. Clearing site data removes downloads and progress.'
        : '建议用 Wi-Fi 保存。断网后用同一浏览器打开原网址。每门课保留最近保存的一份离线试卷，含对应题图和答案资料。外部链接仍需联网。清除网站数据会同时移除缓存和学习进度。') + '</p>';
    Offline.progress();
  }
  static progress() {
    const t = Offline.task, label = Dom.byId('offStatus'), bar = Dom.byId('offBar');
    if (!t || !label || !bar) return;
    bar.max = t.total;
    bar.value = t.done;
    label.textContent = Courses.catalog[t.id].name + ' · ' + t.done + ' / ' + t.total;
  }
  static async study(id, practice) {
    if (!Object.hasOwn(Courses.catalog, id) || PaperSelection.paperRun) return;
    const item = (await Offline.saved())[id];
    if (!item || item.scope === 'partial' || item.rev !== App.data.banks[id]?.rev ||
        !(await CoursePacks.navigate(id)) || ViewState.popup !== 'offline') return;
    Layout.switchTo(id, QuestionBank.hasBank(id) ? 'catalog' : 'map');
    if (!practice) return;
    const items = item.ids.map(ref => QuestionBank.byId[ref]).filter(Boolean);
    if (!items.length) return;
    const s = RandomDraw.createDraw(RandomDraw.scopeFor(), items.length, items[0].book);
    s.offline = true;
    PracticeView.session = { items, s, at: 0, preview: true,
      label: Language.english ? 'Saved questions' : '本机已保存的选题' };
    PracticeView.render();
  }
  static files(k, ids) {
    const files = new Set();
    for (const [label, paths] of Object.entries(CoursePacks.loaded.get(k)?.assets || {})) {
      if (ids && !ids.has(label.split('-').at(-1))) continue;
      for (const p of paths) files.add(p);
    }
    if (k === 'geo') {
      for (const [ref, paths] of Object.entries(Geography.geoFirstPages))
        if (!ids || ids.has(ref)) for (const path of paths) files.add(path);
    }
    return [...files];
  }
  static shell() {
    const urls = [...document.querySelectorAll('script[src],link[rel="stylesheet"]')]
      .map(node => node.src || node.href)
      .filter(url => url.startsWith(Offline.root.href) &&
        /^(?:js\/|styles\/|data\/atlas-core\.js)/.test(url.slice(Offline.root.href.length)));
    return [...new Set([Offline.root.href, ...urls,
      ...['select-arrow','filter-arrow','topic-border'].map(id => './styles/icons/' + id + '.svg')])];
  }
  static async fill(cache, files, t, reuse) {
    const present = reuse ? new Set((await cache.keys()).map(req => req.url)) : new Set();
    let next = 0;
    const worker = async () => {
      while (!t.controller.signal.aborted && next < files.length) {
        const url = new URL(files[next++], Offline.root);
        if (!present.has(url.href)) {
          const response = await fetch(url, { signal: t.controller.signal, cache: 'no-cache' });
          const type = response.headers.get('Content-Type') || '';
          if (response.status !== 200 || (url.href !== Offline.root.href && type.includes('text/html')))
            throw Error('Offline resource unavailable');
          await cache.put(url, response);
        }
        t.done++;
        if (t.done % 4 === 0 || t.done === t.total) Offline.progress();
      }
    };
    const jobs = Array.from({ length: Math.min(files.length, 6) }, worker);
    try { await Promise.all(jobs); }
    catch (e) { t.controller.abort(); await Promise.allSettled(jobs); throw e; }
    if (t.controller.signal.aborted) throw Error('paused');
  }
  static async save(scope) {
    if (Offline.task || !Offline.supported()) return;
    const id = ViewState.course, en = Language.english;
    const ids = scope === 'selected' ? new Set(PaperSelection.current().ids) : null;
    if (ids?.size === 0) return;
    const files = Offline.files(id, ids), shell = Offline.shell(), pack = App.data.banks[id];
    if (pack) files.unshift(CoursePacks.url(id));
    const task = { id, controller: new AbortController(), done: 0, total: files.length + shell.length };
    Offline.task = task;
    Offline.message = '';
    Offline.refresh();
    try {
      const registration = await navigator.serviceWorker.register('./sw.js');
      const sw = registration.installing || registration.waiting || registration.active;
      if (!sw) throw Error('Offline worker missing');
      if (sw.state !== 'activated') await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Offline timeout')), 20000);
        const poll = () => {
          if (!['activated', 'redundant'].includes(sw.state)) return;
          clearTimeout(timer);
          sw.removeEventListener('statechange', poll);
          sw.state === 'activated' ? resolve() : reject(Error('Offline worker failed'));
        };
        sw.addEventListener('statechange', poll);
        poll();
      });
      const previous = (await Offline.saved())[id];
      const cache = await caches.open(Offline.name(id));
      await Offline.fill(await caches.open(Offline.name('app')), shell, task, false);
      await Offline.fill(cache, files, task, true);
      const same = previous?.rev === pack?.rev;
      // 只记录这次试卷及顺序，复用已下载的题图，不把旧卷题号混进来。
      const savedIds = [...(ids || [])];
      if (scope === 'full' || (same && previous?.scope === 'full')) scope = 'full';
      const lastTest = ids ? savedIds : (same && previous?.ids) || [];
      const record = { scope, rev: pack?.rev, ids: lastTest, count: lastTest.length };
      await cache.put(Offline.marker(id), new Response(JSON.stringify(record)));
      Offline.message = en ? 'Saved for offline study.' : '已保存，断网后可在这里继续学习。';
    } catch (error) {
      Offline.message = task.paused ? (en ? 'Paused. Save again to resume.' : '已暂停，再次保存即可续存。')
        : error.name === 'QuotaExceededError' ? (en ? 'Not enough browser storage.' : '浏览器存储空间不足，请先移除不用的离线资料。')
        : (en ? 'Download incomplete. Check your network and try again.' : '未保存完整，请检查网络和浏览器存储权限后重试。');
    } finally {
      Offline.task = null;
      Offline.refresh();
      if (ViewState.popup !== 'offline') Dom.notify(Offline.message);
    }
  }
  static async remove(id) {
    if (Offline.task || !Object.hasOwn(Courses.catalog, id)) return;
    const en = Language.english;
    if (!window.confirm(en ? 'Remove this offline copy? Your notes and progress will stay.' : '移除这门课的离线资料？笔记、组卷草稿和学习进度都会保留。')) return;
    await caches.delete(Offline.name(id));
    if (!Object.keys(await Offline.saved()).length) {
      await caches.delete(Offline.name('app'));
      const registration = await navigator.serviceWorker.getRegistration(Offline.root.href);
      if (registration?.active?.scriptURL === new URL('sw.js', Offline.root).href)
        await registration.unregister();
    }
    Offline.message = en ? 'Offline copy removed.' : '已移除离线资料。';
    Offline.refresh();
  }
}
