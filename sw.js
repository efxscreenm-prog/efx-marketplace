$('header').insertAdjacentHTML('beforeend','<button id="space">🏢 Mon espace</button><button id="bell">🔔</button><button id="diag">🩺 Diagnostic v6</button><div id="err" style="width:100%;color:#b00020"></div>');
async function diagnose(){const u=(await db.auth.getUser()).data.user;const lines=['Version du site : 6','Compte : '+(u?u.email:'non connecté')];
if(u){const a=await db.rpc('mp_is_admin');lines.push('Administrateur : '+(a.error?a.error.message:a.data?'oui':'non'));
for(const[f,t]of[['schema.sql','mp_companies'],['v2.sql','mp_profiles'],['v3.sql','mp_methods'],['v4.sql','mp_uplans']]){const r=await db.from(t).select().limit(1);lines.push(f+' : '+(r.error?'PROBLÈME – '+r.error.message:'OK'))}}
app.innerHTML='<div class="box"><h2>Diagnostic</h2>'+lines.map(l=>`<p>${h(l)}</p>`).join('')+'</div>'}
const newCo=()=>form('Ajouter une entreprise',['Nom',['Nature',['commerce','service']],'Type d’activité'],async v=>{await q(db.from('mp_companies').insert({name:v[0],kind:v[1],activity:v[2]}));await start();mySpace()});
function mySpace(){if(!user)return alert('Connectez-vous d’abord.');track('mySpace');view=mySpace;$('#sub').innerHTML='';const own=all.filter(c=>c.owner===user.id);
app.innerHTML='<h2>Mon espace</h2>'+(admin||(!own.length&&me.kind==='entreprise')?btn('➕ Ajouter une entreprise',newCo):'')+table(['Entreprise','Nature',''],own.map(c=>[h(c.name),c.kind,btn('Gérer',()=>{mine=c;open(c)})+(admin?btn('Supprimer',async()=>{await removeCompany(c);mySpace()}):'')]))}
window.mySpace=mySpace;
const dash5=dashboard;dashboard=async()=>{try{await dash5()}catch(e){await diagnose();$('#err').textContent=e.message}};
const seen=()=>localStorage.getItem('efx_seen_'+user.id)||'1970-01-01';
async function badge(){if(!user)return;const r=await db.from('mp_notifications').select().gt('created_at',seen());$('#bell').textContent='🔔 '+(r.data?.length||'')}
const notifs5=notifs;notifs=async()=>{await notifs5();localStorage.setItem('efx_seen_'+user.id,new Date().toISOString());badge()};
const home5=home;home=async()=>{const p=home5();[...$('#nav').querySelectorAll('button')].forEach(b=>{if(b.textContent==='Mon espace')acts[b.dataset.a]=mySpace});badge();await p};
$('#space').onclick=mySpace;$('#bell').onclick=()=>user&&notifs();$('#diag').onclick=diagnose;
db.channel('mpn').on('postgres_changes',{event:'INSERT',schema:'public',table:'mp_notifications'},badge).subscribe();
CDC.splice(12,0,['Mon espace multi-entreprises, alerte des nouveaux comptes, diagnostic',1]);
start();
