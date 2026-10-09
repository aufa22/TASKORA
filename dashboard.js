'use strict';
const core=TaskoraCore;
let state=core.initialState();
let userId=null;
let timerState=core.timer();
let interval=null;
let shownDay=core.localDay();
function notice(message) {
  const el=document.getElementById('dashboardNotice');
  el.textContent=message;el.classList.remove('hidden');
}
function persist() {
  try {core.saveState(localStorage,userId,state);}
  catch {notice('Perubahan belum tersimpan. Penyimpanan browser tidak tersedia.');}
}
function updateStats() {
  const today=core.localDay();
  document.getElementById('totalTask').textContent=state.tasks.length;
  document.getElementById('doneTask').textContent=state.tasks.filter(t=>t.done).length;
  document.getElementById('focusTime').textContent=`${state.focusByDay[today]||0}m`;
  document.getElementById('streak').textContent=`${core.streak(state,today)} hari`;
  document.getElementById('dateNow').textContent=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
}
function taskButton(label,css,action) {
  const b=document.createElement('button');b.type='button';b.textContent=label;b.className=css;b.addEventListener('click',action);return b;
}
function renderTasks() {
  const list=document.getElementById('taskList');list.replaceChildren();
  const filter=document.getElementById('taskFilter').value;
  const visible=state.tasks.filter(t=>filter==='all'||(filter==='done'?t.done:!t.done));
  const empty=document.getElementById('emptyText');empty.hidden=visible.length>0;
  empty.textContent=state.tasks.length?'Tidak ada tugas pada filter ini':'Belum ada tugas';
  for (const task of visible) {
    const li=document.createElement('li');const row=document.createElement('div');row.className='task-item';
    const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=task.done;
    checkbox.setAttribute('aria-label',`Selesaikan ${task.text}`);
    checkbox.addEventListener('change',()=>{core.updateTask(state,task.id,{done:checkbox.checked});persist();renderTasks();});
    const text=document.createElement('span');text.className=task.done?'done':'';text.textContent=task.text;
    const detail=document.createElement('small');detail.textContent=`[${task.priority}]${task.deadline?' · 📅 '+task.deadline:''}`;text.appendChild(detail);
    if (task.deadline && !task.done) {
      const today=core.localDay();const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
      if (task.deadline<=core.localDay(tomorrow)) {
        const due=document.createElement('small');due.className='due';
        due.textContent=task.deadline<today?'Lewat deadline':task.deadline===today?'Deadline hari ini':'Deadline besok';text.appendChild(due);
      }
    }
    const buttons=document.createElement('div');buttons.className='task-buttons';
    buttons.append(taskButton('✏️ Edit','btn-edit',()=>editTask(task.id)),taskButton('✕ Hapus','btn-delete',()=>deleteTask(task.id)));
    row.append(checkbox,text,buttons);li.appendChild(row);list.appendChild(li);
  }
  updateStats();
}
function addTask() {
  if (!userId) return;
  const input=document.getElementById('taskInput');const text=input.value.trim();if (!text) return;
  const deadline=document.getElementById('taskDeadline').value;
  if (deadline && !core.validDate(deadline)) return notice('Deadline tidak valid.');
  state.tasks.push({id:crypto.randomUUID(),text:text.slice(0,300),done:false,priority:document.getElementById('taskPriority').value,deadline});
  input.value='';document.getElementById('taskDeadline').value='';persist();renderTasks();
}
function editTask(id) {
  const task=state.tasks.find(t=>t.id===id);if (!task) return;
  const result=prompt('Edit nama tugas:',task.text);if (result===null) return;
  const text=result.trim();if (!text) return notice('Nama tugas tidak boleh kosong.');
  core.updateTask(state,id,{text:text.slice(0,300)});persist();renderTasks();
}
function deleteTask(id) {state.tasks=state.tasks.filter(t=>t.id!==id);persist();renderTasks();}
function updateTimer() {
  const seconds=timerState.seconds;
  document.getElementById('timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  document.getElementById('timerStatus').textContent=timerState.phase==='focus'?'Sesi fokus':'Sesi istirahat';
  document.getElementById('startTimerButton').disabled=timerState.endAt!==null;
}
function timerTick() {
  const phase=core.tick(timerState);
  if (phase) {
    clearInterval(interval);interval=null;
    if (phase==='focus') {
      const breakMinutes=core.recordFocus(state);persist();
      timerState={phase:'break',seconds:breakMinutes*60,endAt:null};
      notice(`Sesi fokus selesai. Waktu istirahat ${breakMinutes} menit siap dimulai.`);
    } else {timerState=core.timer();notice('Istirahat selesai. Sesi fokus berikutnya siap.');}
    updateStats();
  }
  updateTimer();
}
function startTimer() {
  if (!userId || !core.start(timerState)) return;
  interval=setInterval(timerTick,250);updateTimer();
}
function resetTimer() {
  clearInterval(interval);interval=null;timerState=core.timer();updateTimer();
}
function setMood(button) {
  state.mood=button.textContent.trim();persist();renderMood();
}
function renderMood() {
  for (const b of document.querySelectorAll('.mood button')) {
    const selected=b.textContent.trim()===state.mood;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
  }
  const messages={'😊':'Semangat! Coba kerjakan tugas prioritas tinggi.','🙂':'Kerjakan tugas prioritas sedang secara bertahap.','😐':'Mulai pelan dengan tugas prioritas sedang.','😡':'Ambil jeda, lalu pilih tugas ringan jika sudah siap.'};
  const recommendation=core.recommend(state,state.mood);
  document.getElementById('moodText').textContent=(messages[state.mood]||'Pilih mood untuk rekomendasi tugas.')+(state.mood && recommendation?` Rekomendasi: ${recommendation.text}`:'');
}
async function logout() {
  resetTimer();
  try {const {error}=await supabaseClient.auth.signOut();if (error) return notice('Logout belum berhasil. Silakan coba lagi.');window.location.replace('login.html');}
  catch {notice('Tidak dapat terhubung. Silakan coba logout kembali.');}
}
async function init() {
  if (!supabaseClient) {document.body.classList.add('ready');notice('Layanan akun belum tersedia. Buka halaman login dan coba kembali.');return;}
  try {
    const {data,error}=await supabaseClient.auth.getUser();
    if (error || !data.user) {window.location.replace('login.html');return;}
    userId=data.user.id;
    try {state=core.loadState(localStorage,userId);} catch {notice('Penyimpanan browser tidak tersedia. Perubahan hanya bertahan selama halaman ini terbuka.');}
    document.getElementById('userEmail').textContent=data.user.email;
    document.body.classList.add('ready');
    document.getElementById('taskForm').addEventListener('submit',e=>{e.preventDefault();addTask();});
    document.getElementById('taskFilter').addEventListener('change',renderTasks);
    renderTasks();renderMood();updateTimer();
    supabaseClient.auth.onAuthStateChange((event,session)=>{
      if (!session || session.user.id!==userId) {clearInterval(interval);window.location.replace('login.html');}
    });
    document.addEventListener('visibilitychange',()=>{
      if (!document.hidden) {timerTick();renderTasks();}
    });
    setInterval(()=>{if (core.localDay()!==shownDay) {shownDay=core.localDay();renderTasks();}},1000);
  } catch {document.body.classList.add('ready');notice('Tidak dapat memeriksa akun. Coba muat ulang halaman.');}
}
init();
