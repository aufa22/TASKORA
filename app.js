'use strict';
let popupTimeout;
let authBusy = false;
function showPopup(message, type='success') {
  const popup=document.getElementById('popup');
  clearTimeout(popupTimeout);
  popup.textContent=message;
  popup.className=`popup ${type}`;
  popupTimeout=setTimeout(()=>popup.classList.add('hidden'),6000);
}
async function authenticate(mode) {
  if (authBusy) return;
  const prefix=mode==='register'?'reg':'login';
  const emailInput=document.getElementById(`${prefix}Email`);
  const passwordInput=document.getElementById(`${prefix}Password`);
  const email=emailInput.value.trim();
  const password=passwordInput.value;
  if (!email || !password) return showPopup('Email dan password wajib diisi','error');
  if (!emailInput.checkValidity()) return showPopup('Format email tidak valid','error');
  if (mode==='register' && password.length<6) return showPopup('Password minimal 6 karakter','error');
  if (!supabaseClient) return showPopup('Layanan akun belum tersedia. Periksa koneksi lalu coba lagi.','error');
  authBusy=true;
  const button=document.getElementById('authButton');button.disabled=true;
  try {
    const {data,error}=mode==='register'
      ?await supabaseClient.auth.signUp({email,password})
      :await supabaseClient.auth.signInWithPassword({email,password});
    if (error) {
      showPopup(mode==='register'?error.message:'Login gagal. Periksa email, password, dan konfirmasi email.','error');
      return;
    }
    if (data.session) window.location.replace('dashboard.html');
    else if (mode==='register') {
      passwordInput.value='';
      showPopup('Pendaftaran diproses. Periksa email konfirmasi sebelum login.');
    } else showPopup('Sesi belum tersedia. Silakan coba login kembali.','error');
  } catch {
    showPopup('Tidak dapat terhubung ke layanan akun. Silakan coba lagi.','error');
  } finally {authBusy=false;button.disabled=false;}
}
function register() {return authenticate('register');}
function login() {return authenticate('login');}
(async function restoreSession() {
  if (!supabaseClient) return showPopup('Layanan akun belum tersedia. Periksa koneksi lalu coba lagi.','error');
  try {
    const {data,error}=await supabaseClient.auth.getSession();
    if (!error && data.session) window.location.replace('dashboard.html');
  } catch {showPopup('Tidak dapat memeriksa sesi. Silakan coba login.','error');}
})();
