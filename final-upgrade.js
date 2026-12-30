/* NEXORA final profile & persistence upgrade. Existing screens and flows remain intact. */
(()=>{'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults={compactMode:false,reduceMotion:false,autoplayVideos:false,dataSaver:false};
let settings={...defaults},profile=null;
const draftKey=()=> 'nexora-post-draft-'+(currentUser?.id||'guest');
const style=document.createElement('style');style.textContent=
'.nx-final-panel{margin:18px 0;padding:17px;border:1px solid var(--line);border-radius:20px;background:var(--white);box-shadow:var(--shadow)}'+
'.nx-final-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}'+
'.nx-final-panel label{display:grid;gap:5px;color:var(--muted);font-size:11px;font-weight:800}'+
'.nx-final-panel input,.nx-final-panel textarea,.nx-final-panel select{width:100%;min-width:0;padding:11px;border:1px solid var(--line);border-radius:11px;background:var(--paper);color:var(--ink);font:inherit}'+
'.nx-final-panel textarea{min-height:74px;resize:vertical}'+
'.nx-final-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px}'+
'.nx-final-actions button,.nx-final-head button{border:1px solid var(--line);border-radius:11px;padding:9px 12px;background:var(--paper);color:var(--ink);font-size:11px;font-weight:800}'+
'.nx-final-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:13px}.nx-final-head h3{font:700 17px "Space Grotesk";margin:0}'+
'.nx-final-toggle{display:flex!important;grid-template-columns:1fr auto!important;align-items:center;padding:11px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink)!important}.nx-final-toggle input{width:18px;height:18px;accent-color:var(--green)}'+
'.nx-final-note{font-size:11px;line-height:1.55;color:var(--muted)}'+
'.nx-final-preview{position:fixed;inset:0;z-index:220;background:#071c14cc;display:grid;place-items:center;padding:18px}.nx-final-preview-card{width:min(390px,100%);padding:22px;border-radius:24px;background:linear-gradient(145deg,#fff,#e7f7ed);color:#173b2a;box-shadow:0 25px 80px #0008;text-align:center}.nx-final-preview-card .nx-preview-avatar{width:76px;height:76px;border-radius:50%;margin:0 auto 12px;background:#bce8cd;display:grid;place-items:center;font:700 28px "Space Grotesk";overflow:hidden}.nx-final-preview-card button{margin-top:16px;border:0;border-radius:10px;padding:10px 14px;background:#0b9b68;color:#fff;font-weight:800}'+
'.nx-compact-mode .post,.nx-compact-mode .video-card{padding:10px!important;margin-bottom:8px!important}.nx-compact-mode .post-text{margin:7px 0!important}'+
'@media(max-width:520px){.nx-final-grid{grid-template-columns:1fr}}'+
'@media(prefers-reduced-motion:reduce){.nx-final-reduce-motion *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}';
document.head.appendChild(style);
function applySettings(){
 document.body.classList.toggle('nx-compact-mode',!!settings.compactMode);
 document.body.classList.toggle('nx-final-reduce-motion',!!settings.reduceMotion);
 document.querySelectorAll('#videoFeed video').forEach(v=>{v.preload=settings.dataSaver?'none':'metadata';v.autoplay=!!settings.autoplayVideos&&!settings.dataSaver;if(v.autoplay)v.play?.().catch(()=>{});else v.pause?.();});
}
function showMessage(s){if(typeof toast==='function')toast(s);else console.log(s)}
function addPanel(){
 const host=$('#page-profile');if(!host||$('#nxFinalProfileHub'))return;
 const panel=document.createElement('section');panel.className='nx-final-panel';panel.id='nxFinalProfileHub';
 panel.innerHTML='<div class="nx-final-head"><div><h3>Profile Hub · Final Update</h3><div class="nx-final-note">Your profile is stored in your NEXORA account, not only on this phone.</div></div><button id="nxFinalSync" type="button">Sync ↻</button></div>'+
 '<div class="nx-final-grid">'+
 '<label>DISPLAY NAME<input id="nxFinalName" maxlength="40" placeholder="Your display name"></label>'+
 '<label>PROFILE LINK<input id="nxFinalLink" maxlength="300" placeholder="https://example.com"></label>'+
 '<label style="grid-column:1/-1">BIO<textarea id="nxFinalBio" maxlength="240" placeholder="Tell people a little about yourself"></textarea></label>'+
 '<label>PROFILE THEME<select id="nxFinalTheme"><option value="emerald">Emerald</option><option value="ocean">Ocean</option><option value="violet">Violet</option><option value="sunset">Sunset</option></select></label>'+
 '<label>ACCENT COLOR<input id="nxFinalAccent" type="color" value="#0b9b68"></label>'+
 '<label style="grid-column:1/-1">PINNED VIDEO<select id="nxFinalPin"><option value="">No pinned video</option></select></label></div>'+
 '<div class="nx-final-actions"><button id="nxFinalSave" type="button">Save profile to account</button><button id="nxFinalPreview" type="button">Preview card</button><button id="nxFinalCopy" type="button">Copy profile link</button><button id="nxFinalShare" type="button">Share profile</button><button id="nxFinalPng" type="button">Download profile card</button><button id="nxFinalExport" type="button">Export my data</button></div>'+
 '<div class="section-head"><h3>App preferences</h3></div><div class="nx-final-grid">'+
 '<label class="nx-final-toggle">Compact feed<input type="checkbox" id="nxPrefCompact"></label>'+
 '<label class="nx-final-toggle">Reduce animations<input type="checkbox" id="nxPrefMotion"></label>'+
 '<label class="nx-final-toggle">Autoplay videos<input type="checkbox" id="nxPrefAutoplay"></label>'+
 '<label class="nx-final-toggle">Data saver<input type="checkbox" id="nxPrefData"></label></div>'+
 '<div class="section-head"><h3>Post drafts</h3></div><p class="nx-final-note">Drafts stay on this device. Published profile details and media stay in your NEXORA account.</p>'+
 '<div class="nx-final-actions"><button id="nxDraftSave" type="button">Save current post draft</button><button id="nxDraftRestore" type="button">Restore draft</button><button id="nxDraftDelete" type="button">Delete draft</button></div>'+
 '<p class="nx-final-note" id="nxFinalStatus">Sign in to sync your profile between devices and installations.</p>';
 host.insertBefore(panel,host.querySelector('#aiEngagementPanel')||host.firstChild);
 $('#nxFinalTheme').addEventListener('change',e=>{const colors={emerald:'#0b9b68',ocean:'#2584c7',violet:'#8b5cf6',sunset:'#e87948'};$('#nxFinalAccent').value=colors[e.target.value]});
 $('#nxFinalSave').onclick=saveProfile;
 $('#nxFinalSync').onclick=loadProfile;
 $('#nxFinalPreview').onclick=previewProfile;
 $('#nxFinalCopy').onclick=copyProfile;
 $('#nxFinalShare').onclick=shareProfile;
 $('#nxFinalPng').onclick=downloadCard;
 $('#nxFinalExport').onclick=exportData;
 $('#nxDraftSave').onclick=saveDraft;
 $('#nxDraftRestore').onclick=restoreDraft;
 $('#nxDraftDelete').onclick=deleteDraft;
 ['Compact','Motion','Autoplay','Data'].forEach((key,i)=>$('#nxPref'+key).addEventListener('change',async e=>{
  const names=['compactMode','reduceMotion','autoplayVideos','dataSaver'];settings[names[i]]=e.target.checked;applySettings();await saveSettings();
 }));
}
async function loadProfile(){
 if(!currentUser||!supabaseClient)return;
 const status=$('#nxFinalStatus');if(status)status.textContent='Syncing your NEXORA profile…';
 const {data,error}=await supabaseClient.from('profiles').select('id,username,display_name,bio,accent_color,profile_theme,profile_link,pinned_video_id,profile_settings').eq('id',currentUser.id).maybeSingle();
 if(error){if(status)status.textContent='Profile sync unavailable: '+error.message;return}
 if(!data){if(status)status.textContent='Your account profile is not ready yet.';return}
 profile=data;settings={...defaults,...(data.profile_settings||{})};
 $('#nxFinalName').value=data.display_name||'';
 $('#nxFinalBio').value=data.bio||'';
 $('#nxFinalLink').value=data.profile_link||'';
 $('#nxFinalTheme').value=data.profile_theme||'emerald';
 $('#nxFinalAccent').value=data.accent_color||'#0b9b68';
 $('#nxPrefCompact').checked=!!settings.compactMode;
 $('#nxPrefMotion').checked=!!settings.reduceMotion;
 $('#nxPrefAutoplay').checked=!!settings.autoplayVideos;
 $('#nxPrefData').checked=!!settings.dataSaver;
 const {data:videos}=await supabaseClient.from('videos').select('id,caption').eq('owner_id',currentUser.id).order('created_at',{ascending:false}).limit(60);
 const pin=$('#nxFinalPin');if(pin){pin.innerHTML='<option value="">No pinned video</option>'+(videos||[]).map(v=>'<option value="'+esc(v.id)+'">'+esc((v.caption||'Untitled video').slice(0,70))+'</option>').join('');pin.value=data.pinned_video_id||''}
 applySettings();if(status)status.textContent='Synced to your NEXORA account · @'+(data.username||'member');
}
async function saveSettings(){
 if(!currentUser)return;
 const {error}=await supabaseClient.from('profiles').update({profile_settings:settings}).eq('id',currentUser.id);
 if(error)showMessage('Preference save failed: '+error.message);
}
async function saveProfile(){
 if(!currentUser){if(typeof openAuth==='function')openAuth('signin');return}
 const name=$('#nxFinalName').value.trim(),bio=$('#nxFinalBio').value.trim(),link=$('#nxFinalLink').value.trim(),theme=$('#nxFinalTheme').value,color=$('#nxFinalAccent').value,pin=$('#nxFinalPin').value||null;
 if(!name){showMessage('Please enter a display name.');return}
 if(link&&!/^https:\/\//i.test(link)){showMessage('Profile links must start with https://');return}
 const b=$('#nxFinalSave');b.disabled=true;b.textContent='Saving…';
 const {error}=await supabaseClient.from('profiles').update({display_name:name,bio,profile_link:link,profile_theme:theme,accent_color:color,pinned_video_id:pin,profile_settings:settings}).eq('id',currentUser.id);
 b.disabled=false;b.textContent='Save profile to account';
 if(error){showMessage('Profile was not saved: '+error.message);return}
 if(typeof syncProfile==='function')await syncProfile(currentUser);
 await loadProfile();showMessage('Profile saved to your NEXORA account.');
}
function profileUrl(){const u=profile?.username||currentUser?.user_metadata?.username||'';return location.origin+location.pathname+(u?'?profile='+encodeURIComponent(u):'')}
async function copyProfile(){try{await navigator.clipboard.writeText(profileUrl());showMessage('Profile link copied.')}catch{showMessage('Copy is not available in this browser.')}}
async function shareProfile(){const url=profileUrl(),title=(profile?.display_name||'My NEXORA profile');if(navigator.share){try{await navigator.share({title,text:'Find me on NEXORA',url})}catch{}}else copyProfile()}
function previewProfile(){
 if(!profile)return showMessage('Sync your profile first.');
 const name=$('#nxFinalName').value.trim()||profile.display_name||'NEXORA member',bio=$('#nxFinalBio').value.trim(),color=$('#nxFinalAccent').value||'#0b9b68';
 const layer=document.createElement('div');layer.className='nx-final-preview';layer.innerHTML='<div class="nx-final-preview-card" style="border-top:7px solid '+esc(color)+'"><div class="nx-preview-avatar">'+esc(name.slice(0,1).toUpperCase())+'</div><h2>'+esc(name)+'</h2><p>@'+esc(profile.username||'member')+'</p><p>'+esc(bio)+'</p><button type="button">Close preview</button></div>';
 document.body.appendChild(layer);layer.addEventListener('click',e=>{if(e.target===layer||e.target.tagName==='BUTTON')layer.remove()});
}
function downloadCard(){
 const name=$('#nxFinalName').value.trim()||profile?.display_name||'NEXORA member',bio=$('#nxFinalBio').value.trim(),canvas=document.createElement('canvas');canvas.width=1200;canvas.height=630;
 const c=canvas.getContext('2d');const g=c.createLinearGradient(0,0,1200,630);g.addColorStop(0,'#092e20');g.addColorStop(1,$('#nxFinalAccent').value||'#0b9b68');c.fillStyle=g;c.fillRect(0,0,1200,630);
 c.fillStyle='#c9f66b';c.font='bold 42px Arial';c.fillText('NEXORA',80,95);
 c.fillStyle='#fff';c.font='bold 74px Arial';c.fillText(name.slice(0,22),80,285);
 c.font='32px Arial';c.fillStyle='#d8f4e3';c.fillText('@'+(profile?.username||'member'),80,350);
 c.font='28px Arial';c.fillStyle='#eaf7ef';c.fillText(bio.slice(0,75),80,420);
 c.font='24px Arial';c.fillStyle='#c9f66b';c.fillText('Your world. In motion.',80,550);
 const a=document.createElement('a');a.download='nexora-profile.png';a.href=canvas.toDataURL('image/png');a.click();
}
async function exportData(){
 if(!currentUser)return;
 const [{data:p,error:pe},{data:v,error:ve},{data:posts,error:po}]=await Promise.all([
  supabaseClient.from('profiles').select('id,username,display_name,bio,avatar_url,banner_url,profile_link,profile_theme,accent_color,pinned_video_id,created_at').eq('id',currentUser.id).maybeSingle(),
  supabaseClient.from('videos').select('id,caption,created_at').eq('owner_id',currentUser.id).order('created_at',{ascending:false}).limit(500),
  supabaseClient.from('posts').select('id,body,created_at').eq('author_id',currentUser.id).order('created_at',{ascending:false}).limit(500)
 ]);
 if(pe||ve||po){showMessage('Export could not be prepared: '+(pe||ve||po).message);return}
 const blob=new Blob([JSON.stringify({exported_at:new Date().toISOString(),profile:p,videos:v||[],posts:posts||[]},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='nexora-account-export.json';a.click();URL.revokeObjectURL(a.href);showMessage('Account export created.');
}
function saveDraft(){if(!currentUser){showMessage('Sign in to save a draft.');return}const body=$('#postText')?.value?.trim()||$('#quickPost')?.value?.trim()||'';if(!body)return showMessage('Write a post first.');localStorage.setItem(draftKey(),JSON.stringify({body,saved_at:new Date().toISOString()}));showMessage('Draft saved on this device.')}
function restoreDraft(){try{const d=JSON.parse(localStorage.getItem(draftKey())||'null');if(!d?.body)return showMessage('No saved draft found on this device.');if($('#postText'))$('#postText').value=d.body;if($('#quickPost'))$('#quickPost').value=d.body;$('#modal')?.classList.add('open');showMessage('Draft restored.')}catch{showMessage('Draft could not be restored.')}}
function deleteDraft(){localStorage.removeItem(draftKey());showMessage('Draft deleted from this device.')}
function init(){
 addPanel();
 if(currentUser)loadProfile();
 if(supabaseClient?.auth)supabaseClient.auth.onAuthStateChange((_event,session)=>{if(session?.user){setTimeout(loadProfile,250)}else{profile=null;settings={...defaults};applySettings()}});
 setTimeout(()=>{if(currentUser)loadProfile()},700);
 const installNotice=()=>{const s=$('#nxFinalStatus');if(s&&currentUser)s.textContent='Your account profile is cloud-synced. Install NEXORA from the same browser to keep using the same signed-in account.'};
 window.addEventListener('appinstalled',installNotice);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();