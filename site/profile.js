import {gallery,names} from './avatars.js'
import {progress} from './core.js'
import {encodeWorld,decodeWorld,merge} from './progress.js'
import {configStatus,connect} from './cloud.js'
import {SUPABASE_URL as url,SUPABASE_ANON_KEY as key} from './config.js'

const labels={local:'Local Only',syncing:'Syncing…',synced:'Synced to Cloud',pending:'Sync Pending'}
const glyph={
  cloud:'M6 19a5 5 0 0 1-1-9.9A7.5 7.5 0 0 1 19 9a5 5 0 0 1-1 10H6Z M12 16V9m-3 3 3-3 3 3',
  copy:'M8 8h12v13H8z M15 5V3H3v12h2',
  enter:'M5 15v5h14v-5 M12 3v12m-4-4 4 4 4-4'
}
const svg=id=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[id]}"/></svg>`
export function profilePanel({dialog,modal,data,read,apply,switchUser,world,view,hasStorage,generation,advance,settled}){
  const config=configStatus(url,key)
  let state='local',user=null,cloud,mode=config==='ready'?'loading':config
  const find=s=>dialog.querySelector(s)
  const showing=()=>dialog.open&&!!find('.account')
  function stats(){
    const p=view(),{xp,streak}=progress(data,p)
    const scores=Object.values(p.scores),total=scores.reduce((a,b)=>a+b,0)
    const stats=[[xp.toLocaleString(),'XP'],[streak,'Day streak'],[p.done.length,p.done.length===1?'Lesson':'Lessons'],[scores.length?total+' / '+2*scores.length:'—','Quiz bests']]
    return `<div class="sync-stats">${stats.map(([amount,name])=>`<div><b>${amount}</b><small>${name}</small></div>`).join('')}</div>
      <details class="by-path"><summary>View progress by track</summary>
      ${data.paths.map(s=>{
        const finished=s.nodes.filter(n=>p.done.includes(n.id))
        return `<div class="track-row"><b>${s.title}</b><span>${finished.length} / ${s.nodes.length}</span></div>
          <progress value="${finished.length}" max="${s.nodes.length}" style="accent-color:${s.color}" aria-label="${s.title}"></progress>
          ${finished.filter(n=>p.scores[n.id]!=null).map(n=>`<div class="track-row"><small>${n.title}</small><small>${p.scores[n.id]} / 2</small></div>`).join('')}`
      }).join('')}
      <p>Best first-try answers per completed quiz. Reviews can improve a score. Older completions have no recorded score.</p></details>`
  }
  function status(next=state){
    state=next
    const label=labels[state]
    const nav=document.querySelector('button.profile')
    if(nav){nav.dataset.sync=state;nav.title='Profile / Sync · '+label}
    if(!showing())return
    const badge=find('[data-world-state]')
    if(badge)badge.textContent=!world.available?'World storage unavailable. Copy a code before leaving.':world.pending?'Island and mastery sync pending. Changes kept locally.':''
    find('.sync-state').dataset.sync=state
    find('.sync-state').textContent=label
    find('.account-name').textContent=user?.email|| (user?'Signed in':'This device')
    const message={
      loading:'Checking your session…',
      off:'Cloud sign-in is not configured. Use a code to move your progress.',
      invalid:'Cloud settings are incomplete. Code transfers are still available.',
      error:'Cloud sign-in is unavailable. Reload to retry or use a code.',
      ready:user?(state==='pending'?'Cloud save failed. Retry when connected.':state==='synced'?'Up to date at last check.':'Merging progress…'):
        'Signing in moves this device’s guest progress into your account.'
    }[mode]
    find('.sync-message').textContent=message
    const refresh=find('[data-sync-action="refresh"]')
    if(refresh)refresh.disabled=state==='syncing'
    find('.storage-note').hidden=hasStorage()
  }
  function feedback(message,error=false){
    if(!showing())return
    const el=find('.account-feedback')
    el.textContent=message
    el.classList.toggle('problem',error)
    if(message)el.scrollIntoView({block:'nearest'})
  }
  function accountControls(){
    if(mode!=='ready')return ''
    if(user)return `<div class="account-actions"><button class="chip" data-sync-action="refresh">Sync now</button>
      <button class="chip" data-sync-action="logout">Sign out</button></div>`
    return `<button class="github-sign" data-sync-action="github">${svg('cloud')} Continue with GitHub</button>
      <details class="email-access"><summary>Email and password</summary>
        <form id="account-auth" method="post">
          <label>Email<input type="email" name="email" autocomplete="username" required maxlength="254"></label>
          <label>Password<input type="password" name="password" autocomplete="current-password" required minlength="6" maxlength="256"></label>
          <div class="account-actions"><button class="primary" type="submit" value="login">Sign in</button>
          <button class="chip" type="submit" value="signup">Create account</button></div>
        </form>
      </details>`
  }
  function iconReset(){
    return '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/></svg>'
  }
  function confirmReset(){
    if(user&&(state!=='synced'||world.pending)){
      feedback('Connect and finish syncing before resetting this account. Try Sync now.',true)
      return
    }
    const account=user?.id,scope=world.scope,stats=progress(data,view()),count=view().done.length
    modal(account?'Reset synced progress?':'Reset guest progress?',`<section class="modal-body reset-confirm">
      <p><strong>${stats.xp.toLocaleString()} XP · ${count} ${count===1?'lesson':'lessons'}</strong></p>
      <p>${account?'This resets your signed-in account on every device when it syncs.':'This resets guest progress on this browser only.'} It clears lessons, XP, streaks, scores, mastery, challenges, coins, rewards and your island layout.</p>
      <p>Your avatar, settings and saved experiments stay. For a backup, cancel and choose <b>Copy Progress Code</b> first.</p>
      ${account?'<label>Type <strong>RESET</strong> to confirm<input type="text" autocomplete="off" spellcheck="false" maxlength="5" placeholder="RESET"></label>':''}
      <p role="status"></p>
      <div class="account-actions"><button class="chip" data-action="profile">Cancel</button>
      ${account?'<button class="chip danger" data-cloud-reset disabled>Reset progress</button>':'<button class="chip danger" data-action="erase">Reset progress</button>'}</div>
    </section>`)
    if(!account)return
    const root=find('.reset-confirm'),button=find('[data-cloud-reset]'),input=find('.reset-confirm input'),note=root.querySelector('[role=status]')
    input.oninput=()=>{button.disabled=input.value!=='RESET'}
    button.onclick=async()=>{
      if(button.disabled||input.value!=='RESET'||!root.isConnected||user?.id!==account||world.scope!==scope)return
      if(state!=='synced'||world.pending){note.textContent='Finish syncing and try again.';return}
      button.disabled=input.disabled=true
      note.textContent='Resetting synced progress…'
      try{await cloud.resetProgress()}
      catch{
        if(root.isConnected){
          note.textContent='Reset could not be confirmed. Return to Profile and sync before trying again.'
          input.value=''
        }
      }
    }
  }
  function show(confirm=false){
    if(confirm)return confirmReset()
    modal('Profile / Sync',`<section class="modal-body account">
      ${gallery(read().avatar?.id)}
      <div class="garden-bar"><button data-g="island">My Island</button><button data-g="radar">Learning</button><button data-g="settings">Settings</button></div>
      <small data-world-state></small>
      <div class="account-progress">${stats()}</div>
      <button type="button" class="reset-link" data-action="reset">${iconReset()} Reset progress</button>
      <div class="account-box">
        <div class="account-line"><span class="account-name"></span><span class="sync-state" role="status"></span></div>
        <p class="sync-message"></p>
        ${accountControls()}
      </div>
      <div class="account-box">
        <h3>Progress code</h3>
        <p>Transfer a private copy without an account. Imports keep your existing progress.</p>
        <div class="account-actions">
          <button class="chip" data-sync-action="copy">${svg('copy')} Copy Progress Code</button>
          <button class="chip" data-sync-action="import">${svg('enter')} Import Code</button>
        </div>
        <div class="code-area" hidden>
          <label><span class="code-label">Paste a Skillgrid code</span>
            <textarea maxlength="4200000" spellcheck="false" autocomplete="off" autocapitalize="off" rows="3" placeholder="SG1…"></textarea></label>
          <button class="primary" data-sync-action="merge">Merge progress</button>
        </div>
      </div>
      <p class="storage-note" hidden>Device storage unavailable. Copy a code before closing this tab.</p>
      <p class="account-feedback" role="status"></p>
    </section>`)
    status()
    const scope=find('.account')
    const form=find('#account-auth')
    form?.addEventListener('submit',e=>{
      e.preventDefault()
      const type=e.submitter?.value||'login'
      run(type,scope,form.elements.email.value.trim(),form.elements.password.value)
      form.elements.password.value=''
    })
    scope.addEventListener('click',e=>{
      const face=e.target.closest('[data-avatar]')
      if(face){
        const p=read(),id=Number(face.dataset.avatar)
        apply({...p,avatar:{id,at:Math.max(Date.now(),(p.avatar?.at||0)+1)}},true)
        find('[data-avatar="'+id+'"]').focus({preventScroll:true})
        feedback(names[id]+' selected.')
        return
      }
      const action=e.target.closest('[data-sync-action]')?.dataset.syncAction
      if(action)run(action,scope)
    })
  }
  function update(){
    if(showing()){
      const box=find('.faces')
      if(box&&Number(box.querySelector('[aria-pressed=true]').dataset.avatar)!==(read().avatar?.id??0))box.outerHTML=gallery(read().avatar?.id)
      const open=find('.by-path').open
      find('.account-progress').innerHTML=stats()
      find('.by-path').open=open
    }
    status()
  }
  async function run(action,scope,email,password){
    if(scope.dataset.busy)return
    const current=()=>showing()&&find('.account')===scope
    const field=find('textarea')
    function reveal(output){
      find('.code-area').hidden=false
      field.value=output||''
      field.readOnly=!!output
      find('[data-sync-action="merge"]').hidden=!!output
      find('.code-label').textContent=output?'Select and copy your progress code':'Paste a Skillgrid code'
      field.focus()
      if(output)field.select()
    }
    feedback('')
    scope.dataset.busy='true'
    try{
      if(action==='import'){reveal();return}
      if(action==='copy'){
        const code=await encodeWorld(data,read(),world.export())
        if(!current())return
        try{
          await navigator.clipboard.writeText(code)
          if(current()){find('.code-area').hidden=true;feedback('Progress code copied. Keep it private.')}
        }catch{if(current()){reveal(code);feedback('Clipboard unavailable. Copy the selected code manually.')}}
        return
      }
      if(action==='merge'){
        const [imported,extra]=await decodeWorld(data,field.value)
        if(!current())return
        const next=merge(data,read(),imported)
        const added=next.done.length-read().done.length
        if(!read().done.length)next.last=imported.last
        world.import(extra)
        apply(next,true)
        field.value=''
        find('.code-area').hidden=true
        feedback('Merged successfully. '+added+' new lesson'+(added===1?'':'s')+' completed.')
        return
      }
      if(action==='refresh'){await Promise.all([cloud.refresh(),world.refresh()]);return}
      feedback(action==='logout'?'Signing out…':'Connecting…')
      if(action==='logout'&&(state!=='synced'||world.pending)){
        await Promise.all([cloud.refresh(),world.refresh()])
        if((!hasStorage()&&state!=='synced')||(!world.available&&world.pending)){
          feedback('Progress is still in memory. Copy a code and sync before signing out.',true)
          return
        }
      }
      if(action==='github'&&!hasStorage()){
        feedback('GitHub sign-in needs device storage for the return link. Copy a code before changing browser settings.',true)
        return
      }
      if(!current())return
      const result=await cloud[action](email,password)
      if(!current())return
      if(action==='signup'&&!result?.session)feedback('Check your email on this device for a confirmation link if one was sent.')
      else if(action==='logout')cloud.account(null)
      else if(result?.session)cloud.account(result.session.user)
    }catch(error){
      if(!current())return
      const messages={merge:'Invalid or incompatible progress code. Your progress is unchanged.',
        copy:'Could not create a backup. Please try again in an up-to-date browser.',
        login:'Sign-in failed. Check your email, password and confirmation status.',
        github:'GitHub sign-in could not start. Please try again.',
        logout:'Could not sign out. Reconnect and try again.',
        signup:'Could not create the account. Check your email and password or try again later.'}
      feedback(error?.status===429?'Too many attempts. Please wait before retrying.':messages[action]||'Please try again.',true)
    }finally{delete scope.dataset.busy}
  }
  async function start(){
    if(config!=='ready')return
    try{
      cloud=await connect(url,key,{data,world,generation,advance,settled,read,apply,notify:status,change:next=>{
        const visible=showing()
        user=next
        switchUser(next?.id)
        if(visible)show()
      }})
      mode='ready'
      if(showing())show()
      if(cloud.callbackError){
        show()
        feedback('Sign-in link failed or expired. Start again in the same browser.',true)
      }
    }catch{
      mode='error'
      status()
    }
  }
  return {show,update,start,status,signedIn:()=>!!user,pending:()=>cloud?.pending()}
}
