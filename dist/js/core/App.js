/** 启动入口。加载题库，恢复进度，绑定事件，显示当前课程。 */
class App {
  static siteName = 'Sam’s Notebook';
  static data;

  // 页面与数据分开加载。题库保留原始压缩包，离线打开时也能解压。
  static async start() {
    const box = Dom.byId('page');
    const english = Language.english;
    box.textContent = english ? 'Loading your courses and questions…' : '正在加载课程和题库…';
    try {
      await App.mount(await CoursePacks.unpack(atlasArchive));
    } catch (error) {
      console.error(App.siteName + ' startup failed', error);
      const msg = english
        ? 'Couldn’t load Sam’s Notebook. Check the project files and try again.'
        : '网站加载失败，请检查项目文件后重试。';
      box.innerHTML =
        '<main style="max-width:540px;margin:16vh auto;padding:32px"><h2>' + App.siteName + '</h2><p>' +
        msg +
        '</p><button id="again">' +
        (english ? 'Try again' : '重试') +
        '</button></main>';
      Dom.byId('again').addEventListener('click', () => location.reload());
    }
  }

  // 数据准备好之后才创建索引和界面。各功能类都通过这里统一启动。
  static async mount(data) {
    App.data = { ...data, answers: {}, assetPaths: {} };

    // 准备课程、学案、学科名称和题号索引。
    Language.initDictionary();
    Labels.refresh();
    Courses.indexCourses();
    StudyGuides.loadLinks();
    QuestionBank.loadBanks();

    // 恢复本机记录后，生成对应的课程封面和语言。
    ProgressStore.restore();
    Levels.indexGrades();
    Calculus.restore();
    Icons.prepare();
    CoverArt.prepare();
    Language.initLanguages();

    // 各功能只注册一次事件，切换页面时复用。
    Routes.listen();
    Backup.listen();
    Events.listen();
    PracticeActions.listen();
    Geography.listen();
    PaperActions.listen();

    if (!(await Routes.openBankRoute(true))) {
      if (!(await CoursePacks.navigate(ViewState.course))) {
        // 上次使用的课程未缓存时仍可离线打开目录，切换到本机已有的课程。
        const saved = await Offline.available();
        const fallback = saved.find(id => Object.hasOwn(Courses.catalog, id));
        if (!fallback) throw Error('Course unavailable');
        if (!(await CoursePacks.navigate(fallback))) throw Error('Course unavailable');
        Layout.switchTo(fallback);
        Search.courseModal();
      } else Layout.render();
    }
    BrowserTools.register();
  }
}

App.start();
