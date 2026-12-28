/** 将 data-act 操作分配到导航、评级、练习和组卷功能。 */
class Actions {
  // 根据按钮的操作名分派处理逻辑。
  static async action(act, id) {
    if (act === 'language') return Language.changeLanguage();
    if (['home', 'course', 'tab', 'unit', 'focusMap'].includes(act)) window.scrollTo?.(0, 0);
    if (act !== 'rail' && Dom.byId('studio')?.classList?.contains?.('railShown'))
      Navigation.toggleRail(false);
    switch (act) {
      case 'rail':
        Navigation.toggleRail();
        break;
      case 'focusMap':
        KnowledgeMap.focusedMap = !KnowledgeMap.focusedMap;
        Layout.render();
        document.querySelector('.focusTool')?.focus?.({
          preventScroll: true,
        });
        break;
      default:
        return act.startsWith('pk')
          ? PaperActions.paperAction(act, id)
          : act.startsWith('cat')
            ? CatalogActions.catalogAction(act, id)
            : act.startsWith('learn')
              ? ReviewPlan.learnAction(act, id)
              : PracticeActions.bankAction(act, id);
      case 'home':
        Layout.switchTo(ViewState.course);
        break;
      case 'courses':
        Search.courseModal();
        break;
      case 'course':
        if (!(await CoursePacks.navigate(id))) return;
        Layout.switchTo(
          id,
          ViewState.page === 'compose' && QuestionBank.hasBank(id) ? 'compose' : 'map',
        );
        break;
      case 'tab':
        ViewState.page = id;
        Layout.render();
        break;
      case 'cat':
        Overview.sectionType = id;
        Layout.render();
        break;
      case 'threshold':
        Overview.threshold = Number(id);
        Layout.render();
        break;
      case 'unit':
        if (ViewState.page === 'compose' && QuestionBank.hasBank()) {
          PaperActions.paperUnit(Courses.catalog[ViewState.course].units[+id].id);
          break;
        }
        ViewState.unitIndex = Number(id);
        ViewState.mapPage = 0;
        ViewState.page = 'map';
        Layout.render();
        document.querySelector('.unitlist .selected')?.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
        });
        break;
      case 'batch':
        ViewState.mapPage = Number(id);
        Layout.render();
        document.querySelector('.atlasPanel')?.scrollIntoView?.({
          block: 'start',
        });
        break;
      case 'mode':
        ViewState.mapMode = id;
        Layout.render();
        break;
      case 'search':
        Search.searchModal();
        break;
      case 'dismiss':
        Dialogs.dismiss();
        break;
      case 'open':
        if (Courses.byKey[id] && !(await CoursePacks.navigate(Courses.byKey[id].k))) return;
        TopicDetails.open(id);
        break;
      case 'back': {
        let prev = ViewState.trail.pop();
        ViewState.selectedRow = null;
        TopicDetails.open(prev);
        break;
      }
      case 'close':
        Dialogs.closeSheet();
        break;
      case 'rate':
        Levels.rate(ViewState.selectedRow.key, Number(id));
        Layout.refresh();
        Dom.notify(
          (Language.english ? 'Level set to L' : '自评已更新为 L') +
            id +
            ' · ' +
            Labels.levels[Number(id)],
        );
        break;
      case 'reset':
      case 'inherit':
        Levels.rate(ViewState.selectedRow.key, null, act);
        Layout.refresh();
        Dom.notify(
          act === 'reset'
            ? Language.english
              ? 'Rating cleared'
              : '已标为待验证'
            : Language.english
              ? 'Mechanics sync restored'
              : '已恢复跟随力学',
        );
        break;
      case 'rubric':
        Levels.rubric();
        break;
      case 'night':
        Appearance.toggle();
        break;
      case 'offline':
        Offline.open();
        break;
      case 'offlineOpen':
      case 'offlinePractice':
        return Offline.study(id, act === 'offlinePractice');
      case 'offlineSave':
        return Offline.save(id);
      case 'offlineStop':
        if (Offline.task) {
          Offline.task.paused = true;
          Offline.task.controller.abort();
        }
        break;
      case 'offlineRemove':
        return Offline.remove(id);
      case 'manage':
        Backup.manage();
        break;
      case 'sync':
        ProgressStore.data.sync = !ProgressStore.data.sync;
        ProgressStore.save();
        Layout.refresh();
        Backup.manage();
        break;
      case 'export':
        Backup.download();
        break;
      case 'import':
        Dom.byId('file').click();
        break;
      case 'merge':
        ProgressStore.data = ProgressStore.combine(ViewState.pending, ProgressStore.data);
        ProgressStore.data.sync = ViewState.pending.sync;
        ProgressStore.save();
        Dialogs.dismiss();
        Layout.refresh();
        Dom.notify(Language.english ? 'Records combined' : '备份已合并');
        break;
    }
  }
}
