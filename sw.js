const home4=home;
home=async()=>{home4();const cards=[...app.querySelectorAll('.card')],list=all.slice();
if(mine&&!admin)return;
const F=await q(db.from('mp_follows').select().eq('user_id',user.id));
cards.forEach((el,i)=>{const c=list[i];if(!el.isConnected||c.owner===user.id||el.querySelector('button'))return;const on=F.some(f=>f.company_id===c.id);
el.insertAdjacentHTML('beforeend','<br>'+btn(on?'✓ Abonné (se désabonner)':'S’abonner',async()=>{await q(on?db.from('mp_follows').delete().eq('company_id',c.id).eq('user_id',user.id):db.from('mp_follows').insert({company_id:c.id}));home()}))})};
CDC.splice(11,0,['Bouton S’abonner sur chaque carte d’entreprise',1]);
start();
