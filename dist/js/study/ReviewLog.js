/** 记录自测结果，统计错题与待复习的考点。 */
class ReviewLog {
  static logField() {
    return ViewState.course === 'csa'
      ? 'csaReview'
      : Physics.isPhysicsBank()
        ? ViewState.course + 'Review'
        : ViewState.course === 'bc'
          ? 'bcReview'
          : ViewState.course === 'geo'
            ? 'geoReview'
            : ViewState.course === 'csp'
              ? 'cspReview'
              : ViewState.course === 'mech'
                ? 'mechReview'
                : 'review';
  }

  static reviewLog() {
    const rows = ProgressStore.data[ReviewLog.logField()] || [];
    return Calculus.calcRestricted() || Physics.edition()
      ? rows.filter((e) =>
          QuestionBank.byId[e.ref]
            ? QuestionBank.isEligible(QuestionBank.byId[e.ref])
            : !Statistics.statLesson(e.topic)?.bcOnly,
        )
      : rows;
  }

  static statDay(t = Date.now()) {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  }

  static statDate(day) {
    const d = new Date(day * 86400000);
    if (Language.english)
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
    return (
      d.getUTCMonth() +
      1 +
      (Language.english ? ' / ' : ' 月 ') +
      d.getUTCDate() +
      (Language.english ? '  ' : ' 日')
    );
  }

  static reviewData(arr, k = 'stats') {
    if (arr === undefined) return [];
    if (!Array.isArray(arr))
      throw Error(Language.english ? 'Can’t read review data' : '复测数据格式错误');
    const allowed = App.data.reviewIndex[k];
    return arr.map(({ id, time, topic, ref, value }) => {
      if (k === 'em') {
        if (ref === 'M481' && topic === '11.2') topic = '9.2';
        ref = QuestionSources.emAlias(ref);
      }
      if (k === 'bc') ref = Calculus.calcAlias(ref);
      if (k === 'mech') ref = QuestionSources.mechAlias(ref);
      if (
        typeof id !== 'string' ||
        !/^[a-z0-9-]{5,60}$/.test(id) ||
        !ProgressStore.validTime(time) ||
        typeof topic !== 'string' ||
        !Courses.byKey[k + '-t-' + topic] ||
        typeof ref !== 'string' ||
        !(['a', 'b'].includes(ref) || (Object.hasOwn(allowed, ref) && allowed[ref].includes(topic))) ||
        ![0, 1, 2].includes(value)
      )
        throw Error(Language.english ? 'Can’t read this review record' : '复测记录损坏');
      return {
        id,
        time,
        topic,
        ref,
        value,
      };
    });
  }

  // 同一道原题独立重做三次后才移出错题。沿用原记录，可从旧备份完整还原。
  static questionStates(rows = ReviewLog.reviewLog()) {
    const states = new Map();
    for (const e of rows) {
      if (e.ref === 'a' || e.ref === 'b') continue;
      const previous = states.get(e.ref);
      if (e.value !== 2) {
        states.set(e.ref, { last: e, mistake: e, streak: 0, pending: true });
      } else {
        const streak = previous?.streak == null ? null : Math.min(3, previous.streak + 1);
        states.set(e.ref, {
          last: e,
          mistake: previous?.mistake,
          streak,
          pending: streak != null && streak < 3,
        });
      }
    }
    return states;
  }

  // 题库和组卷共用同一复习状态。部分完成的错题仍归入待复测。
  static marks(rows) {
    const result = new Map();
    for (const [ref, s] of ReviewLog.questionStates(rows))
      result.set(ref, s.pending ? s.mistake.value : 2);
    return result;
  }

  static streakLabel(streak) {
    if (streak === 3) return Language.english ? 'Mastered · 3/3' : '已掌握 · 3/3';
    return (Language.english ? 'Review streak ' : '连续独立完成 ') + streak + '/3';
  }

  static latestReview() {
    const topics = new Map(),
      wrong = new Map(),
      rows = ReviewLog.reviewLog(),
      today = ReviewLog.statDay();
    for (const e of rows) {
      const prev = topics.get(e.topic),
        d = ReviewLog.statDay(e.time);
      const step =
        e.value !== 2
          ? 0
          : !prev || prev.value !== 2
            ? 0
            : Math.min(Statistics.statSteps.length - 1, prev.step + Number(d >= prev.due));
      topics.set(e.topic, {
        ...e,
        step,
        due: d + Statistics.statSteps[step],
      });
    }
    // 同一考点的其他原题或概念自测不能消除这道错题。
    const backlog = new Map();
    for (const [ref, state] of ReviewLog.questionStates(rows)) {
      if (!state.pending) continue;
      // 同一道题可以有多个考点。回到上次错题的考点，按最近重做时间安排复测。
      const e = { ...state.mistake, time: state.last.time, streak: state.streak };
      wrong.set(ref, e);
      if (!backlog.has(e.topic)) backlog.set(e.topic, []);
      backlog.get(e.topic).push(e);
      const rec = topics.get(e.topic);
      rec.due = Math.min(rec.due, ReviewLog.statDay(e.time) + 1);
      rec.step = 0;
    }
    const due = [...topics.values()].filter((e) => e.due <= today);
    return { today, topics, wrong, backlog, due };
  }

  static saveCheck(t, ref, value) {
    ProgressStore.data[ReviewLog.logField()] ??= [];
    ProgressStore.data[ReviewLog.logField()].push({
      id: ProgressStore.newId(),
      time: Date.now(),
      topic: t.id,
      ref,
      value: Number(value),
    });
    ProgressStore.save();
    const info = ReviewLog.latestReview().topics.get(t.id);
    const state = ReviewLog.questionStates().get(ref);
    if (state?.streak != null) {
      Dom.notify(
        ReviewLog.streakLabel(state.streak) +
          (state.pending
            ? (Language.english ? ' · Retry this question to continue' : ' · 重做原题可继续累计')
            : (Language.english ? ' · Removed from review' : ' · 已移出错题')),
      );
      return;
    }
    Dom.notify(
      (Language.english ? 'Saved · ' : '已记录 · ') +
        (info.due <= ReviewLog.statDay()
          ? Language.english
            ? 'More questions to review'
            : '还有错题待复测'
          : (Language.english
              ? 'Review on ' + ReviewLog.statDate(info.due)
              : ReviewLog.statDate(info.due)) + (Language.english ? '' : ' 复测')) +
        (Language.english ? ' · Your level stays the same' : ' · 掌握等级不变'),
    );
  }
}
