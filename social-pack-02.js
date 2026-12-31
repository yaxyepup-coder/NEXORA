/* NEXORA Social Pack 02 — create and vote in real database-backed polls. */
(()=>{'use strict';
const $=s=>document.querySelector(s),bridge=()=>window.nexoraSocialBridge,db=()=>bridge()?.client?.(),me=()=>bridge()?.user?.(),say=m=>bridge()?.toast?.(m);
const modal=$('#modal'),publish=$('#publish'),textarea=$('#postText');if(!modal||!publish||!textarea)return;
const panel=document.createElement('section');panel.className='nx-poll-compose';panel.innerHTML='<button type="button" class="nx-poll-toggle">＋ Add a poll</button><div class="nx-poll-fields" hidden><label>Poll question</label><input class="nx-poll-question" maxlength="240" placeholder="Ask your community…"><label>Options (2–6)</label><div class="nx-poll-options"><input maxlength="100" placeholder="Option 1"><input maxlength="100" placeholder="Option 2"></div><button type="button" class="nx-poll-add-option">＋ Add option</button></div>';
textarea.insertAdjacentElement('afterend',panel);
const style=document.createElement('style');style.textContent='.nx-poll-compose{margin-top:12px}.nx-poll-toggle,.nx-poll-add-option{border:1px solid #b8e7cc;background:#eefaf2;color:#087b52;border-radius:11px;padding:9px 12px;font-size:12px;font-weight:800}.nx-poll-fields{display:grid;gap:8px;margin-top:10px}.nx-poll-fields[hidden]{display:none}.nx-poll-fields label{font-size:11px;font-weight:800;color:var(--muted)}.nx-poll-fields input{width:100%;padding:11px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink)}.nx-poll-options{display:grid;gap:7px}.nx-poll-card{margin:12px 0;padding:13px;border:1px solid var(--line);border-radius:15px;background:linear-gradient(135deg,#f7fff9,#effaf3)}.nx-poll-card h4{margin:0 0 10px;font-size:14px}.nx-poll-choice{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;margin:7px 0;padding:10px 12px;border:1px solid #cce8d5;border-radius:10px;background:#fff;color:var(--ink);text-align:left;font-weight:700;font-size:12px}.nx-poll-choice:disabled{opacity:.7}.nx-poll-meta{font-size:10px;color:var(--muted);margin-top:9px}';document.head.appendChild(style);
const toggle=panel.querySelector('.nx-poll-toggle'),fields=panel.querySelector('.nx-poll-fields'),opts=panel.querySelector('.nx-poll-options');
toggle.addEventListener('click',()=>{fields.hidden=!fields.hidden;toggle.textContent=fields.hidden?'＋ Add a poll':'− Remove poll'});
panel.querySelector('.nx-poll-add-option').addEventListener('click',()=>{if(opts.children.length>=6)return say('Polls support up to 6 options.');const input=document.createElement('input');input.maxLength=100;input.placeholder='Option '+(opts.children.length+1);opts.appendChild(input)});
publish.addEventListener('click',async e=>{
 if(fields.hidden)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!me()){bridge()?.openAuth?.('signin');say('Sign in to publish a poll.');return}
 const body=textarea.value.trim(),question=panel.querySelector('.nx-poll-question').value.trim(),labels=[...opts.querySelectorAll('input')].map(x=>x.value.trim()).filter(Boolean);
 if(!body&&!question)return say('Write a post or poll question first.');
 if(question.length<3||labels.length<2||new Set(labels).size!==labels.length)return say('Add a question and at least 2 different options.');
 publish.disabled=true;publish.textContent='Publishing…';
 try{
  const {data:post,error:pe}=await db().from('posts').insert({author_id:me().id,body:body||question}).select('id').single();if(pe)throw pe;
  const {data:poll,error:qe}=await db().from('post_polls').insert({post_id:post.id,question}).select('id').single();if(qe)throw qe;
  const {error:oe}=await db().from('poll_options').insert(labels.map((label,i)=>({poll_id:poll.id,label,position:i+1})));if(oe)throw oe;
  textarea.value='';$('#quickPost').value='';panel.querySelector('.nx-poll-question').value='';opts.innerHTML='<input maxlength="100" placeholder="Option 1"><input maxlength="100" placeholder="Option 2">';fields.hidden=true;toggle.textContent='＋ Add a poll';modal.classList.remove('open');await bridge()?.loadFeed?.();say('Poll published to NEXORA.');
 }catch(err){say('Poll failed: '+(err.message||'Please try again.'))}finally{publish.disabled=false;publish.textContent='Publish post'}
},true);
async function decoratePolls(){
 const cards=document.querySelectorAll('#feed .post[data-post-id]');
 for(const card of cards){if(card.querySelector('.nx-poll-card'))continue;
  const {data:p,error}=await db().from('post_polls').select('id,question,poll_options(id,label,position),poll_votes(user_id,option_id)').eq('post_id',card.dataset.postId).maybeSingle();
  if(error||!p)continue;
  const total=(p.poll_votes||[]).length,own=me()?p.poll_votes?.find(v=>v.user_id===me().id):null;
  const box=document.createElement('section');box.className='nx-poll-card';box.innerHTML='<h4>'+esc(p.question)+'</h4>'+[...(p.poll_options||[])].sort((a,b)=>a.position-b.position).map(o=>{const count=p.poll_votes.filter(v=>v.option_id===o.id).length,pct=total?Math.round(count/total*100):0;return '<button class="nx-poll-choice" data-poll="'+p.id+'" data-option="'+o.id+'" '+(own?'disabled':'')+'><span>'+esc(o.label)+'</span><span>'+(own?pct+'%':'Vote')+'</span></button>'}).join('')+'<div class="nx-poll-meta">'+total+' vote'+(total===1?'':'s')+(own?' · You voted':' · Choose one option')+'</div>';
  card.querySelector('.post-text')?.insertAdjacentElement('afterend',box);
 }
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.addEventListener('click',async e=>{const b=e.target.closest('.nx-poll-choice');if(!b)return;if(!me()){bridge()?.openAuth?.('signin');say('Sign in to vote.');return}b.disabled=true;const {error}=await db().from('poll_votes').upsert({user_id:me().id,poll_id:b.dataset.poll,option_id:b.dataset.option},{onConflict:'user_id,poll_id'});if(error){b.disabled=false;say(error.message);return}document.querySelectorAll('#feed .post').forEach(c=>{if(c.dataset.postId===b.closest('.post')?.dataset.postId)c.querySelector('.nx-poll-card')?.remove()});await decoratePolls();say('Vote recorded.')});
const feed=$('#feed');if(feed){new MutationObserver(()=>{clearTimeout(window.__nxPollTimer);window.__nxPollTimer=setTimeout(decoratePolls,180)}).observe(feed,{childList:true,subtree:true});decoratePolls()}
function escDummy(){}
})();