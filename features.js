/* NEXORA social upgrades. Loaded after the existing app so existing flows stay intact. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const safe=(v)=>typeof escapeHTML==='function'?escapeHTML(String(v??'')):String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const palettes={emerald:'#0b9b68',ocean:'#2584c7',violet:'#8b5cf6',sunset:'#e87948'};
let storyRows=[],storyIndex=0,storyTimer=null,notificationFilter='all',recording=null,recorder=null,recordedChunks=[];
function signedIn(){if(!currentUser){openAuth('signin');toast('Sign in to use this feature.');return false}return true}
function injectStyle(id,css){if(document.getElementById(id))return;const s=document.createElement('style');s.id=id;s.textContent=css;document.head.appendChild(s)}
injectStyle('nexora-feature-style',`
.nx-market-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.nx-market-card{min-width:0;display:flex;flex-direction:column;gap:10px;padding:13px;border:1px solid var(--line);border-radius:15px;background:var(--paper)}
.nx-market-avatar{width:48px;height:48px;border-radius:16px;overflow:hidden;display:grid;place-items:center;background:linear-gradient(135deg,#d3f5b0,#8bdcb2);color:#14583e;font-weight:900}
.nx-market-avatar img{width:100%;height:100%;object-fit:cover}
.nx-market-copy{min-width:0}.nx-market-copy b{font-size:13px}.nx-market-copy small{display:block;color:var(--muted);font-size:10px;margin-top:3px}
.nx-market-copy p{font-size:11px;line-height:1.5;color:var(--muted);margin:7px 0 0;overflow-wrap:anywhere}
.nx-market-actions{display:flex;gap:6px;flex-wrap:wrap}.nx-market-actions .nx-pill{padding:7px 9px}
body.dark-mode .nx-market-card{background:#0c1b13;border-color:#263b30}
@media(max-width:520px){.nx-market-grid{grid-template-columns:1fr}.nx-market-card{display:grid;grid-template-columns:48px minmax(0,1fr);align-items:start}.nx-market-actions{grid-column:1/-1}}

.nx-feature-panel{background:var(--white);border:1px solid var(--line);border-radius:19px;padding:16px;margin:16px 0;box-shadow:var(--shadow)}
.nx-panel-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}.nx-panel-head h3{font:700 17px 'Space Grotesk';margin:0}
.nx-pill{border:1px solid var(--line);background:var(--white);color:var(--muted);border-radius:999px;padding:8px 12px;font-size:11px;font-weight:800}
.nx-pill.active{background:var(--green);border-color:var(--green);color:white}
.nx-stories{display:flex;gap:13px;overflow:auto;padding:5px 0 12px;scrollbar-width:none}.nx-story{flex:0 0 76px;border:0;background:transparent;color:var(--ink);font-size:11px;font-weight:700;text-align:center;padding:0}
.nx-story-ring{width:66px;height:66px;margin:0 auto 6px;padding:3px;border-radius:22px;background:conic-gradient(#c9f66b,#0b9b68,#8bdcb2,#c9f66b)}
.nx-story-core{height:100%;border:3px solid var(--paper);border-radius:19px;background:#dff4e6;display:grid;place-items:center;overflow:hidden;font-size:19px}
.nx-story-core img,.nx-story-core video{width:100%;height:100%;object-fit:cover}.nx-story.add .nx-story-ring{background:var(--line)}.nx-story.add .nx-story-core{font-size:27px;color:var(--green)}
.nx-story-viewer{position:fixed;inset:0;background:#020805ed;z-index:150;display:grid;place-items:center;padding:16px}.nx-story-frame{width:min(440px,100%);height:min(780px,92dvh);position:relative;border-radius:22px;overflow:hidden;background:#101a14;display:flex;align-items:center;justify-content:center}
.nx-story-frame img,.nx-story-frame video{width:100%;height:100%;object-fit:contain}.nx-story-caption{position:absolute;left:18px;right:18px;bottom:20px;color:white;text-shadow:0 2px 10px #000;font-size:14px}
.nx-story-top{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;color:white;z-index:2}.nx-story-top button{border:0;border-radius:10px;background:#0008;color:white;padding:8px 11px}
.nx-story-progress{position:absolute;top:0;left:0;height:3px;background:#ffffff65;width:100%;z-index:3}.nx-story-progress i{display:block;height:100%;width:0;background:white}
.nx-discovery-modes{display:flex;gap:7px;overflow:auto;padding:2px 0 12px}.nx-discovery-modes button{white-space:nowrap}
.nx-stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.nx-stat{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:12px;min-width:0}.nx-stat b{display:block;font:700 21px 'Space Grotesk';color:var(--green)}.nx-stat small{font-size:10px;color:var(--muted)}
.nx-week-bars{height:105px;display:flex;align-items:end;gap:8px;padding:12px 4px 0}.nx-week-bars span{flex:1;min-width:8px;border-radius:7px 7px 2px 2px;background:linear-gradient(180deg,var(--lime),var(--green));position:relative}.nx-week-bars small{position:absolute;top:calc(100% + 5px);left:50%;transform:translateX(-50%);font-size:9px;color:var(--muted)}
.nx-custom-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.nx-custom-grid label{display:grid;gap:5px;font-size:11px;font-weight:800;color:var(--muted)}.nx-custom-grid input,.nx-custom-grid select{width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink)}
.nx-voice-btn{border:1px solid var(--line);background:var(--paper);color:var(--green);border-radius:11px;padding:0 12px;font-weight:800}.nx-voice-btn.recording{background:#ffe8e8;color:#b42332;border-color:#ffc6c6}
.nx-moderation-panel{position:fixed;inset:0;z-index:140;background:#06130dbb;display:grid;place-items:center;padding:18px}.nx-moderation-card{width:min(440px,100%);max-height:85dvh;overflow:auto;background:var(--white);color:var(--ink);border:1px solid var(--line);border-radius:20px;padding:18px}
.nx-moderation-card input{width:100%;padding:11px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);margin:7px 0}
.nx-mod-result{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid var(--line);font-size:12px}
.nx-mod-result button{border:0;border-radius:9px;background:var(--green);color:white;padding:8px 10px;font-weight:800;font-size:10px}
.nx-filter-row{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}
body.dark-mode .nx-feature-panel,body.dark-mode .nx-moderation-card{background:#112219;border-color:#263b30;color:var(--ink)}
@media(max-width:700px){.nx-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.nx-custom-grid{grid-template-columns:1fr}}
`);
function addStoriesUI(){
 const home=$('#page-home');if(!home||$('#nexoraStories'))return;
 const panel=document.createElement('section');panel.className='nx-feature-panel';panel.id='nexoraStories';
 panel.innerHTML='<div class="nx-panel-head"><h3>Stories · 24 hours</h3><button class="nx-pill" id="nxStoryRefresh" type="button">Refresh ↻</button></div><div class="nx-stories" id="nxStoryList"><div class="search-hint">Loading recent stories…</div></div>';
 home.insertBefore(panel,home.querySelector('.composer'));
 const file=document.createElement('input');file.type='file';file.id='nxStoryFile';file.accept='image/jpeg,image/png,image/webp,video/mp4,video/webm';file.hidden=true;panel.appendChild(file);
 file.addEventListener('change',()=>publishStory(file.files?.[0]));
 $('#nxStoryRefresh').addEventListener('click',loadStories);
 $('#nxStoryList').addEventListener('click',e=>{const b=e.target.closest('[data-story-id]');if(b){storyIndex=storyRows.findIndex(x=>x.id===b.dataset.storyId);showStory()}else if(e.target.closest('#nxAddStory')){if(!signedIn())return;file.click()}});
 loadStories();
}
async function loadStories(){
 const box=$('#nxStoryList');if(!box)return;
 const {data,error}=await supabaseClient.from('stories').select('id,user_id,media_path,media_type,caption,created_at,expires_at,profiles(username,display_name,avatar_url)').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(60);
 if(error){box.innerHTML='<div class="search-hint">Stories are unavailable: '+safe(error.message)+'</div>';return}
 storyRows=data||[];
 const add='<button class="nx-story add" id="nxAddStory" type="button"><span class="nx-story-ring"><span class="nx-story-core">＋</span></span><span>Your story</span></button>';
 const rows=storyRows.map(s=>{const p=s.profiles||{},url=supabaseClient.storage.from('nexora-stories').getPublicUrl(s.media_path).data.publicUrl;return '<button class="nx-story" type="button" data-story-id="'+safe(s.id)+'"><span class="nx-story-ring"><span class="nx-story-core">'+(s.media_type==='video'?'▶':'<img src="'+safe(url)+'" alt="">')+'</span></span><span>'+safe(p.display_name||p.username||'Member')+'</span></button>'}).join('');
 box.innerHTML=add+(rows||'<span class="search-hint">No active stories yet. Share the first one.</span>');
}
async function publishStory(file){
 if(!file)return;if(!signedIn())return;
 const image=file.type.startsWith('image/'),video=file.type.startsWith('video/');
 if(!image&&!video){toast('Choose an image or video file.');return}
 if(file.size>(video?30:8)*1024*1024){toast('Story file is too large.');return}
 const path=currentUser.id+'/'+crypto.randomUUID()+'.'+(file.name.split('.').pop()|| (image?'jpg':'mp4')).toLowerCase().replace(/[^a-z0-9]/g,'');
 toast('Uploading your story…');
 const {error:upErr}=await supabaseClient.storage.from('nexora-stories').upload(path,file,{contentType:file.type,upsert:false});
 if(upErr){toast('Story upload failed: '+upErr.message);return}
 const caption=prompt('Add a short story caption (optional):')||'';
 const {error}=await supabaseClient.from('stories').insert({user_id:currentUser.id,media_path:path,media_type:image?'image':'video',caption:caption.slice(0,240)});
 if(error){await supabaseClient.storage.from('nexora-stories').remove([path]);toast('Could not publish story: '+error.message);return}
 toast('Your story is live for 24 hours.');loadStories();
}
function closeStory(){clearTimeout(storyTimer);$('#nxStoryViewer')?.remove()}
function showStory(){
 const s=storyRows[storyIndex];if(!s){closeStory();return}
 closeStory();const p=s.profiles||{},url=supabaseClient.storage.from('nexora-stories').getPublicUrl(s.media_path).data.publicUrl;
 const wrap=document.createElement('div');wrap.className='nx-story-viewer';wrap.id='nxStoryViewer';
 wrap.innerHTML='<div class="nx-story-frame"><div class="nx-story-progress"><i></i></div><div class="nx-story-top"><span>'+safe(p.display_name||p.username||'NEXORA member')+'</span><button type="button" id="nxStoryClose">✕</button></div>'+(s.media_type==='video'?'<video src="'+safe(url)+'" autoplay playsinline controls></video>':'<img src="'+safe(url)+'" alt="Story">')+'<div class="nx-story-caption">'+safe(s.caption||'')+'</div></div>';
 document.body.appendChild(wrap);$('#nxStoryClose').onclick=closeStory;wrap.addEventListener('click',e=>{if(e.target===wrap)closeStory()});
 const bar=wrap.querySelector('.nx-story-progress i');bar.style.transition='width 8s linear';requestAnimationFrame(()=>bar.style.width='100%');
 storyTimer=setTimeout(()=>{storyIndex++;if(storyIndex<storyRows.length)showStory();else closeStory()},s.media_type==='video'?15000:8000);
}
function addDiscoveryUI(){
 const feed=$('#videoFeed');if(!feed||$('#nxDiscoveryModes'))return;
 const modes=document.createElement('div');modes.className='nx-discovery-modes';modes.id='nxDiscoveryModes';
 modes.innerHTML='<button class="nx-pill active" data-mode="foryou">For You</button><button class="nx-pill" data-mode="following">Following</button><button class="nx-pill" data-mode="trending">Trending</button><button class="nx-pill" data-mode="recent">Recent</button>';
 feed.parentNode.insertBefore(modes,feed);
 modes.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;videoDiscoveryMode=b.dataset.mode;all('#nxDiscoveryModes [data-mode]').forEach(x=>x.classList.toggle('active',x===b));loadVideos()});
}
function addCreatorStudio(){
 const profile=$('#page-profile');if(!profile||$('#nxCreatorStudio'))return;
 const panel=document.createElement('section');panel.className='nx-feature-panel';panel.id='nxCreatorStudio';
 panel.innerHTML='<div class="nx-panel-head"><h3>Creator Studio</h3><button class="nx-pill" id="nxStudioRefresh" type="button">Refresh ↻</button></div><div class="nx-stats-grid" id="nxStudioStats"><div class="nx-stat"><b>—</b><small>Videos</small></div><div class="nx-stat"><b>—</b><small>Views</small></div><div class="nx-stat"><b>—</b><small>Likes</small></div><div class="nx-stat"><b>—</b><small>Comments</small></div></div><div class="section-head"><h3>Last 7 days · views</h3></div><div class="nx-week-bars" id="nxStudioChart"></div><p class="search-hint" id="nxStudioHint">Your real video activity appears here after you publish.</p>';
 profile.insertBefore(panel,profile.querySelector('.ai-engagement-panel'));
 $('#nxStudioRefresh').addEventListener('click',loadCreatorStudio);loadCreatorStudio();
}
async function loadCreatorStudio(){
 const stats=$('#nxStudioStats'),chart=$('#nxStudioChart'),hint=$('#nxStudioHint');if(!stats||!chart)return;
 if(!currentUser){hint.textContent='Sign in to view your creator analytics.';return}
 const {data:videos,error}=await supabaseClient.from('videos').select('id,created_at').eq('owner_id',currentUser.id).order('created_at',{ascending:false});
 if(error){hint.textContent='Analytics could not load: '+error.message;return}
 const ids=(videos||[]).map(v=>v.id);
 if(!ids.length){stats.innerHTML='<div class="nx-stat"><b>0</b><small>Videos</small></div><div class="nx-stat"><b>0</b><small>Views</small></div><div class="nx-stat"><b>0</b><small>Likes</small></div><div class="nx-stat"><b>0</b><small>Comments</small></div>';chart.innerHTML='';hint.textContent='Publish your first video to start collecting real analytics.';return}
 const [v,l,c]=await Promise.all([supabaseClient.from('video_views').select('video_id,created_at').in('video_id',ids),supabaseClient.from('video_likes').select('video_id').in('video_id',ids),supabaseClient.from('video_comments').select('video_id').in('video_id',ids)]);
 if(v.error||l.error||c.error){hint.textContent='Some analytics are unavailable. '+(v.error||l.error||c.error).message;return}
 const views=v.data||[],likes=l.data||[],comments=c.data||[];
 stats.innerHTML='<div class="nx-stat"><b>'+ids.length+'</b><small>Videos</small></div><div class="nx-stat"><b>'+views.length+'</b><small>Views</small></div><div class="nx-stat"><b>'+likes.length+'</b><small>Likes</small></div><div class="nx-stat"><b>'+comments.length+'</b><small>Comments</small></div>';
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(6-i));return d});
 const counts=days.map(d=>views.filter(x=>{const vdate=new Date(x.created_at);return vdate>=d&&vdate<new Date(d.getTime()+86400000)}).length),max=Math.max(1,...counts);
 chart.innerHTML=counts.map((n,i)=>'<span style="height:'+Math.max(7,n/max*86)+'px"><small>'+days[i].toLocaleDateString(undefined,{weekday:'short'})+'</small></span>').join('');
 hint.textContent='Counts are read from NEXORA video views, likes and comments. They are not estimated.';
}
function addProfileCustomization(){
 const profile=$('#page-profile');if(!profile||$('#nxProfileCustomization'))return;
 const panel=document.createElement('section');panel.className='nx-feature-panel';panel.id='nxProfileCustomization';
 panel.innerHTML='<div class="nx-panel-head"><h3>Profile customization</h3><button class="nx-pill" id="nxProfileSave" type="button">Save changes</button></div><div class="nx-custom-grid"><label>PROFILE THEME<select id="nxProfileTheme"><option value="emerald">Emerald</option><option value="ocean">Ocean</option><option value="violet">Violet</option><option value="sunset">Sunset</option></select></label><label>ACCENT COLOR<input id="nxProfileAccent" type="color" value="#0b9b68"></label><label style="grid-column:1/-1">PROFILE LINK<input id="nxProfileLink" maxlength="300" placeholder="https://your-website.com"></label><label style="grid-column:1/-1">PINNED VIDEO<select id="nxPinnedVideo"><option value="">No pinned video</option></select></label></div><p class="search-hint">Choose a profile accent, add a public link, and pin one of your videos.</p>';
 profile.insertBefore(panel,profile.querySelector('.ai-engagement-panel'));
 $('#nxProfileTheme').addEventListener('change',e=>$('#nxProfileAccent').value=palettes[e.target.value]||palettes.emerald);
 $('#nxProfileSave').addEventListener('click',saveProfileCustomization);
 loadProfileCustomization();
}
async function loadProfileCustomization(){
 if(!currentUser)return;const {data,error}=await supabaseClient.from('profiles').select('accent_color,profile_theme,profile_link,pinned_video_id').eq('id',currentUser.id).maybeSingle();
 if(error||!data)return;
 $('#nxProfileTheme').value=data.profile_theme||'emerald';$('#nxProfileAccent').value=data.accent_color||palettes.emerald;$('#nxProfileLink').value=data.profile_link||'';
 const {data:videos}=await supabaseClient.from('videos').select('id,caption,created_at').eq('owner_id',currentUser.id).order('created_at',{ascending:false}).limit(50);
 const select=$('#nxPinnedVideo');if(select){select.innerHTML='<option value="">No pinned video</option>'+(videos||[]).map(v=>'<option value="'+safe(v.id)+'">'+safe((v.caption||'Untitled video').slice(0,70))+'</option>').join('');select.value=data.pinned_video_id||''}
 const copy=$('.profile-copy');if(copy){let meta=$('#nxProfilePublicMeta');if(!meta){meta=document.createElement('div');meta.id='nxProfilePublicMeta';meta.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:12px';copy.appendChild(meta)}meta.innerHTML=(data.profile_link?'<a href="'+safe(data.profile_link)+'" target="_blank" rel="noopener noreferrer" style="color:var(--green);font-weight:800">↗ Website</a>':'')+(data.pinned_video_id?'<button type="button" class="nx-pill" id="nxOpenPinnedVideo">▶ Pinned video</button>':'');const pin=$('#nxOpenPinnedVideo');if(pin)pin.onclick=async()=>{go('videos');await loadVideos();const card=document.querySelector('[data-video-id="'+CSS.escape(data.pinned_video_id)+'"]');card?.scrollIntoView({behavior:'smooth',block:'center'})}}
 applyProfileAccent(data.accent_color||palettes.emerald);
}
function applyProfileAccent(color){document.documentElement.style.setProperty('--green',color);document.documentElement.style.setProperty('--accent',color)}
async function saveProfileCustomization(){
 if(!signedIn())return;const theme=$('#nxProfileTheme').value,color=$('#nxProfileAccent').value,link=$('#nxProfileLink').value.trim(),pinned=$('#nxPinnedVideo').value||null;
 if(link&&!/^https:\/\//i.test(link)){toast('Use a full https:// link.');return}
 const b=$('#nxProfileSave');b.disabled=true;
 const {error}=await supabaseClient.from('profiles').update({profile_theme:theme,accent_color:color,profile_link:link,pinned_video_id:pinned}).eq('id',currentUser.id);
 b.disabled=false;if(error){toast('Profile settings could not save: '+error.message);return}
 applyProfileAccent(color);await loadProfileCustomization();toast('Profile customization saved.');
}
function addNotificationFilters(){
 const box=$('#notificationList');if(!box||$('#nxNotificationFilters'))return;
 const row=document.createElement('div');row.id='nxNotificationFilters';row.className='nx-filter-row';
 row.innerHTML='<button class="nx-pill active" data-filter="all">All</button><button class="nx-pill" data-filter="social">Social</button><button class="nx-pill" data-filter="messages">Messages</button>';
 box.parentNode.insertBefore(row,box);
 row.addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;notificationFilter=b.dataset.filter;all('#nxNotificationFilters [data-filter]').forEach(x=>x.classList.toggle('active',x===b));filterNotificationRows()});
 const observer=new MutationObserver(filterNotificationRows);observer.observe(box,{childList:true,subtree:true});
}
function filterNotificationRows(){
 const rows=all('#notificationList [data-notification-id]');rows.forEach(row=>{const type=row.dataset.notificationType||'social';row.hidden=notificationFilter==='messages'?type==='message':notificationFilter==='social'?type!=='message':false});
}
function addVoiceNotes(){
 const form=$('#dmSendForm');if(!form||$('#nxVoiceButton'))return;
 const b=document.createElement('button');b.type='button';b.id='nxVoiceButton';b.className='nx-voice-btn';b.textContent='🎙 Voice';b.title='Record a voice note (up to 60 seconds)';form.appendChild(b);
 b.addEventListener('click',async()=>{
  if(!signedIn())return;if(!selectedDmPeer){toast('Choose a conversation first.');return}
  if(recorder&&recorder.state==='recording'){recorder.stop();b.textContent='Uploading…';b.disabled=true;return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('Voice recording is not supported by this browser.');return}
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});recordedChunks=[];
   const mime=['audio/webm;codecs=opus','audio/webm','audio/ogg'].find(t=>MediaRecorder.isTypeSupported(t));
   recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
   recorder.ondataavailable=e=>{if(e.data.size)recordedChunks.push(e.data)};
   recorder.onstop=async()=>{
    stream.getTracks().forEach(t=>t.stop());const blob=new Blob(recordedChunks,{type:recorder.mimeType||'audio/webm'});
    try{await sendVoiceNote(blob)}finally{b.disabled=false;b.textContent='🎙 Voice';b.classList.remove('recording')}
   };
   recorder.start();b.textContent='■ Stop';b.classList.add('recording');toast('Recording… tap Stop when finished.');
   setTimeout(()=>{if(recorder?.state==='recording'){recorder.stop();b.textContent='Uploading…';b.disabled=true}},60000);
  }catch(err){toast('Microphone permission was not granted: '+err.message)}
 });
 const target=$('#dmMessages');if(target){const obs=new MutationObserver(()=>renderVoiceBubbles(target));obs.observe(target,{childList:true,subtree:true});renderVoiceBubbles(target)}
}
async function sendVoiceNote(blob){
 if(!selectedDmPeer||!currentUser)return;if(blob.size>10*1024*1024){toast('Voice note is too large.');return}
 const ext=blob.type.includes('ogg')?'ogg':blob.type.includes('mp4')?'mp4':'webm',path=currentUser.id+'/'+selectedDmPeer.id+'/'+crypto.randomUUID()+'.'+ext;
 const {error:upErr}=await supabaseClient.storage.from('nexora-voice-notes').upload(path,blob,{contentType:blob.type||'audio/webm',upsert:false});
 if(upErr){toast('Voice note upload failed: '+upErr.message);return}
 const {error}=await supabaseClient.from('direct_messages').insert({sender_id:currentUser.id,recipient_id:selectedDmPeer.id,body:'[[NEXORA_VOICE:'+path+']]'});
 if(error){await supabaseClient.storage.from('nexora-voice-notes').remove([path]);toast('Voice note was not sent: '+error.message);return}
 await loadDirectMessages(false);await loadConversations();toast('Voice note sent.');
}
async function renderVoiceBubbles(root){
 for(const bubble of all('#dmMessages .dm-bubble')){
  if(bubble.dataset.voiceRendered==='1')continue;
  const match=bubble.textContent.match(/^\[\[NEXORA_VOICE:(.+)\]\]$/);if(!match)continue;
  bubble.dataset.voiceRendered='1';const path=match[1];
  const {data,error}=await supabaseClient.storage.from('nexora-voice-notes').createSignedUrl(path,3600);
  bubble.textContent='';
  if(error){bubble.textContent='Voice note unavailable';continue}
  const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=data.signedUrl;audio.style.maxWidth='230px';bubble.appendChild(audio);
 }
}
function addLiveModeration(){
 const top=$('.live-stage-top');if(!top||$('#nxLiveModerationButton'))return;
 const b=document.createElement('button');b.type='button';b.id='nxLiveModerationButton';b.textContent='Moderation';b.className='nx-pill';b.style.marginLeft='auto';top.insertBefore(b,$('#liveClose'));b.addEventListener('click',openModeration);
}
async function openModeration(){
 if(!currentUser||!liveSessionId){toast('Join or start a LIVE first.');return}
 const {data:session}=await supabaseClient.from('live_sessions').select('id,host_id').eq('id',liveSessionId).maybeSingle();if(!session)return;
 const isHost=session.host_id===currentUser.id;
 const {data:mod}=await supabaseClient.from('live_moderators').select('user_id').eq('session_id',liveSessionId).eq('user_id',currentUser.id).maybeSingle();
 if(!isHost&&!mod){toast('Only the host and assigned moderators can use these tools.');return}
 let panel=$('#nxModerationPanel');if(panel)panel.remove();
 panel=document.createElement('div');panel.className='nx-moderation-panel';panel.id='nxModerationPanel';
 panel.innerHTML='<div class="nx-moderation-card"><div class="nx-panel-head"><h3>LIVE moderation</h3><button class="nx-pill" id="nxModClose">Close</button></div><p class="search-hint">Assign a moderator (host only) or mute a member in chat for up to one hour.</p><input id="nxModUsername" placeholder="Enter exact NEXORA username"><div id="nxModSearchResults"></div><div class="nx-panel-head"><h3>Assigned moderators</h3><button class="nx-pill" id="nxModRefresh">Refresh</button></div><div id="nxModList">Loading…</div></div>';
 document.body.appendChild(panel);$('#nxModClose').onclick=()=>panel.remove();panel.addEventListener('click',e=>{if(e.target===panel)panel.remove()});
 $('#nxModRefresh').onclick=loadModeratorList;
 let timer;$('#nxModUsername').addEventListener('input',e=>{clearTimeout(timer);timer=setTimeout(()=>searchModeratorTarget(e.target.value,isHost),250)});
 await loadModeratorList();
}
async function searchModeratorTarget(term,isHost){
 const box=$('#nxModSearchResults'),q=term.trim();if(q.length<3){box.innerHTML='';return}
 const {data,error}=await supabaseClient.from('profiles').select('id,username,display_name').ilike('username',q).neq('id',currentUser.id).limit(5);
 if(error){box.textContent=error.message;return}
 box.innerHTML=(data||[]).map(p=>'<div class="nx-mod-result"><span>'+safe(p.display_name||p.username)+' · @'+safe(p.username)+'</span><span>'+(isHost?'<button data-assign-mod="'+safe(p.id)+'">Make moderator</button>':'')+' <button data-mute-user="'+safe(p.id)+'">Mute 10 min</button></span></div>').join('')||'<small>No exact username found.</small>';
 box.onclick=async e=>{const assign=e.target.closest('[data-assign-mod]'),mute=e.target.closest('[data-mute-user]');if(assign){const {error}=await supabaseClient.from('live_moderators').insert({session_id:liveSessionId,user_id:assign.dataset.assignMod,assigned_by:currentUser.id});toast(error?error.message:'Moderator assigned.');loadModeratorList()}if(mute){const targetId=mute.dataset.muteUser;const {error:removeError}=await supabaseClient.from('live_chat_mutes').delete().eq('session_id',liveSessionId).eq('user_id',targetId);if(removeError){toast(removeError.message);return}const {error}=await supabaseClient.from('live_chat_mutes').insert({session_id:liveSessionId,user_id:targetId,muted_until:new Date(Date.now()+600000).toISOString(),created_by:currentUser.id});toast(error?error.message:'Member muted for 10 minutes.')}}; 
}
async function loadModeratorList(){
 const box=$('#nxModList');if(!box||!liveSessionId)return;
 const {data,error}=await supabaseClient.from('live_moderators').select('user_id,profiles(username,display_name)').eq('session_id',liveSessionId);
 if(error){box.textContent=error.message;return}
 box.innerHTML=(data||[]).map(m=>'<div class="nx-mod-result"><span>'+safe(m.profiles?.display_name||m.profiles?.username||'Moderator')+' · @'+safe(m.profiles?.username||'member')+'</span><small>Moderator</small></div>').join('')||'<small>No moderators assigned yet.</small>';
}
function patchLiveMuteCheck(){
 const original=typeof sendLiveChat==='function'?sendLiveChat:null;if(!original||original.__nxMutePatched)return;
 const wrapped=async function(message){
  if(currentUser&&liveSessionId){const {data,error}=await supabaseClient.from('live_chat_mutes').select('muted_until').eq('session_id',liveSessionId).eq('user_id',currentUser.id).gt('muted_until',new Date().toISOString()).maybeSingle();if(error){toast('Could not verify LIVE chat permissions.');return}if(data){toast('You are temporarily muted in this LIVE chat.');return}}
  return original(message);
 };wrapped.__nxMutePatched=true;sendLiveChat=wrapped;
}
/* Creator collaboration marketplace: real member profiles, real video counts, and existing follow/DM flows. */
function addCreatorMarketplace(){
 const explore=$('#page-explore');if(!explore||$('#nxCreatorMarketplace'))return;
 const panel=document.createElement('section');panel.className='nx-feature-panel';panel.id='nxCreatorMarketplace';
 panel.innerHTML='<div class="nx-panel-head"><div><h3>Creator Marketplace</h3><small style="color:var(--muted)">Discover creators and connect for collaborations</small></div><button class="nx-pill" id="nxMarketRefresh" type="button">Refresh ↻</button></div><div class="search" style="margin:0 0 12px">⌕ <input id="nxMarketSearch" placeholder="Find creators by name or username…" autocomplete="off"></div><div class="nx-market-grid" id="nxMarketGrid"><div class="search-hint">Loading real NEXORA creators…</div></div><p class="search-hint" style="margin:12px 0 0">Connect directly through NEXORA messages. This is a collaboration directory, not a payment or hiring service.</p>';
 explore.appendChild(panel);
 $('#nxMarketRefresh').addEventListener('click',loadCreatorMarketplace);
 let timer;$('#nxMarketSearch').addEventListener('input',e=>{clearTimeout(timer);timer=setTimeout(()=>loadCreatorMarketplace(e.target.value),220)});
 $('#nxMarketGrid').addEventListener('click',async e=>{
  const follow=e.target.closest('[data-market-follow]'),message=e.target.closest('[data-market-message]');
  if(follow){follow.dataset.followUser=follow.dataset.marketFollow;await toggleMemberFollow(follow);return}
  if(message){const person=window.nexoraPeople?.get(message.dataset.marketMessage);if(person)openDirectMessage(person)}
 });
 loadCreatorMarketplace();
}
async function loadCreatorMarketplace(term=''){
 const box=$('#nxMarketGrid');if(!box)return;
 const q=String(term||'').trim();box.innerHTML='<div class="search-hint">Finding creators…</div>';
 let query=supabaseClient.from('profiles').select('id,username,display_name,bio,avatar_url,is_verified').order('username',{ascending:true}).limit(60);
 if(q.length>=2){const safeQ=q.replace(/[%,()]/g,' ').trim();query=query.or('username.ilike.%'+safeQ+'%,display_name.ilike.%'+safeQ+'%')}
 const {data:people,error}=await query;
 if(error){box.innerHTML='<div class="search-hint">Creator directory could not load: '+safe(error.message)+'</div>';return}
 const creators=(people||[]).filter(p=>p.id!==currentUser?.id);
 if(!creators.length){box.innerHTML='<div class="search-hint">No creators found. Try another name.</div>';return}
 creators.forEach(p=>window.nexoraPeople?.set(p.id,p));
 const ids=creators.map(p=>p.id);
 const [videoResult,followResult]=await Promise.all([
  supabaseClient.from('videos').select('owner_id').in('owner_id',ids),
  currentUser?supabaseClient.from('follows').select('following_id').eq('follower_id',currentUser.id).in('following_id',ids):Promise.resolve({data:[],error:null})
 ]);
 if(videoResult.error){box.innerHTML='<div class="search-hint">Creator video stats could not load: '+safe(videoResult.error.message)+'</div>';return}
 const counts=new Map();(videoResult.data||[]).forEach(v=>counts.set(v.owner_id,(counts.get(v.owner_id)||0)+1));
 const following=new Set((followResult.data||[]).map(x=>x.following_id));
 box.innerHTML=creators.map(p=>'<article class="nx-market-card"><div class="nx-market-avatar">'+(p.avatar_url?'<img src="'+safe(p.avatar_url)+'" alt="">':safe((p.display_name||p.username||'N').slice(0,1).toUpperCase()))+'</div><div class="nx-market-copy"><b>'+safe(p.display_name||p.username||'NEXORA creator')+(p.is_verified?' <span class="verified-badge">✓</span>':'')+'</b><small>@'+safe(p.username||'member')+' · '+(counts.get(p.id)||0)+' videos</small><p>'+safe((p.bio||'NEXORA community creator').slice(0,110))+'</p></div><div class="nx-market-actions"><button type="button" class="nx-pill '+(following.has(p.id)?'active':'')+'" data-market-follow="'+safe(p.id)+'" data-following="'+(following.has(p.id)?'true':'false')+'">'+(following.has(p.id)?'Following':'Follow')+'</button><button type="button" class="nx-pill" data-market-message="'+safe(p.id)+'">Message</button></div></article>').join('');
}


/* Watch Later: private device-local saved-video collection. */
const NX_SAVED_KEY='nexora-watch-later-v1';
let nxSavedMode=false;
function getSavedVideoIds(){try{const v=JSON.parse(localStorage.getItem(NX_SAVED_KEY)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return[]}}
function setSavedVideoIds(ids){try{localStorage.setItem(NX_SAVED_KEY,JSON.stringify([...new Set(ids)]))}catch{toast('This browser could not save your Watch Later list.')}}
function updateSavedModeLabel(){const b=$('#nxWatchLaterMode');if(b)b.textContent='▣ Watch later · '+getSavedVideoIds().length}
function applySavedVideoFilter(){
 const saved=new Set(getSavedVideoIds()),cards=all('#videoFeed .video-card');
 cards.forEach(card=>{card.hidden=nxSavedMode&&!saved.has(card.dataset.videoId)});
 all('#videoFeed .nx-watch-empty').forEach(x=>x.remove());
 if(nxSavedMode&&!cards.some(card=>!card.hidden)){
  const empty=document.createElement('div');empty.className='empty-state nx-watch-empty';empty.textContent=saved.size?'Your saved videos are not in the currently loaded feed. Switch to For You or Recent to find them.':'No saved videos yet. Tap the bookmark on any video to keep it here.';
  $('#videoFeed')?.appendChild(empty);
 }
}
function addWatchLater(){
 const feed=$('#videoFeed'),modes=$('#nxDiscoveryModes');if(!feed||!modes||$('#nxWatchLaterMode'))return;
 injectStyle('nx-watch-later-style', '.nx-watch-save{border:1px solid #ffffff65;background:#07140dbb;color:#fff;border-radius:999px;padding:7px 9px;font-size:11px;font-weight:800;margin-top:7px}.nx-watch-save.is-saved{background:#b9f36b;color:#102015;border-color:#b9f36b}.video-card[hidden]{display:none!important}.nx-watch-empty{margin:14px 0}');
 const mode=document.createElement('button');mode.type='button';mode.id='nxWatchLaterMode';mode.className='nx-pill';mode.textContent='▣ Watch later · '+getSavedVideoIds().length;modes.appendChild(mode);
 modes.addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');if(!b)return;
  nxSavedMode=b.dataset.mode==='saved';
  if(nxSavedMode){requestAnimationFrame(applySavedVideoFilter)}
  else {requestAnimationFrame(()=>{feed.querySelectorAll('.video-card').forEach(card=>card.hidden=false);feed.querySelectorAll('.nx-watch-empty').forEach(x=>x.remove())})}
 });
 mode.dataset.mode='saved';
 feed.addEventListener('click',e=>{
  const b=e.target.closest('[data-watch-save]');if(!b)return;
  const id=b.dataset.watchSave;if(!id)return;
  let ids=getSavedVideoIds();const exists=ids.includes(id);
  ids=exists?ids.filter(x=>x!==id):[...ids,id];setSavedVideoIds(ids);
  b.classList.toggle('is-saved',!exists);b.textContent=exists?'▣ Save for later':'✓ Saved';
  updateSavedModeLabel();if(nxSavedMode)applySavedVideoFilter();
  toast(exists?'Removed from Watch Later':'Added to Watch Later');
 });
 const decorate=()=>{
  feed.querySelectorAll('.video-card').forEach(card=>{
   const actions=card.querySelector('.video-side-actions');if(!actions||actions.querySelector('[data-watch-save]'))return;
   const id=card.dataset.videoId;if(!id)return;
   const saved=getSavedVideoIds().includes(id),b=document.createElement('button');
   b.type='button';b.className='nx-watch-save'+(saved?' is-saved':'');b.dataset.watchSave=id;b.textContent=saved?'✓ Saved':'▣ Save for later';b.setAttribute('aria-label',saved?'Remove from Watch Later':'Save video for later');actions.appendChild(b);
  });
  updateSavedModeLabel();if(nxSavedMode)applySavedVideoFilter();
 };
 const observer=new MutationObserver(decorate);observer.observe(feed,{childList:true,subtree:true});decorate();
}

function init(){
 addStoriesUI();addDiscoveryUI();addWatchLater();addCreatorMarketplace();addCreatorStudio();addProfileCustomization();addNotificationFilters();addVoiceNotes();addLiveModeration();patchLiveMuteCheck();
 if(currentUser){loadStories();loadCreatorStudio();loadProfileCustomization()}
 document.addEventListener('click',e=>{if(e.target.closest('[data-page="home"]'))loadStories();if(e.target.closest('[data-page="profile"]')){loadCreatorStudio();loadProfileCustomization()}});
 if(supabaseClient?.auth)supabaseClient.auth.onAuthStateChange(()=>{setTimeout(()=>{loadStories();loadCreatorStudio();loadProfileCustomization()},300)});
}
init();
})();