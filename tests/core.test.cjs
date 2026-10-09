const {test}=require('node:test');
const assert=require('node:assert/strict');
const core=require('../taskora-core.js');
test('account storage remains separate',()=>{
  const map=new Map();const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
  const state=core.initialState();state.tasks=[{id:'one',text:'Private task',priority:'high',done:false,deadline:''}];
  core.saveState(storage,'a',state);assert.equal(core.loadState(storage,'a').tasks.length,1);assert.equal(core.loadState(storage,'b').tasks.length,0);
});
test('corrupt storage falls back and malformed tasks are removed',()=>{
  assert.equal(core.loadState({getItem:()=>'{broken'},'a').tasks.length,0);
  const result=core.normalize({tasks:[null,{id:'one',text:'',done:true},{id:'two',text:'Valid',priority:'nope',deadline:'2026-02-30'}]});
  assert.equal(result.tasks.length,1);assert.equal(result.tasks[0].priority,'medium');assert.equal(result.tasks[0].deadline,'');
});
test('editing by stable ID targets the task even in a filtered list',()=>{
  const state=core.initialState();state.tasks=[{id:'done',done:true},{id:'active',done:false}];
  core.updateTask(state,'active',{done:true});assert.equal(state.tasks[1].done,true);assert.equal(state.tasks[0].done,true);
});
test('focus minutes are daily and breaks do not add focus',()=>{
  const state=core.initialState();assert.equal(core.recordFocus(state,'2026-10-09'),5);assert.equal(core.recordFocus(state,'2026-10-09'),5);assert.equal(core.recordFocus(state,'2026-10-09'),30);
  assert.equal(state.focusByDay['2026-10-09'],75);core.recordFocus(state,'2026-10-10');assert.equal(state.focusByDay['2026-10-10'],25);
});
test('streak counts unique consecutive active days',()=>{
  const state=core.initialState();core.recordFocus(state,'2026-10-08');core.recordFocus(state,'2026-10-09');core.recordFocus(state,'2026-10-09');
  assert.equal(core.streak(state,'2026-10-09'),2);assert.equal(core.streak(state,'2026-10-10'),2);assert.equal(core.streak(state,'2026-10-11'),0);
});
test('timer uses elapsed clock, ignores repeated starts and completes only once',()=>{
  const timer=core.timer();assert.equal(core.start(timer,1000),true);assert.equal(core.start(timer,2000),false);
  assert.equal(core.tick(timer,61000),null);assert.equal(timer.seconds,1440);
  assert.equal(core.tick(timer,1501000),'focus');assert.equal(core.tick(timer,1502000),null);
});
test('mood recommendation excludes completed tasks and follows priority',()=>{
  const state=core.initialState();state.tasks=[{text:'done',priority:'high',done:true},{text:'high',priority:'high',done:false},{text:'medium',priority:'medium',done:false}];
  assert.equal(core.recommend(state,'😊').text,'high');assert.equal(core.recommend(state,'🙂').text,'medium');assert.equal(core.recommend(state,'😐').text,'medium');
});
test('deadline validation handles leap years and nonexistent dates',()=>{
  assert.equal(core.validDate('2024-02-29'),true);assert.equal(core.validDate('2026-02-29'),false);assert.equal(core.validDate('2026-13-01'),false);
});
