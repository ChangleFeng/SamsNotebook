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
    const allowed = new Map(
      (k === 'csa'
        ? App.data.csaBank.bank
        : Physics.isPhysicsBank(k)
          ? App.data.physicsBanks?.[k]?.bank || []
          : k === 'bc'
            ? App.data.bcBank.bank
            : k === 'geo'
              ? App.data.geoBank.bank
              : k === 'csp'
                ? App.data.cspBank.bank
                : k === 'mech'
                  ? App.data.bank
                  : App.data.statsBank.bank
      ).map((q) => [q.id, q.topics]),
    );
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
        !(['a', 'b'].includes(ref) || allowed.get(ref)?.includes(topic)) ||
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

  static latestReview() {
    const topics = new Map(),
      wrong = new Map(),
      today = ReviewLog.statDay();
    for (const e of ReviewLog.reviewLog()) {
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
      if (!['a', 'b'].includes(e.ref)) {
        if (e.value === 2) wrong.delete(e.ref);
        else wrong.set(e.ref, e);
      }
    }
    // A correct concept check should not clear a missed original item.
    const backlog = new Map();
    for (let e of wrong.values()) {
      if (!backlog.has(e.topic)) backlog.set(e.topic, []);
      backlog.get(e.topic).push(e);
      const rec = topics.get(e.topic);
      rec.due = Math.min(rec.due, ReviewLog.statDay(e.time) + 1);
      rec.step = 0;
    }
    const due = [...topics.values()].filter((e) => e.due <= today);
    return {
      today,
      topics,
      wrong,
      backlog,
      due,
    };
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
