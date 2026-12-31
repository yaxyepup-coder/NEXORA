/* NEXORA Inbox redesign — preserves the existing real DM and notification systems. */
(()=>{
 const page=document.querySelector('#page-messages');if(!page||document.querySelector('#nxInboxSkin'))return;
 const style=document.createElement('style');style.id='nxInboxSkin';style.textContent=`
 body.nx-inbox-mode{background:#000!important;color:#fff!important}
 body.nx-inbox-mode .app{display:block!important;max-width:760px!important;padding:18px 18px 110px!important}
 body.nx-inbox-mode .sidebar,body.nx-inbox-mode .rightbar,body.nx-inbox-mode .topbar{display:none!important}
 body.nx-inbox-mode #page-messages{display:block!important;min-height:calc(100dvh - 110px)}
 body.nx-inbox-mode #nxWorldChat{display:none!important}
 body.nx-inbox-mode .nx-inbox-create,body.nx-inbox-mode .nx-inbox-search{appearance:none!important;-webkit-appearance:none!important;background:transparent!important;border:0!important;box-shadow:none!important;outline:0!important}
 body.nx-inbox-mode .nx-inbox-create{width:100px;height:auto;padding:0!important;border-radius:0!important}
 body.nx-inbox-mode .nx-inbox-create .nx-inbox-create-avatar{border:0!important;box-shadow:none!important}
 body.nx-inbox-mode .nx-inbox-search{width:48px;height:48px;border-radius:50%!important;background:#202020!important;color:#fff!important}
 body.nx-inbox-mode .nx-inbox-special{background:transparent!important;box-shadow:none!important;border:0!important;border-radius:0!important}
 body.nx-inbox-mode .nx-inbox-special .nx-inbox-symbol{border:0!important;box-shadow:none!important}
 body.nx-inbox-mode .mobile-nav{height:78px!important;min-height:78px!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom))!important;border:0!important;border-top:1px solid #222!important;border-radius:0!important;box-shadow:0 -8px 28px #000!important;background:#050505!important;backdrop-filter:none!important}
 body.nx-inbox-mode .mobile-nav button{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important}
 body.nx-inbox-mode .mobile-nav button.create-tab{background:transparent!important;color:#fff!important;border:2px solid #18c7e8!important;border-radius:16px!important;box-shadow:3px 0 #f42c78!important}
 body.nx-inbox-mode .mobile-nav button.active{color:#fff!important}
 body.nx-inbox-mode .mobile-nav .mobile-nav-icon{font-size:23px!important}

 body.nx-inbox-mode #page-messages .section-head{margin:8px 2px 24px;justify-content:center;position:relative}
 body.nx-inbox-mode #page-messages .section-head h3{font:800 27px 'DM Sans',sans-serif;color:#fff;letter-spacing:-.8px}
 body.nx-inbox-mode .dm-secure-label{position:absolute;right:0;top:5px;color:#35d78b;font-size:9px}
 body.nx-inbox-mode .nx-inbox-toolbar{display:flex;align-items:center;gap:12px;margin:0 0 20px}
 body.nx-inbox-mode .nx-inbox-create{width:100px;flex:none;text-align:center;color:#fff;font-size:13px;font-weight:800}
 body.nx-inbox-mode .nx-inbox-create .nx-inbox-create-avatar{width:88px;height:88px;margin:0 auto 10px;border-radius:50%;background:#202020;display:grid;place-items:center;color:#fff;font-size:34px;position:relative}
 body.nx-inbox-mode .nx-inbox-create .nx-inbox-create-avatar:after{content:'+';position:absolute;right:-1px;bottom:0;width:34px;height:34px;border-radius:50%;background:#16bde4;border:4px solid #000;display:grid;place-items:center;font-size:26px;line-height:1}
 body.nx-inbox-mode .nx-inbox-search{margin-left:auto;border:0;background:transparent;color:#fff;font-size:29px;padding:12px}
 body.nx-inbox-mode .dm-layout{display:flex;flex-direction:column;gap:0;min-height:0}
 body.nx-inbox-mode .dm-sidebar,body.nx-inbox-mode .dm-thread{background:transparent!important;border:0!important;border-radius:0!important;padding:0!important;min-height:0!important}
 body.nx-inbox-mode .dm-sidebar>.search{background:#181818!important;border:1px solid #292929!important;border-radius:14px!important;padding:13px!important;margin:0 0 14px;color:#aaa}
 body.nx-inbox-mode .dm-sidebar>.search input{color:#fff!important}
 body.nx-inbox-mode .dm-list-heading{color:#777;margin:8px 0;font-size:11px;text-transform:uppercase;letter-spacing:1px}
 body.nx-inbox-mode .dm-conversation{position:relative;min-height:88px;padding:13px 4px;border:0!important;border-radius:0!important;background:transparent!important;gap:14px}
 body.nx-inbox-mode .dm-conversation .avatar{width:64px;height:64px;flex:none;background:#202020;color:#fff;overflow:hidden}
 body.nx-inbox-mode .dm-conversation .dm-person{min-width:0;flex:1}
 body.nx-inbox-mode .dm-conversation b{font-size:16px;color:#fff;margin-bottom:5px}
 body.nx-inbox-mode .dm-conversation small{font-size:13px;color:#999;white-space:normal;line-height:1.4}
 body.nx-inbox-mode .dm-conversation.active{background:#141414!important;border-radius:14px!important}
 body.nx-inbox-mode .nx-inbox-special{display:flex;align-items:center;gap:14px;min-height:88px;padding:13px 4px;border-bottom:1px solid #151515;color:#fff;cursor:pointer}
 body.nx-inbox-mode .nx-inbox-special .nx-inbox-symbol{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;flex:none;font-size:27px;font-weight:900}
 body.nx-inbox-mode .nx-inbox-special b{font-size:16px;display:block;line-height:1.35}
 body.nx-inbox-mode .nx-inbox-special small{display:block;color:#999;font-size:13px;margin-top:4px}
 body.nx-inbox-mode .nx-inbox-dot{margin-left:auto;flex:none;background:#ff2d62;color:#fff;border-radius:99px;padding:4px 9px;font-size:12px;font-weight:900}
 body.nx-inbox-mode .nx-inbox-activity .nx-inbox-symbol{background:#f32c70}
 body.nx-inbox-mode .nx-inbox-system .nx-inbox-symbol{background:#272832}
 body.nx-inbox-mode .dm-hint{color:#888}
 body.nx-inbox-mode .dm-thread{display:none!important}
 body.nx-inbox-mode.nx-thread-open .dm-sidebar{display:none!important}
 body.nx-inbox-mode.nx-thread-open .dm-thread{display:flex!important;min-height:calc(100dvh - 190px)!important}
 body.nx-inbox-mode .dm-thread-header{color:#fff;border-bottom:1px solid #222;padding:12px 4px}
 body.nx-inbox-mode .dm-thread-header strong{color:#fff}
 body.nx-inbox-mode .dm-thread-header span{color:#aaa}
 body.nx-inbox-mode .dm-messages{max-height:none}
 body.nx-inbox-mode .dm-bubble{background:#222;color:#fff}
 body.nx-inbox-mode .dm-bubble.mine{background:#087f55;color:#fff}
 body.nx-inbox-mode .dm-send-form{border-color:#222}
 body.nx-inbox-mode .dm-send-form input{background:#191919!important;border-color:#303030!important;color:#fff!important}
 body.nx-inbox-mode .dm-send-form button{background:#16bde4;color:#00131a}
 body.nx-inbox-mode .mobile-nav{background:#050505ed!important;border-color:#222!important}
 body.nx-inbox-mode .mobile-nav button{color:#aaa}
 body.nx-inbox-mode .mobile-nav button.active{color:#fff}
 body.nx-inbox-mode .mobile-nav button.create-tab{background:#fff!important;color:#000!important}
 @media(min-width:701px){body.nx-inbox-mode .app{max-width:700px!important}}
 `;
 document.head.appendChild(style);
 const head=page.querySelector('.section-head');if(head){head.innerHTML='<h3>Inbox</h3><span class="dm-secure-label">● ONLINE</span>'}
 const layout=page.querySelector('.dm-layout'),side=page.querySelector('.dm-sidebar'),list=page.querySelector('#dmConversationList');if(!layout||!side||!list)return;
 const toolbar=document.createElement('div');toolbar.className='nx-inbox-toolbar';toolbar.innerHTML='<button type="button" class="nx-inbox-create" aria-label="Start a conversation"><span class="nx-inbox-create-avatar">＋</span>Create</button><button type="button" class="nx-inbox-search" aria-label="Search inbox">⌕</button>';side.insertBefore(toolbar,side.firstChild);
 const special=document.createElement('div');special.innerHTML='<div class="nx-inbox-special nx-inbox-activity" role="button" tabindex="0"><span class="nx-inbox-symbol">➤</span><span><b>Activity &amp; new followers</b><small>Your likes, follows and comments</small></span><span class="nx-inbox-dot" id="nxInboxActivityCount" hidden>1</span></div><div class="nx-inbox-special nx-inbox-system" role="button" tabindex="0"><span class="nx-inbox-symbol">▣</span><span><b>System notifications</b><small>Updates and important NEXORA news</small></span><span class="nx-inbox-dot" hidden>•</span></div>';
 side.insertBefore(special,side.querySelector('.search'));
 const openSearch=()=>{const input=page.querySelector('#dmPeopleSearch');input?.focus();input?.scrollIntoView({behavior:'smooth',block:'center'})};
 toolbar.querySelector('.nx-inbox-create').addEventListener('click',openSearch);
 toolbar.querySelector('.nx-inbox-search').addEventListener('click',openSearch);
 special.querySelector('.nx-inbox-activity').addEventListener('click',()=>{document.querySelector('[data-page="notifications"]')?.click()});
 special.querySelector('.nx-inbox-system').addEventListener('click',()=>{document.querySelector('[data-page="notifications"]')?.click()});
 const back=document.createElement('button');back.type='button';back.textContent='← Inbox';back.className='nx-pill';back.style.marginBottom='10px';back.addEventListener('click',()=>document.body.classList.remove('nx-thread-open'));
 const thread=page.querySelector('.dm-thread');thread?.insertBefore(back,thread.firstChild);
 list.addEventListener('click',e=>{if(e.target.closest('[data-open-dm]'))document.body.classList.add('nx-thread-open')});
 if(page.classList.contains('active'))document.body.classList.add('nx-inbox-mode');
 document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.page!=='messages')document.body.classList.remove('nx-inbox-mode','nx-thread-open');else document.body.classList.add('nx-inbox-mode')}));
 const observer=new MutationObserver(()=>{if(document.body.classList.contains('nx-inbox-mode'))document.body.classList.add('nx-inbox-mode')});
 observer.observe(list,{childList:true,subtree:true});
 const input=page.querySelector('#dmPeopleSearch');if(input){input.placeholder='Search people…';}
})();



/* WhatsApp-inspired NEXORA messaging polish — existing DM controls remain authoritative. */
(()=>{const s=document.createElement('style');s.id='nxWhatsAppPolish';s.textContent="\nbody.nx-inbox-mode{background:#050806!important;color:#f2fff7!important}\nbody.nx-inbox-mode #page-messages .section-head{justify-content:flex-start!important;margin:4px 0 18px!important}\nbody.nx-inbox-mode #page-messages .section-head h3{font-size:26px!important;letter-spacing:-.8px!important}\nbody.nx-inbox-mode .dm-secure-label{position:static!important;margin-left:auto!important;color:#59dca0!important}\nbody.nx-inbox-mode .nx-inbox-toolbar{gap:10px!important;margin-bottom:16px!important}\nbody.nx-inbox-mode .nx-inbox-create{width:auto!important;display:flex!important;align-items:center!important;gap:10px!important;padding:9px 15px 9px 9px!important;border:1px solid #ffffff1a!important;border-radius:999px!important;background:linear-gradient(145deg,#14251b,#0b130e)!important;box-shadow:0 8px 22px #0008,inset 0 1px #ffffff18!important;color:#eafff2!important}\nbody.nx-inbox-mode .nx-inbox-create .nx-inbox-create-avatar{width:43px!important;height:43px!important;margin:0!important;border-radius:50%!important;background:linear-gradient(145deg,#28d98b,#08754c)!important;color:#03190e!important;font-size:25px!important;box-shadow:0 5px 18px #00d98b33!important}\nbody.nx-inbox-mode .nx-inbox-create .nx-inbox-create-avatar:after{display:none!important}\nbody.nx-inbox-mode .nx-inbox-search{margin-left:auto!important;width:46px!important;height:46px!important;border:1px solid #ffffff1b!important;background:#111b15!important;color:#caffdf!important;font-size:25px!important;box-shadow:0 7px 20px #0008!important}\nbody.nx-inbox-mode .dm-sidebar>.search{background:#101913!important;border:1px solid #ffffff1a!important;border-radius:15px!important}\nbody.nx-inbox-mode .dm-sidebar>.search input{color:#f5fff8!important}\nbody.nx-inbox-mode .dm-list-heading{margin:17px 3px 8px!important;color:#6fe5aa!important;letter-spacing:1.4px!important}\nbody.nx-inbox-mode .dm-conversation{min-height:78px!important;padding:10px 8px!important;border-bottom:1px solid #ffffff0d!important;border-radius:15px!important;transition:background .18s ease,transform .18s ease!important}\nbody.nx-inbox-mode .dm-conversation:hover,body.nx-inbox-mode .dm-conversation.active{background:linear-gradient(100deg,#10251a,#0a110d)!important;border:1px solid #1a694455!important;transform:translateX(2px)!important}\nbody.nx-inbox-mode .dm-conversation .avatar{width:56px!important;height:56px!important;border:1px solid #42d99655!important;background:#14251b!important}\nbody.nx-inbox-mode .dm-conversation b{font-size:14px!important;font-weight:750!important}\nbody.nx-inbox-mode .dm-conversation small{font-size:12px!important;color:#9aada1!important;white-space:nowrap!important;text-overflow:ellipsis!important;overflow:hidden!important}\nbody.nx-inbox-mode.nx-thread-open .dm-thread{min-height:calc(100dvh - 150px)!important;padding:0 0 calc(10px + env(safe-area-inset-bottom))!important}\nbody.nx-inbox-mode .dm-thread-header{position:sticky!important;top:0!important;z-index:4!important;display:flex!important;align-items:center!important;gap:12px!important;min-height:66px!important;padding:10px 12px!important;border:1px solid #ffffff16!important;border-radius:17px!important;background:#0c1510ed!important;backdrop-filter:blur(18px)!important}\nbody.nx-inbox-mode .dm-thread-header strong{font-size:15px!important}\nbody.nx-inbox-mode .dm-messages{flex:1!important;max-height:none!important;min-height:48vh!important;padding:17px 8px!important;gap:10px!important;background-color:#070c09!important;background-image:radial-gradient(#2bd58a0b 1px,transparent 1px)!important;background-size:18px 18px!important;border-radius:18px!important}\nbody.nx-inbox-mode .dm-bubble{max-width:84%!important;padding:10px 13px!important;border:1px solid #ffffff0d!important;border-radius:16px 16px 16px 5px!important;background:linear-gradient(145deg,#17231b,#101812)!important;color:#effff5!important;box-shadow:0 5px 16px #0005!important;font-size:13px!important}\nbody.nx-inbox-mode .dm-bubble.mine{border-color:#20c77b38!important;border-radius:16px 16px 5px 16px!important;background:linear-gradient(145deg,#087b50,#075d3e)!important;color:#f5fff9!important}\nbody.nx-inbox-mode .dm-bubble time{font-size:9px!important;color:#b6d8c4!important;text-align:right!important}\nbody.nx-inbox-mode .dm-send-form{position:sticky!important;bottom:0!important;z-index:5!important;display:flex!important;align-items:center!important;gap:8px!important;padding:10px!important;margin-top:9px!important;border:1px solid #ffffff18!important;border-radius:18px!important;background:#0d1711ed!important;backdrop-filter:blur(18px)!important;box-shadow:0 8px 28px #0008!important}\nbody.nx-inbox-mode .dm-send-form input{min-height:46px!important;padding:12px 14px!important;border:1px solid #ffffff16!important;border-radius:14px!important;background:#111d15!important;color:#fff!important}\nbody.nx-inbox-mode .dm-send-form button{min-height:44px!important;padding:0 17px!important;border:1px solid #aaffd0!important;border-radius:14px!important;background:linear-gradient(145deg,#36e99b,#087a50)!important;color:#03180e!important;font-weight:900!important;box-shadow:0 5px 0 #045235,0 9px 18px #00d98b25,inset 0 1px #ffffff99!important}\nbody.nx-inbox-mode .nx-pill{border:1px solid #ffffff1c!important;border-radius:12px!important;background:#101a14!important;color:#b9f5d0!important}\nbody.nx-inbox-mode .dm-video-share{display:grid!important;gap:5px!important;max-width:260px!important;padding:14px!important;border:1px solid #35d99255!important;border-radius:14px!important;background:linear-gradient(145deg,#173a28,#0b2015)!important;color:#fff!important;text-align:left!important}\nbody.nx-inbox-mode .dm-video-share span{font-size:10px!important;color:#a7d9ba!important}\n@media(max-width:700px){body.nx-inbox-mode .app{padding:12px 12px calc(92px + env(safe-area-inset-bottom))!important}body.nx-inbox-mode.nx-thread-open .app{padding-bottom:calc(12px + env(safe-area-inset-bottom))!important}body.nx-inbox-mode.nx-thread-open .mobile-nav{display:none!important}body.nx-inbox-mode .dm-thread-header{top:0!important}body.nx-inbox-mode .dm-messages{min-height:50vh!important}body.nx-inbox-mode .dm-send-form{bottom:0!important}}\n";document.head.appendChild(s)})();
