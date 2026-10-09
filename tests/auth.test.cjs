const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');
function setup(options={}) {
 const elements={regEmail:{value:'student@example.test',checkValidity:()=>true},regPassword:{value:'valid123'},loginEmail:{value:'student@example.test',checkValidity:()=>true},loginPassword:{value:'valid123'},authButton:{disabled:false},popup:{textContent:'',className:'',classList:{add(){}}}};
 let calls=0;let redirect=null;
 const auth={getSession:async()=>({data:{session:null},error:null}),signUp:async()=>{calls++;return options.result||{data:{session:null},error:null};},signInWithPassword:async()=>{calls++;if(options.throwError)throw new Error('Network');return options.result||{data:{session:{user:{id:'user'}}},error:null};}};
 const context=vm.createContext({document:{getElementById:id=>elements[id]},supabaseClient:{auth},window:{location:{replace:url=>redirect=url}},setTimeout:()=>1,clearTimeout(){}});
 vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../app.js'),'utf8'),context);
 return {context,elements,calls:()=>calls,redirect:()=>redirect};
}
test('short password is rejected before registration request',async()=>{
 const app=setup();app.elements.regPassword.value='123';await app.context.register();assert.equal(app.calls(),0);assert.match(app.elements.popup.textContent,/minimal 6/);
});
test('empty email is rejected before authentication',async()=>{
 const app=setup();app.elements.loginEmail.value=' ';await app.context.login();assert.equal(app.calls(),0);assert.match(app.elements.popup.textContent,/wajib/);
});
test('registration requiring confirmation stays on page',async()=>{
 const app=setup();await app.context.register();assert.equal(app.calls(),1);assert.equal(app.redirect(),null);assert.match(app.elements.popup.textContent,/konfirmasi/);assert.equal(app.elements.authButton.disabled,false);
});
test('registration with a session redirects to dashboard',async()=>{
 const app=setup({result:{data:{session:{user:{id:'user'}}},error:null}});await app.context.register();assert.equal(app.redirect(),'dashboard.html');
});
test('failed login does not redirect',async()=>{
 const app=setup({result:{data:{session:null},error:{message:'Invalid credentials'}}});await app.context.login();assert.equal(app.redirect(),null);assert.equal(app.elements.authButton.disabled,false);
});
test('network failure releases login button and reports error',async()=>{
 const app=setup({throwError:true});await app.context.login();assert.equal(app.elements.authButton.disabled,false);assert.match(app.elements.popup.textContent,/terhubung/);
});
test('successful login redirects',async()=>{
 const app=setup();await app.context.login();assert.equal(app.redirect(),'dashboard.html');
});
