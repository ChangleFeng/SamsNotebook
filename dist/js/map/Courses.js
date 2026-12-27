/** 从考纲建立主题、目标和技能索引，并关联两门力学的共同内容。 */
class Courses {
  static catalog;
  static topicBridge;
  static goalBridge;
  static byKey = {};
  static courseIds;

  static currentUnit() {
    return Courses.catalog[ViewState.course].units[ViewState.unitIndex];
  }

  static unitName(k, u) {
    return (k === 'csp' ? 'Big Idea ' : 'Unit ') + u.id;
  }

  // 为所有课程创建可查找的考点、学习目标和技能。
  static indexCourses() {
    Courses.catalog = App.data.courses;
    Courses.topicBridge = App.data.bridge;
    Courses.goalBridge = App.data.loBridge;
    Courses.courseIds = Object.keys(Courses.catalog);
    for (let [k, c] of Object.entries(Courses.catalog)) {
      c.ts = [];
      c.ls = [];
      c.ss = [];
      c.rows = [];
      function add(type, x, suffix, extra = {}) {
        let key = k + '-' + type + '-' + suffix;
        if (Courses.byKey[key])
          throw Error((Language.english ? 'This code is already in use ' : '重复代码 ') + key);
        let row = Object.assign(
          x,
          {
            k,
            key,
            type,
          },
          extra,
        );
        Courses.byKey[key] = row;
        c.rows.push(row);
        return row;
      }
      for (let skill of c.skills)
        c.ss.push(
          add('s', skill, skill.id, {
            ts: [],
          }),
        );
      for (let u of c.units)
        for (let t of u.topics) {
          c.ts.push(
            add('t', t, t.id, {
              u,
              ls: [],
              ss: t.skills.map((s) => Courses.byKey[k + '-s-' + s]),
            }),
          );
          for (let skill of t.ss) skill.ts.push(t);
          for (let [id, cn, sk] of t.los) {
            let row = add(
              'l',
              {
                id,
                cn,
              },
              t.id + '-' + id,
              {
                u,
                t,
                sk,
              },
            );
            t.ls.push(row);
            c.ls.push(row);
          }
        }
    }
    for (let r of Courses.catalog.p1.rows) {
      let base =
        r.type === 'l'
          ? Courses.catalog.mech.ls.find((x) => x.id === Courses.goalBridge[r.id])
          : Courses.byKey[
              'mech-' + r.type + '-' + (r.type === 's' ? r.id : Courses.topicBridge[r.id])
            ];
      if (base) r.base = base.key;
    }
  }
}
