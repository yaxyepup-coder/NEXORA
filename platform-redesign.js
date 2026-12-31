/* NEXORA original social shell: familiar five-destination navigation, existing pages and data remain intact. */
(()=>{'use strict';
if(window.__nexoraPlatformShell)return;window.__nexoraPlatformShell=true;
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const labels={home:['⌂','Home'],explore:['⌕','Explore'],videos:['▣','Reels'],profile:['◉','Profile']};
function goPage(name){
 const target=$('#page-'+name);if(!target)return;
 if(name==='messages'){const old=$('#nxLegacyNav [data-page="messages"]');old?.click();return}
 if(name==='notifications'){const old=$('#nxLegacyNav [data-page="notifications"]');old?.click();return}
 if(name==='news'||name==='communities'){const old=$('#nxLegacyNav [data-page="'+name+'"]');old?.click();return}
 if(name==='videos'){all('.page').forEach(p=>p.classList.toggle('active',p===target));all('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page==='videos'));document.body.classList.add('video-mode');$('#pageTitle').textContent='NEXORA Reels';$('#liveLobby').hidden=true;target.classList.remove('show-live-lobby');window.scrollTo({top:0,behavior:'smooth'});return}
 const old=$('#nxLegacyNav [data-page="'+name+'"]');old?.click();
}
function navButton(name,label,icon){const b=document.createElement('button');b.type='button';b.dataset.page=name;b.innerHTML='<span class="mobile-nav-icon">'+icon+'</span><span>'+label+'</span>';b.addEventListener('click',()=>goPage(name));return b}
function mountNav(){
 const mobile=$('#mobileNav');if(mobile&&!mobile.dataset.nxBuilt){mobile.dataset.nxBuilt='1';mobile.innerHTML='';mobile.append(navButton('home','Home','⌂'),navButton('explore','Explore','⌕'));const create=document.createElement('button');create.type='button';create.id='nxCreateMain';create.className='create-tab';create.innerHTML='<span class="mobile-nav-icon">＋</span><span>Create</span>';create.addEventListener('click',()=>{const trigger=$('#createBtn')||$('#mobileCreate');if(trigger)trigger.click()});mobile.append(create,navButton('videos','Reels','▣'),navButton('profile','Profile','◉'))}
 const oldSide=$('#sideNav');if(oldSide&&!oldSide.dataset.nxBuilt){oldSide.dataset.nxBuilt='1';oldSide.id='nxLegacyNav';oldSide.style.display='none';const side=document.createElement('nav');side.className='nav';side.id='sideNav';oldSide.parentNode.insertBefore(side,oldSide.nextSibling);const keep=['home','explore','videos','profile'];keep.forEach(n=>side.append(navButton(n,labels[n][1],labels[n][0])));const more=document.createElement('div');more.className='nx-more-nav';more.innerHTML='<div class="nx-more-label">MORE</div>';[['news','News','▤'],['communities','Communities','◈'],['messages','Messages','✉'],['notifications','Activity','♡']].forEach(([n,l,i])=>more.append(navButton(n,l,i)));side.append(more)}
 const create=$('#createBtn');if(create&&!create.dataset.nxBound){create.dataset.nxBound='1';create.addEventListener('click',()=>$('#modal')?.classList.add('open'))}
}
function bindHeader(){
 const bar=$('.top-actions');if(!bar||$('#nxHeaderInbox'))return;
 const inbox=document.createElement('button');inbox.id='nxHeaderInbox';inbox.className='icon-btn';inbox.type='button';inbox.title='Inbox';inbox.setAttribute('aria-label','Inbox');inbox.textContent='✉';inbox.addEventListener('click',()=>goPage('messages'));bar.prepend(inbox);
}
function syncActive(){
 const active=$('.page.active')?.id?.replace('page-','');all('#mobileNav [data-page],#sideNav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===active));
}
function init(){mountNav();bindHeader();syncActive();document.addEventListener('click',e=>{if(e.target.closest('[data-page]'))setTimeout(syncActive,0)});const mo=new MutationObserver(syncActive);const main=$('main');if(main)mo.observe(main,{attributes:true,subtree:true,attributeFilter:['class']});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();