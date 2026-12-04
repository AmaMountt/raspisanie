const BELLS = {
  1: { start: '08:15', end: '08:55' },
  2: { start: '09:00', end: '09:40' },
  3: { start: '09:45', end: '10:25' },
  4: { start: '10:30', end: '11:10' },
  5: { start: '11:25', end: '12:05' },
  6: { start: '12:20', end: '13:00' }
};

const SCHEDULE = {
  1: [
    { num: 1, subject: 'РоВ', room: '27 каб' },
    { num: 2, subject: 'Русский язык', room: '38 каб' },
    { num: 3, subject: 'Химия', room: '23 каб' },
    { num: 4, subject: 'Алгебра', room: '25 каб' },
    { num: 5, subject: 'История', room: '22 каб' },
    { num: 6, subject: 'Английский язык', room: '27 каб' }
  ],
  2: [
    { num: 1, subject: 'Биология', room: '23 каб' },
    { num: 2, subject: 'Литература', room: '38 каб' },
    { num: 3, subject: 'Обществознание', room: '22 каб' },
    { num: 4, subject: 'Геометрия', room: '25 каб' },
    { num: 5, subject: 'Английский язык', room: '27 каб' }
  ],
  3: [
    { num: 1, subject: 'Русский язык', room: '38 каб' },
    { num: 2, subject: 'Литература', room: '38 каб' },
    { num: 3, subject: 'Физкультура', room: 'зал' },
    { num: 4, subject: 'ОБЗР', room: '22 каб' },
    { num: 5, subject: 'Алгебра', room: '25 каб' },
    { num: 6, subject: 'География', room: '28 каб' }
  ],
  4: [
    { num: 1, subject: 'Информатика', room: '26 каб' },
    { num: 2, subject: 'Литература', room: '38 каб' },
    { num: 3, subject: 'Физика', room: '36 каб' },
    { num: 4, subject: 'История', room: '22 каб' },
    { num: 5, subject: 'Геометрия', room: '25 каб' },
    { num: 6, subject: 'РМ', room: '27 каб' }
  ],
  5: [
    { num: 1, subject: 'Английский язык', room: '27 каб' },
    { num: 2, subject: 'Русский язык', room: '38 каб' },
    { num: 3, subject: 'Физика', room: '36 каб' },
    { num: 4, subject: 'Обществознание', room: '22 каб' },
    { num: 5, subject: 'Алгебра', room: '25 каб' },
    { num: 6, subject: 'ВиС', room: '25 каб' }
  ],
  6: [],
  0: []
};

const DAYS = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

function toMin(t) {
  const parts = t.split(':');
  return Number(parts[0]) * 60 + Number(parts[1]);
}

const now = new Date();
let day = now.getDay();
const curMin = now.getHours() * 60 + now.getMinutes();

let lessons = SCHEDULE[day] || [];
let isNextDay = false;

if (lessons.length > 0) {
  const last = lessons[lessons.length - 1];
  if (curMin > toMin(BELLS[last.num].end)) {
    day = (day + 1) % 7;
    lessons = SCHEDULE[day] || [];
    isNextDay = true;
  }
}

if (lessons.length === 0) {
  for (let i = 1; i <= 7; i++) {
    const checkDay = (day + i) % 7;
    if ((SCHEDULE[checkDay] || []).length > 0) {
      day = checkDay;
      lessons = SCHEDULE[day];
      isNextDay = true;
      break;
    }
  }
}

const w = new ListWidget();
w.setPadding(12, 14, 12, 14);

const grad = new LinearGradient();
grad.colors = [new Color('#0F172A'), new Color('#1E293B')];
w.backgroundGradient = grad;

const top = w.addStack();
top.layoutHorizontally();
top.centerAlignContent();

const title = top.addText((isNextDay ? 'Далее • ' : 'Сегодня • ') + DAYS[day]);
title.font = Font.boldSystemFont(14);
title.textColor = new Color('#F8FAFC');

top.addSpacer();

let badgeText = '';
let curNum = null;
let nextNum = null;

if (!isNextDay) {
  for (const item of lessons) {
    const b = BELLS[item.num];
    const s = toMin(b.start);
    const e = toMin(b.end);
    if (curMin >= s && curMin <= e) {
      curNum = item.num;
      badgeText = 'Идёт • ' + (e - curMin) + ' мин';
      break;
    } else if (curMin < s) {
      nextNum = item.num;
      const diff = s - curMin;
      badgeText = diff <= 60 ? ('Через ' + diff + ' мин') : ('В ' + b.start);
      break;
    }
  }
}

if (badgeText) {
  const badge = top.addText(badgeText);
  badge.font = Font.semiboldSystemFont(11);
  badge.textColor = curNum ? new Color('#34D399') : new Color('#818CF8');
}

w.addSpacer(8);

const isLarge = config.widgetFamily === 'large';
let list = lessons;

if (!isLarge && lessons.length > 4) {
  let startIdx = 0;
  if (!isNextDay) {
    const target = curNum || nextNum;
    if (target) {
      const idx = lessons.findIndex(l => l.num === target);
      if (idx > 0) startIdx = Math.min(idx, lessons.length - 4);
    }
  }
  list = lessons.slice(startIdx, startIdx + 4);
}

for (const item of list) {
  const b = BELLS[item.num];
  const active = item.num === curNum;
  const next = item.num === nextNum;

  const row = w.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.setPadding(4, 6, 4, 6);
  row.cornerRadius = 8;

  if (active) row.backgroundColor = new Color('#10B981', 0.22);
  else if (next) row.backgroundColor = new Color('#6366F1', 0.22);

  const nTxt = row.addText(item.num + '.');
  nTxt.font = Font.boldSystemFont(12);
  nTxt.textColor = active ? new Color('#34D399') : next ? new Color('#A5B4FC') : new Color('#64748B');

  row.addSpacer(6);

  const sTxt = row.addText(item.subject);
  sTxt.font = (active || next) ? Font.boldSystemFont(13) : Font.mediumSystemFont(13);
  sTxt.textColor = new Color('#F1F5F9');
  sTxt.lineLimit = 1;

  row.addSpacer();

  const rTxt = row.addText(item.room + ' • ' + b.start);
  rTxt.font = Font.regularSystemFont(11);
  rTxt.textColor = new Color('#94A3B8');

  w.addSpacer(3);
}

w.refreshAfterDate = new Date(Date.now() + 10 * 60 * 1000);

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  w.presentLarge();
}
Script.complete();
