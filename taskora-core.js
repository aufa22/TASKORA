/* Shared state rules for the browser and Node tests. */
(function (root) {
  'use strict';
  const DAY_MS = 86400000;
  function localDay(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  }
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y,m,d] = value.split('-').map(Number);
    const date = new Date(Date.UTC(y,m-1,d));
    return date.getUTCFullYear()===y && date.getUTCMonth()===m-1 && date.getUTCDate()===d;
  }
  function dayNumber(value) { return Date.parse(`${value}T00:00:00Z`)/DAY_MS; }
  function initialState() { return {tasks:[],focusByDay:{},activeDays:[],sessionsByDay:{},mood:''}; }
  function normalize(value) {
    const state = initialState();
    if (!value || typeof value!=='object') return state;
    state.tasks = (Array.isArray(value.tasks)?value.tasks:[]).filter(t=>t && typeof t.id==='string' && typeof t.text==='string' && t.text.trim()).map(t=>({
      id:t.id,text:t.text.slice(0,300),done:t.done===true,
      priority:['low','medium','high'].includes(t.priority)?t.priority:'medium',
      deadline:validDate(t.deadline||'')?t.deadline:''
    })).filter((t,i,a)=>a.findIndex(v=>v.id===t.id)===i);
    for (const key of ['focusByDay','sessionsByDay']) {
      if (value[key] && typeof value[key]==='object') for (const [day,n] of Object.entries(value[key])) {
        if (validDate(day) && Number.isFinite(n) && n>=0) state[key][day]=Math.floor(n);
      }
    }
    state.activeDays = [...new Set((Array.isArray(value.activeDays)?value.activeDays:[]).filter(validDate))].sort();
    state.mood = ['😊','🙂','😐','😡'].includes(value.mood)?value.mood:'';
    return state;
  }
  function storageKey(userId) {
    if (!userId || typeof userId!=='string') throw new Error('User ID diperlukan.');
    return `taskora:v2:${userId}`;
  }
  function loadState(storage,userId) {
    const raw=storage.getItem(storageKey(userId));
    try { return normalize(JSON.parse(raw)); } catch { return initialState(); }
  }
  function saveState(storage,userId,state) { storage.setItem(storageKey(userId),JSON.stringify(state)); }
  function streak(state,today=localDay()) {
    const days=new Set(state.activeDays.map(dayNumber));
    let current=dayNumber(today);
    if (!days.has(current)) current--;
    let count=0;
    while (days.has(current)) {count++; current--;}
    return count;
  }
  function recordFocus(state,today=localDay()) {
    state.focusByDay[today]=(state.focusByDay[today]||0)+25;
    state.sessionsByDay[today]=(state.sessionsByDay[today]||0)+1;
    if (!state.activeDays.includes(today)) state.activeDays.push(today);
    return state.sessionsByDay[today]%3===0?30:5;
  }
  function updateTask(state,id,patch) {
    const task=state.tasks.find(t=>t.id===id);
    if (!task) return false;
    Object.assign(task,patch);return true;
  }
  function recommend(state,mood) {
    const priority=mood==='😊'?'high':mood==='😡'?'low':'medium';
    return state.tasks.find(t=>!t.done && t.priority===priority)||null;
  }
  function timer(initialSeconds=1500) {
    return {phase:'focus',seconds:initialSeconds,endAt:null};
  }
  function start(timerState,now=Date.now()) {
    if (timerState.endAt!==null) return false;
    timerState.endAt=now+timerState.seconds*1000;return true;
  }
  function tick(timerState,now=Date.now()) {
    if (timerState.endAt===null) return null;
    timerState.seconds=Math.max(0,Math.ceil((timerState.endAt-now)/1000));
    if (timerState.seconds>0) return null;
    timerState.endAt=null;
    return timerState.phase;
  }
  const api={localDay,validDate,initialState,normalize,storageKey,loadState,saveState,streak,recordFocus,updateTask,recommend,timer,start,tick};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.TaskoraCore=api;
})(typeof window!=='undefined'?window:globalThis);
