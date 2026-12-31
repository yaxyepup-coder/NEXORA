/* NEXORA Social Pack 01 — persistent post actions. */
(()=>{'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bridge=()=>window.nexoraSocialBridge;
const client=()=>bridge()?.client?.();
const user=()=>bridge()?.user?.();
const say=m=>bridge()?.toast?.(m);
const signIn=()=>{bridge()?.openAuth?.('signin');say('Sign in to use this feature.');};
const css=document.createElement('style');
css.textContent='.nx-post-tools{display:flex;gap:8px;flex-wrap:wrap;margin-top:11px;padding-top:10px;border-top:1px solid var(--line)}.nx-post-tools button{border:1px solid var(--line);background:var(--paper);color:var(--muted);border-radius:999px;padding:7px 10px;font-size:11px;font-weight:800}.nx-post-tools button.active{background:#0b9b68;color:#fff;border-color:#0b9b68}.nx-tag{color:#087b52;font-weight:800;text-decoration:none}.nx-tag:hover{text-decoration:underline}';
document.head.appendChild(css);
function decorate(){
 const feed=$('#feed');if(!feed)return;
 feed.querySelectorAll('.post[data-post-id]').forEach(card=>{
  if(card.querySelector('.nx-post-tools'))return;
  const id=card.dataset.postId,owner=card.querySelector('.post-head small')?.textContent||'';
  const tools=document.createElement('div');tools.className='nx-post-tools';
  tools.innerHTML='<button type="button" data-nx-action="save">☆ Save</button><button type="button" data-nx-action="repost">↻ Repost</button><button type="button" data-nx-action="pin">⌖ Pin</button>';
  if(user()?.id && card.querySelector('.post-head')?.dataset.authorId===user().id){}
  const body=card.querySelector('.post-text');
  if(body){body.innerHTML=esc(body.textContent).replace(/(^|\s)#([\p{L}\p{N}_]{1,50})/gu,'$1<a class="nx-tag" href="#tag-$2" data-nx-tag="$2">#$2</a>');}
  card.appendChild(tools);
  if(user()?.id){
   client().from('posts').select('author_id').eq('id',id).maybeSingle().then(({data})=>{
    if(!data||data.author_id!==user().id)return;
    const edit=document.createElement('button');edit.type='button';edit.dataset.nxAction='edit';edit.textContent='✎ Edit';
    const del=document.createElement('button');del.type='button';del.dataset.nxAction='delete';del.textContent='Delete';
    const pin=tools.querySelector('[data-nx-action="pin"]');tools.insertBefore(edit,pin);tools.appendChild(del);
   });
  }
 });
}
async function toggle(table,id,button,activeText,inactiveText){
 if(!user()){signIn();return}
 const db=client(),uid=user().id;
 const {data,error}=await db.from(table).select('post_id').eq('user_id',uid).eq('post_id',id).maybeSingle();
 if(error){say(error.message);return}
 let result;
 if(data)result=await db.from(table).delete().eq('user_id',uid).eq('post_id',id);
 else result=await db.from(table).insert({user_id:uid,post_id:id});
 if(result.error){say(result.error.message);return}
 button.classList.toggle('active',!data);button.textContent=data?inactiveText:activeText;
 say(data?'Removed':'Saved');
}
document.addEventListener('click',async e=>{
 const tag=e.target.closest('[data-nx-tag]');
 if(tag){e.preventDefault();const feed=$('#feed'),word=tag.dataset.nxTag;if(!feed)return;feed.innerHTML='<div class="empty-state">Loading #'+esc(word)+'…</div>';const {data,error}=await client().from('posts').select('id,body,media_url,created_at,author_id,profiles(username,display_name,avatar_url,is_verified),post_likes(user_id),comments(id)').ilike('body','%#'+word+'%').order('created_at',{ascending:false}).limit(50);if(error){feed.textContent=error.message;return}if(!data?.length){feed.textContent='No posts found for #'+word;return}feed.innerHTML=data.map(p=>'<article class="post" data-post-id="'+esc(p.id)+'"><div class="post-head"><div class="avatar">'+esc((p.profiles?.display_name||p.profiles?.username||'N').slice(0,1).toUpperCase())+'</div><div class="meta"><b>'+esc(p.profiles?.display_name||p.profiles?.username||'NEXORA member')+'</b><small>@'+esc(p.profiles?.username||'member')+'</small></div></div><p class="post-text">'+esc(p.body)+'</p>'+(p.media_url?'<img src="'+esc(p.media_url)+'" alt="Post media" style="width:100%;border-radius:14px;max-height:420px;object-fit:cover">':'')+'<div class="post-actions"><span>'+((p.post_likes||[]).length)+' likes</span><span>'+((p.comments||[]).length)+' comments</span></div></article>').join('');decorate();return}
 const b=e.target.closest('[data-nx-action]');if(!b)return;
 const card=b.closest('[data-post-id]'),id=card?.dataset.postId;if(!id)return;
 const action=b.dataset.nxAction;
 if(action==='save')return toggle('post_bookmarks',id,b,'★ Saved','☆ Save');
 if(action==='repost')return toggle('post_reposts',id,b,'✓ Reposted','↻ Repost');
 if(action==='pin')return toggle('post_pins',id,b,'⌖ Pinned','⌖ Pin');
 if(!user()){signIn();return}
 if(action==='edit'){
  const old=card.querySelector('.post-text')?.textContent||'',next=prompt('Edit your post',old);if(next===null)return;const body=next.trim();if(!body||body.length>5000){say('Post must contain 1–5000 characters.');return}
  const {error}=await client().from('posts').update({body}).eq('id',id).eq('author_id',user().id);if(error){say(error.message);return}say('Post updated.');await bridge()?.loadFeed?.();
 }
 if(action==='delete'){
  if(!confirm('Delete this post? This cannot be undone.'))return;
  const {error}=await client().from('posts').delete().eq('id',id).eq('author_id',user().id);if(error){say(error.message);return}card.remove();say('Post deleted.');
 }
});
const start=()=>{const feed=$('#feed');if(!feed)return;new MutationObserver(decorate).observe(feed,{childList:true,subtree:true});decorate()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.addEventListener('nexora:feed-updated',decorate);
})();