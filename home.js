// The body on the home page: bones, back muscles and shoulder joints share one scene; each topic can be shown alone
{
const $=i=>document.getElementById(i),stage=$('stage'),cv=$('gl'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rad=Math.PI/180;
const TOP={all:'pAll',bones:'pBones',muscles:'pMus',joints:'pJo'};
// one colour for each joint structure, the same on its button and on the model. Orange is kept for the attachment sites
const HX={},JOF={};for(const k in J)J[k].st.forEach((s,i)=>{JOF[s]=k;HX[s]=['#2fd3c0','#ff6fb5','#a5dc4a','#5aa9ff','#b592ff','#ff7d74','#f5dc4b','#5fe08e','#6fd6ff','#e58cf0','#d8c08a','#9fb4ff'][i%12]});
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),press=(id,f)=>{for(const b of $(id).querySelectorAll('button'))b.setAttribute('aria-pressed',!!f(b.dataset))};
const bh=s=>s.split(/(<[^>]+>)/).map(q=>q[0]==='<'?q:bd(q)).join(''),bd=s=>s.replace(/[A-Za-z]+ \([a-z]+\) [a-z]+|[A-Za-z][A-Za-z ,.\-']*[A-Za-z]/g,m=>`<bdi>${m}</bdi>`),up=()=>{if(innerWidth<960&&stage.getBoundingClientRect().top<-80)stage.scrollIntoView({behavior:calm?'auto':'smooth'})};
// structures inside a joint or behind something: the rest steps aside so that they can be seen
const DEEP=['sc_cap','ac_cap','gh_cap','sc_costo','sc_disc','ac_disc','gh_lab','bic','sheath','subac','subsc_b','subscap','serratus'],INNER=['sc_disc','ac_disc','gh_lab','subac','subsc_b'],OWN={};
for(const[k,m]of Object.entries(MU))for(const q of m.p)OWN[q[0]]=k;OWN.ilc_c='ilc';// not taught for now, so it is not shown
const HID=['ilc_c'],GOF={},ONE=m=>m.p.length<2||m.l===5||m.l===6;/* taught as one muscle, without its regions */for(const g in GR)for(const k of GR[g].m)GOF[k]=g;
// ---- state
let topic='all',tap=null,solo=null,iso='all';
let nh=new Set(),layer=0,grp='',under=false,color=true,cur='',part='',mode='muscle',mside=0,mbones='all';
let jn='',sel='',surf=0,jside=0,axis=0,mt=0,mgoal=0,pend=null,around=true,ghostOn=true,axisOn=false,spd=0,op=0,opg=0,opk='open_sc';
let w=1,h=1,yaw=200*rad,pit=6*rad,t=[-1.6,80,0],D=2400,zoom=1,cam=null,queued=false,last=0,level=0,slow=0,MID=-3.25;const F=4.2,inst=[],by={},ONE_={ghl_s:'ghl',ghl_m:'ghl',ghl_i:'ghl'};/* the three glenohumeral ligaments are taught as one group */
let ask=()=>{},go=()=>{},sync=()=>{},fbox=()=>{},focus=()=>Promise.resolve(),marks=()=>{};
// ---- detailed models, opened over the page. keys: scapula, scapula-left, spine, spine-C5, rib-6, rib-6-left
const BONES={spine:['Vertebral column','עמוד השדרה','כל החוליות, דיסקים, רצועות וחוט השדרה'],sternum:['Sternum','עצם החזה','3 חלקים'],clavicle:['Clavicle','עצם הבריח','9 חלקים'],scapula:['Scapula','עצם השכמה','17 חלקים'],humerus:['Humerus','עצם הזרוע','17 חלקים']};
$('bones').innerHTML=Object.entries(BONES).map(([k,b])=>`<button data-k="${k}"><b>${b[0]}</b><span>${b[1]}</span><span>${b[2]}</span></button>`).join('');$('ribs').innerHTML=Array.from({length:12},(_,i)=>`<button data-k="rib-${i+1}-left">Rib ${i+1}</button>`).join('');
let shown='',lastEl=null;
const show=async key=>{const q=key.split('-'),k=q[0],rib=k==='rib'&&+q[1]>0&&+q[1]<13,left=q.at(-1)==='left';if(!BONES[k]&&!rib)key='';if(key===shown)return;shown=key;
 if(!key){$('open').classList.remove('on');$('main').inert=false;solo=null;sync();go();setTimeout(()=>{if(!shown)$('frame').replaceChildren()},calm?0:380);lastEl?.focus?.({preventScroll:true});return}
 const f=document.createElement('iframe');f.name=left?'left':'right';f.title=rib?'Rib '+q[1]:BONES[k][0];f.src=rib?`spine.html#rib-${+q[1]}-${left?'left':'right'}`:k==='spine'?'spine.html'+(/^([CTL]\d+|S)$/.test(q[1])?'#'+q[1]:''):k+'.html';
 const ready=new Promise(r=>f.addEventListener('load',r,{once:true}));$('frame').replaceChildren(f);await focus(k,rib?+q[1]:q[1],left?1:-1);if(shown!==key)return;
 await Promise.race([ready,new Promise(r=>setTimeout(r,2500))]);if(shown!==key)return;$('open').classList.add('on');$('main').inert=true;$('back').focus({preventScroll:true})};
const open=key=>{lastEl=document.activeElement;up();if(location.hash.slice(1)===key)show(key);else location.hash=key};
const setTopic=(k,fly=true)=>{topic=k;tap=null;solo=null;stopNow();if(k!=='joints'){sel='';surf=0}if(k!=='muscles'){cur='';grp='';part='';mode='muscle'}marks();ui();if(fly)go()};
const stopNow=()=>{pend=null;mgoal=0;mt=0;op=opg=0;axisOn=false};
const read=()=>{const k=location.hash.slice(1);if(TOP[k]||!k){show('');if((k||'all')!==topic)setTopic(k||'all')}else show(k)};
addEventListener('hashchange',read);$('back').onclick=()=>{location.hash=topic;show('')};addEventListener('keydown',e=>{if(e.key==='Escape'&&shown)$('back').click()});
for(const x of['bones','ribs'])$(x).addEventListener('click',e=>{const b=e.target.closest('button');if(b)open(b.dataset.k)});
$('topics').onclick=e=>{const k=e.target.dataset.t;if(!k)return;if(k===topic){if(k==='joints')openJ('');else if(k==='muscles')openL(0);else{tap=null;ui();go()}}else location.hash=k;up()};
// ---- which bones
const isB=o=>o.fam==='bone',SETS={all:['כל העצמות',o=>o.g!=='skull'&&o.g!=='hip','לחצו על עצם בדגם כדי לפתוח אותה.'],trunk:['עמוד שדרה + צלעות + סטרנום',o=>!['limb','skull','hip'].includes(o.g),'לחצו על צלע, על הסטרנום או על עמוד השדרה כדי לפתוח.'],spine:['עמוד שדרה',o=>o.g==='spine','לחצו על חוליה כדי לפתוח אותה.','spine'],ribs:['צלעות',o=>o.g==='ribs'||o.g==='cart','לחצו על צלע כדי לפתוח אותה לבד.'],sternum:['סטרנום',o=>o.g==='sternum','','sternum'],clavicle:['קלביקולה',o=>o.k==='cla','','clavicle'],scapula:['סקפולה',o=>o.k==='sca','','scapula'],humerus:['הומרוס',o=>o.k==='hum','','humerus']};
$('sets').innerHTML=Object.entries(SETS).map(([k,q])=>`<button data-s="${k}">${q[0]}</button>`).join('');$('sets').onclick=e=>{const k=e.target.dataset.s;if(k){iso=k;ui();go();up()}};$('go').onclick=()=>open(SETS[iso][3]);
const LIMB={cla:['Clavicle','clavicle'],sca:['Scapula','scapula'],hum:['Humerus','humerus']};
const boneInfo=o=>{const L=o.side===1?'-left':'',m=/^R(\d+)([RL])$/.exec(o.k),c=/^C([RL])(\d)$/.exec(o.k);if(LIMB[o.k])return[LIMB[o.k][0],LIMB[o.k][1]+L];if(o.k==='rib1'||m){const n=m?m[1]:1,s=m?m[2]==='L':o.side===1;return['Rib '+n,'rib-'+n+(s?'-left':'')]}if(o.k==='car1'||c){const n=c?c[2]:1,s=c?c[1]==='L':o.side===1;return['Costal cartilage '+n,'rib-'+n+(s?'-left':'')]}
 if(o.g==='spine')return o.k==='disc'?['Intervertebral discs','spine']:[o.k==='S'?'Sacrum':o.k,'spine-'+o.k];return[{man:'Manubrium',ST2:'Body of sternum',ST3:'Xiphoid process',occ:'Occipital bone',tempR:'Temporal bone',tempL:'Temporal bone',parR:'Parietal bone',parL:'Parietal bone',hipR:'Hip bone',hipL:'Hip bone'}[o.k]||o.k,o.g==='sternum'?'sternum':'']};
// ---- muscles: which are shown, and their panel
const NL={nuchal:['Nuchal ligament','#ff7bd0'],snl:['Nuchal line','#2fe0c4']},NU={sps:['nuchal'],spl:['snl']},NUc=()=>part==='splcer'?[]:NU[cur]||[],withN=k=>topic==='muscles'&&NUc().some(q=>!nh.has(q)&&(!k||q===k));// muscles that are opened together with what they are attached to
const showM=o=>{if(mside&&o.side!==mside||HID.includes(o.k))return false;const m=MU[o.m];if(cur)return o.m===cur&&(!part||o.k===part);if(grp)return GR[grp].m.includes(o.m);if(!layer)return m.l<7;return m.l===layer||under&&m.l>layer&&m.l<7},ENT=[1,2,3,4,5,6,7].flatMap(l=>[...new Set(Object.keys(MU).filter(k=>MU[k].l===l).map(k=>GOF[k]||k))]),E=k=>GR[k]||MU[k];// a layer holds groups and single muscles, a group holds muscles
const card=(d,c,b,t)=>`<button data-${d}><i style="background:${c}"></i><span><b>${b}</b>${t}</span></button>`,num=s=>s.replace(/[CTL]\d+(–[CTL]?\d+)|\d+–\d+/g,x=>`<bdi dir="ltr" class="n">${x}</bdi>`),box_=(t,x)=>x?`<div class="cls"><b>${t}</b>${x}</div>`:'';
const muUI=()=>{const m=MU[cur]||GR[grp],G=!cur&&grp;$('mHome').hidden=!!m;$('mOne').hidden=!m;$('bn').children[1].hidden=!m;press('mside',d=>+d.s===mside);press('bn',d=>d.b===mbones);
 if(!m){$('lBack').hidden=!layer;[$('lt').textContent,$('ld').innerHTML]=layer?LAY[layer]:['שרירי הגב','בחרו שכבה, ומתוכה קבוצה או שריר. אפשר גם ללחוץ על הדגם.'];$('ln').innerHTML=layer?LAY[layer][2]:'';$('under').hidden=!layer||layer>5;$('under').setAttribute('aria-pressed',under);$('color').textContent=layer?'צבע לכל שריר':'צבע לכל שכבה';$('color').setAttribute('aria-pressed',color);
  $('list').innerHTML=layer?ENT.filter(k=>E(k).l===layer).map(k=>card(`k="${k}"`,GR[k]?`linear-gradient(${GR[k].m.map(q=>MU[q].c).join()})`:E(k).c,E(k).n,E(k).h+(GR[k]?`. קבוצה של ${GR[k].m.length} שרירים`:''))).join(''):Object.entries(LAY).map(([l,q])=>card(`l="${l}"`,q[3],`<span dir="rtl">${q[0]}</span>`,ENT.filter(k=>E(k).l===+l).map(k=>`<bdi>${E(k).n}</bdi>`).join(', ')+(l<3?'. לא בבוחן 2':''))).join('');return}
 $('mBack').textContent='→ '+(cur&&grp?GR[grp].n:LAY[layer][0]);$('glist').hidden=!G;$('glist').innerHTML=G?'<h3>השרירים בקבוצה</h3><div class="mus">'+m.m.map(k=>card(`k="${k}"`,MU[k].c,MU[k].n,MU[k].h)).join('')+'</div>':'';
 $('mn').innerHTML=`<bdi>${m.n}</bdi>`;$('mh').textContent=(m.h?m.h+', ':'')+(m.l<7?'שכבה '+m.l:'שרירים קטנים');press('mode',d=>d.m===mode);$('nlr').hidden=!NUc().length;$('nlr').innerHTML=NUc().map(k=>`<button data-n="${k}" aria-pressed="${!nh.has(k)}" style="border-inline-start:6px solid ${NL[k][1]}"><bdi>${NL[k][0]}</bdi></button>`).join('');$('atth').hidden=mode!=='att';$('atth').textContent='אדום: Origin (תחל). כחול: Insertion (אחז). סובבו את הדגם כדי לראות את כל האזורים.'+(m.mo&&!part?' צבועים החיבורים שלמדנו.':'');$('parts').hidden=G||ONE(m);$('parts').innerHTML=G||ONE(m)?'':[['','כל השריר'],...m.p].map(q=>`<button data-p="${q[0]}" aria-pressed="${q[0]===part}">${q[1]}</button>`).join('');
 const seq=G||!grp?ENT.filter(k=>(E(k).l===7)===(layer===7)):GR[grp].m,i=seq.indexOf(cur||grp);for(const[id,k,x]of[['prev',seq[i-1],'‹ '],['next',seq[i+1],'']]){$(id).style.visibility=k?'':'hidden';$(id).textContent=k?x+E(k).n+(id==='next'?' ›':''):'';$(id).dataset.k=k||''}
 const fold=x=>{$('mfacts').innerHTML=m.l<3?NOEX+`<details><summary>פרטים בכל זאת</summary>${num(x)}</details>`:num(x)},fa=(c,t,x)=>x?`<div class="fact" style="--c:${c}"><b>${t}</b>${x}</div>`:'',ul=l=>l&&`<ul>${l.map(a=>`<li>${a}</li>`).join('')}</ul>`;
 if(G){fold(fa('#f0483e','Origin (תחל)',m.o)+fa('#4f8dff','Insertion (אחז)',m.i)+fa('#38c47c','תפקיד',ul(m.a))+fa('#e0b92a','עצבוב',m.nv)+box_('מהשיעור',m.s)+(m.b||[]).map(q=>box_(...q)).join(''));return}
 const ps=m.p.filter(q=>!part||q[0]===part),li=i=>m.w&&!part?`<div>${m.w[i-2]}</div>`:ps.length<2?`<div>${ps[0][i]}</div>`:'<ul>'+ps.map(q=>`<li><b style="display:inline;font-size:16px"><bdi>${q[1]}</bdi>:</b> ${q[i]}</li>`).join('')+'</ul>',pa=ps.filter(q=>q[4]).map(q=>`<bdi>${q[1]}</bdi>: ${q[4]}`),act=part&&pa.length?pa:[...m.a,...pa];
 const fx=`<div class="fact" style="--c:#f0483e"><b>Origin (תחל)</b>${li(2)}</div><div class="fact" style="--c:#4f8dff"><b>Insertion (אחז)</b>${li(3)}</div><div class="fact" style="--c:#38c47c"><b>${m.at||'תנועות'}</b><ul>${act.map(a=>`<li>${a}</li>`).join('')}</ul></div><div class="fact" style="--c:#e0b92a"><b>עצבוב</b><div>${m.nv}</div></div>${m.s?`<div class="cls"><b>מהשיעור</b>${m.s}</div>`:''}${m.jm?`<div class="cls"><b>הקפיצות</b>${m.jm}</div>`:''}${m.vr?`<div class="cls"><b>משתנה מאדם לאדם</b>${m.vr}</div>`:''}${m.ck?`<div class="cls"><b>לבדוק מול המרצה</b>${m.ck}</div>`:''}${NUc().map(k=>`<div class="cls"><b style="color:${NL[k][1]}"><bdi>${NL[k][0]}</bdi> (${NUT[k][0]})</b>${NUT[cur]?.[k]||NUT[k][1]}</div>`).join('')}${m.x?`<div class="cls"><b>על המודל</b>${m.x}</div>`:''}`;fold(fx)};
const mvTo=()=>{part='';nh.clear();tap=null;if(!cur&&!grp){mode='muscle';if(mbones==='own')mbones='all'}marks();ui();go();up()},openL=l=>{layer=l;grp=cur='';mvTo()},openM=k=>{const g=!!GR[k];layer=E(k).l;grp=g?k:GOF[k]||'';cur=g?'':k;mvTo()};
$('list').onclick=$('glist').onclick=e=>{const d=e.target.closest('button')?.dataset;if(d)d.l?openL(+d.l):openM(d.k)};$('lBack').onclick=()=>openL(0);$('under').onclick=()=>{under=!under;ui();ask()};$('color').onclick=()=>{color=!color;ui();ask()};$('mBack').onclick=()=>cur&&grp?openM(grp):openL(layer);for(const i of['prev','next'])$(i).onclick=()=>openM($(i).dataset.k);
$('nlr').onclick=e=>{const k=e.target.closest('button')?.dataset.n;if(k){nh.has(k)?nh.delete(k):nh.add(k);ui();go();up()}};
$('mode').onclick=e=>{if(e.target.dataset.m){mode=e.target.dataset.m;marks();ui();ask();up()}};$('parts').onclick=e=>{if('p'in e.target.dataset){part=e.target.dataset.p;marks();ui();go();up()}};$('mside').onclick=e=>{if(e.target.dataset.s){mside=+e.target.dataset.s;marks();ui();go();up()}};$('bn').onclick=e=>{if(e.target.dataset.b){mbones=e.target.dataset.b;ui();ask();up()}};
// ---- joints
const jj=()=>J[jn],fs=()=>jside||-1;
const joUI=()=>{const j=jj();$('jOver').hidden=!!j;$('jOne').hidden=!j;press('jtabs',d=>d.j===jn);press('jside',d=>+d.s===jside);$('around').setAttribute('aria-pressed',around);$('ghost').setAttribute('aria-pressed',ghostOn);if(!j)return;const g=pend?pend.g:mgoal,a=pend?pend.a:axis,d=$('desc');
 d.hidden=!sel;if(sel){d.style.setProperty('--c',HX[sel]);const s=ST[sel][2]?.filter(Boolean);d.innerHTML=`<b>${ST[sel][0]}</b>${bh(ST[sel][1])}${s&&s.length?`<br><i>בכתום, מקומות החיבור:</i> ${bd([...new Set(s)].join(', '))}`:''}`}
 $('sl').hidden=!axisOn;$('rng').min=j.m[a][3]?-100:0;press('mvs',q=>axisOn&&+q.a===a&&Math.sign(g)===+q.g);press('sts',q=>q.k===sel);$('gen').children[0].setAttribute('aria-pressed',!sel&&!surf);if(j.open)$('gen').children[1].setAttribute('aria-pressed',!!surf)};
const openJ=(k,fly=true)=>{jn=k;tap=null;stopNow();axis=0;sel='';surf=0;marks();const j=J[k];if(j){$('mvs').innerHTML=j.m.map((m,i)=>`<div class="mv"${m[3]?'':' style="grid-template-columns:1fr"'}>${m[3]?`<button data-a="${i}" data-g="-1"><b>${m[3]}</b><span>${bd(m[4])}</span></button>`:''}<button data-a="${i}" data-g="1"><b>${m[0]}</b><span>${bd(m[1])}</span></button></div>`).join('');$('mvn').innerHTML=bd(j.mn);
  $('gen').innerHTML='<button>המפרק השלם</button>'+(j.open?'<button>שטחי המפרק</button>':'')+'<button>לתנועות ↓</button>';const lig=j.st.filter(s=>/ligament/.test(ST[s][0])),oth=j.st.filter(s=>!lig.includes(s)),C=l=>`<div class="ch">${l.map(s=>`<button data-k="${s}" style="--c:${HX[s]}">${ST[s][0].replace(/ ligaments?( \(arch\))?$/,'')}</button>`).join('')}</div>`;
  $('sts').innerHTML=(lig.length?'<h3>רצועות</h3>'+C(lig):'')+(oth.length?`<h3>${k==='sct'?'שרירים שמרפדים את התנועה':'עוד במפרק'}</h3>`+C(oth):'');$('facts').innerHTML='<h3>לזכור</h3><ul>'+['סוג המפרק: '+j.t,...j.f].map(x=>`<li>${bd(x)}</li>`).join('')+'</ul>'+(j.x||[]).map(q=>`<div class="cls"><b>${bd(q[0])}</b>${bh(q[1])}</div>`).join('')}ui();if(fly){go();up()}};
$('jtabs').innerHTML=[['','כל<br>המפרקים'],...Object.entries(J).map(([k,j])=>[k,j.s])].map(q=>`<button data-j="${q[0]}">${q[1]}</button>`).join('');$('jtabs').onclick=e=>{const b=e.target.closest('button');if(b)openJ(b.dataset.j)};$('spj').onclick=()=>open('spine');
const rest_=()=>{pend=null;mgoal=0;axisOn=false},pick=k=>{if(jn!==JOF[k])openJ(JOF[k],false);const n=sel===k?'':k;tap=null;rest_();sel=n;surf=0;marks();opg=ST[sel]?.[4]?.length?1:0;if(opg)opk=ST[sel][4];ui();go();up()};
$('sts').onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.k)};$('gen').onclick=e=>{const i=[...$('gen').children].indexOf(e.target);if(i<0)return;if(i===$('gen').children.length-1)return $('mvh').scrollIntoView({behavior:calm?'auto':'smooth'});rest_();sel='';surf=i;opg=i;if(i)opk=jj().open;marks();ui();go();up()};
$('mvs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=+b.dataset.a,g=+b.dataset.g;tap=null;if(b.getAttribute('aria-pressed')==='true'){rest_();ui();ask();up();return}surf=0;opg=0;if(['sc_disc','ac_disc'].includes(sel)){sel='';marks()}axisOn=true;if(a!==axis&&mt!==0)pend={a,g};else{pend=null;axis=a;mgoal=g}ui();go(900);up()};
$('rng').oninput=e=>{const v=e.target.value/100;pend=null;mt=mgoal=Math.abs(v)<.03?0:v;axisOn=true;opg=op=0;ui();ask()};$('rst').onclick=()=>{rest_();ui();go()};
$('jside').onclick=e=>{if(e.target.dataset.s){jside=+e.target.dataset.s;ui();go();up()}};$('around').onclick=()=>{around=!around;ui();ask()};$('ghost').onclick=()=>{ghostOn=!ghostOn;ui();ask()};
// ---- the name on the model, and the panel of the topic
const say=()=>{const n=$('now');n.textContent='';const add=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.style.setProperty('--c',c);n.append(e);return e},ends=s=>{const q=ST[s][2]?.filter(Boolean);if(q&&q.length){const i=document.createElement('i');i.textContent=[...new Set(q)].join('  –  ');add('div','').append(i)}};
 $('title').textContent=topic==='joints'&&jn?jj().n:topic==='muscles'&&layer&&!cur?grp?GR[grp].n:LAY[layer][0]:'אנטומיה א - גו וגף עליון';$('title').dir=topic==='joints'&&jn||topic==='muscles'&&grp&&!cur?'ltr':'rtl';
 if(tap){const[a,c]=tapName(tap);add('b',a,c);if(ST[tap.k])ends(tap.k);return}
 if(topic==='muscles'&&grp&&!cur)for(const k of GR[grp].m)add('b',MU[k].n,MU[k].c);if(topic==='muscles'&&cur){add('b',MU[cur].n+(part?', '+MU[cur].p.find(q=>q[0]===part)[1]:''),MU[cur].c);if(by.nuchal)for(const k of NUc())if(withN(k))add('b',...NL[k])}
 if(topic==='joints'&&jn){const j=jj(),g=pend?pend.g:mgoal,a=pend?pend.a:axis;if(sel){add('b',ST[sel][0],HX[sel]);ends(sel)}if(axisOn&&g)add(sel?'div':'b',j.m[a][g>0?0:3],'#dfe7ff');else if(surf){add('b','Articular surfaces','#7db8f0');add('div',{sc:'Sternal articular facet of clavicle  –  Manubrium and first costal cartilage',ac:'Acromial articular facet of clavicle  –  Acromion',gh:'Glenoid fossa  –  Head of humerus'}[jn])}}};
const tapName=o=>o.fam==='nuchal'?NL[o.k]:o.fam==='mus'?[MU[o.m].n,'#ffd23f']:o.fam==='joint'?[ST[o.k][0],HX[o.k]]:[boneInfo(o)[0],'#efe3c6'];
const infoUI=()=>{const b=$('info');b.innerHTML='';if(!tap)return;const o=tap,[n,c]=tapName(o),d=document.createElement('div');d.className='card';d.style.setProperty('--c',c);let tx='',bt='',fn;
 if(o.fam==='mus'){const m=MU[o.m];tx=(m.h?m.h+', ':'')+(m.l<7?'שכבה '+m.l:'שרירים קטנים')+'<br>'+m.a.join(', ');bt='לפתוח את השריר';fn=()=>{location.hash='muscles';read();openM(o.m)}}
 else if(o.fam==='joint'){tx=bh(ST[o.k][1]);bt='לפתוח ב־'+J[JOF[o.k]].n;fn=()=>{location.hash='joints';read();pick(o.k)}}
 else{const k=boneInfo(o)[1];tx=k?'':'העצם הזו מוצגת כאן רק כי שרירי הגב מתחברים אליה.';if(k){bt='לפתוח את הדגם המפורט';fn=()=>open(k)}}
 d.innerHTML=`<b>${n}</b>${tx}`;if(bt){const r=document.createElement('div');r.className='row';const x=document.createElement('button');x.className='go';x.textContent=bt;x.onclick=fn;r.append(x);d.append(r)}b.append(d)};
const ui=()=>{for(const k in TOP)$(TOP[k]).hidden=k!==topic;press('topics',d=>d.t===topic);$('quiz').hidden=topic==='muscles'||topic==='joints';$('rst').hidden=!(topic==='joints'&&axisOn);press('sets',d=>d.s===iso);$('isohint').textContent=SETS[iso][2];$('go').hidden=!SETS[iso][3];infoUI();muUI();joUI();say();sync()};
$('views').innerHTML=[['Anterior',0,4],['Lateral',88,4],['Posterior',180,4],['Superior',0,82]].map(v=>`<button data-y="${v[1]}" data-p="${v[2]}">${v[0]}</button>`).join('');
const note=x=>{const m=$('msg');if(m)m.textContent=x};
// a packed mesh: differences between neighbours, squeezed with gzip. Old browsers get the plain file
const grab=async(name,what)=>{const r=await fetch(name+'.bin');if(!r.ok)throw 0;const n=+r.headers.get('content-length')||0;let got=0;const b=new Uint8Array(await new Response(r.body.pipeThrough(new TransformStream({transform(c,q){got+=c.length;if(n)note(`טוען את ${what}… ${Math.min(99,Math.round(got/n*100))}%`);q.enqueue(c)}})).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const H=new DataView(b.buffer).getUint32(0,true),S=JSON.parse(new TextDecoder().decode(b.subarray(4,4+H))),V=S.v,T=S.t,raw=new Uint8Array(V*16+T*6),I=new Int16Array(raw.buffer,0,V*8),X=new Uint16Array(raw.buffer,V*16,T*3);let o=4+H;
 const u=(k,i)=>b[k+i];for(let c=0;c<4;c++,o+=V*2)for(let i=0,a=0,m=c<3?S.step:1;i<V;i++){const q=u(o,i)|u(o+V,i)<<8;a=(a+(q>>1^-(q&1)))<<16>>16;I[i*8+c]=a*m}
 for(let c=8;c<16;c++,o+=V)for(let i=0,a=0;i<V;i++)raw[i*16+c]=a=a+b[o+i]&255;
 for(let i=0,a=0;i<T;i++){const q=u(o,i)|u(o+T,i)<<8;a=a+(q>>1^-(q&1))&65535;X[i*3]=a;for(let c=1;c<3;c++){const k=o+T*2*c;X[i*3+c]=a+(b[k+i]|b[k+T+i]<<8)}}
 S.raw=raw;return S};
const need=(name,key,what,then)=>{note(`טוען את ${what}…`);(self.DecompressionStream&&location.protocol!=='file:'?grab(name,what):Promise.reject()).then(S=>{self[key]=S},()=>new Promise(r=>load(name+'-mesh.js',r,what))).then(then)};
const load=(src,then,what)=>{const s=document.createElement('script');s.src=src;s.onload=then;s.onerror=()=>{if($('msg'))$('msg').textContent=what+' לא נטענו. רעננו את הדף.'};document.head.append(s)};
// ---- the scene
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});ui();
if(!gl)$('msg').textContent='התצוגה התלת־ממדית לא נתמכת בדפדפן הזה. אפשר לפתוח דגמים מהרשימה למטה.';else{
const VC=`#version 300 es
precision highp float;in vec3 p;in float x;in vec2 on;in vec4 q;in vec2 mk;in float te;uniform mat3 R,A;uniform vec3 T,At,K,C,Dd;uniform float an,mir,mid;uniform vec4 V;
vec3 turn(vec3 v,float a){float c=cos(a),s=sin(a);return v*c+cross(K,v)*s+K*dot(K,v)*(1.-c);}
vec3 place(vec3 P){P*=.02;float w=q.y;vec3 y=C+turn(P-C,an*w)+Dd*w;y=A*y+At;if(mir<0.)y.x=mid-y.x;return R*(y-T)-vec3(0,0,V.x);}
vec3 nrm(){vec3 n=vec3(on,1.-abs(on.x)-abs(on.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);n=A*turn(normalize(n),an*q.y);if(mir<0.)n.x=-n.x;return R*n;}
vec4 clip(vec3 e){return vec4(e.x*V.y,e.y*V.z-e.z*V.w,(-e.z-V.x)*1.02,-e.z);}
`;
const NS=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const LV=`const vec3 KL=vec3(-.4728,.6305,.6157);const vec3 LU=vec3(.7932,0.,.6090);const vec3 LW=vec3(-.3840,-.7763,.5001);`;// light and two directions across it
const mkp=(v,f)=>{const o=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(o,x)}['p','x','on','q','mk','te'].forEach((a,i)=>gl.bindAttribLocation(o,i,a));gl.linkProgram(o);if(!gl.getProgramParameter(o,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(o));const U={};for(let i=0,n=gl.getProgramParameter(o,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(o,i).name;U[a]=gl.getUniformLocation(o,a)}return{o,U}};
const FULL=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,1.,1.);}`;
const DP=`#version 300 es
precision highp float;uniform float fade,id;out vec4 o;void main(){if(fade>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<fade)discard;o=vec4(id/255.,0,0,1);}`;
const pD=mkp(VC+'void main(){gl_Position=clip(place(p));}',DP);
const pL=mkp(VC+LV+'uniform float Rf;void main(){vec3 e=place(p);e.z+=V.x;gl_Position=vec4(dot(e,LU)/Rf,dot(e,LW)/Rf,-dot(e,KL)/(Rf*3.),1.);}',DP);
const pA=mkp(FULL,`#version 300 es
precision highp float;uniform highp sampler2D z;uniform vec4 V;uniform vec2 sz;uniform float rw;out vec4 o;
float L(vec2 u){float d=texture(z,u).r*2.-1.;return d>.9999?1e6:V.x/(1.-d/1.02);}
vec3 E(vec2 u,float d){vec2 n=u*2.-1.;return vec3(n.x*d/V.y,(n.y-V.w)*d/V.z,-d);}
void main(){vec2 u=gl_FragCoord.xy/sz;float d=L(u);if(d>1e5){o=vec4(1);return;}vec2 t=1./sz;vec3 P=E(u,d);
vec3 a=E(u+vec2(t.x,0),L(u+vec2(t.x,0)))-P,b=P-E(u-vec2(t.x,0),L(u-vec2(t.x,0))),c=E(u+vec2(0,t.y),L(u+vec2(0,t.y)))-P,e=P-E(u-vec2(0,t.y),L(u-vec2(0,t.y)));
vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),s=0.;
for(int i=0;i<16;i++){float r=(float(i)+j)/16.,f=float(i)*2.399963+j*6.2832;vec2 q=u+vec2(cos(f)*V.y,sin(f)*V.z)*r*r*rw/d*.5;vec3 v=E(q,L(q))-P;float l=dot(v,v);s+=max(0.,dot(v,n)/sqrt(l+.01)-.12)*max(0.,1.-l/(rw*rw*1.4));}
o=vec4(clamp(1.-s/16.*2.5,0.,1.),0,0,1);}`);
const pB=mkp(FULL,`#version 300 es
precision highp float;uniform sampler2D a;uniform highp sampler2D z;uniform vec4 V;uniform vec2 sz;out vec4 o;float L(vec2 u){float d=texture(z,u).r*2.-1.;return V.x/(1.-d/1.02);}
void main(){vec2 u=gl_FragCoord.xy/sz;float d=L(u),s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 q=u+vec2(i,j)/sz;float k=1./(1.+abs(L(q)-d)*1.2);s+=texture(a,q).r*k;w+=k;}o=vec4(s/w,0,0,1);}`);
const pBg=mkp(FULL,`#version 300 es
precision highp float;uniform vec2 sz;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/sz;float d=length((u-vec2(.5,.56))*vec2(1.,1.1));vec3 c=mix(vec3(.215,.270,.415),vec3(.062,.092,.185),smoothstep(0.,.88,d));c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/200.;o=vec4(c,1);}`);
const pM=mkp(VC+LV+`uniform float Rf;out vec3 P,N,W,S;out vec4 Q;out float X,Y;out vec2 M;void main(){P=p*.02;N=nrm();vec3 e=place(p);W=e;gl_Position=clip(e);e.z+=V.x;S=vec3(dot(e,LU)/Rf,dot(e,LW)/Rf,-dot(e,KL)/(Rf*3.))*.5+.5;Q=q;X=x/64.;Y=te;M=mk;}`,`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P,N,W,S;in vec4 Q;in float X,Y;in vec2 M;uniform sampler2D ao;uniform sampler2DShadow sh;uniform vec2 sz;uniform vec4 jc,tint;uniform vec3 mA,mc;uniform float mo;uniform float fade,alpha,surf,seed,plain,Rf;uniform int kind;out vec4 o;
`+NS+LV+`
void main(){float ign=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(fade>0.&&ign<fade)discard;
vec3 n=normalize(N),v=normalize(-W);if(plain>0.){float r=pow(1.-abs(dot(n,v)),1.6);o=vec4(vec3(.62,.80,.98)*(.25+r),1.)*alpha*(.35+r);return;}
if(!gl_FrontFacing&&dot(n,v)<0.)n=-n;
vec3 q=P+400.,c,ss=vec3(0.);float bh=0.,rough=.5,sp=.04,px=length(fwidth(P)),aniso=0.;float cav=Q.z;
float sf=surf*step(distance(P,jc.xyz),jc.w);if(kind==0){float a=ns(q*.055),b=ns(q*.21),d=ns(q*.9),e=ns(q*vec3(2.6,1.3,2.6));float k=1.-smoothstep(.25,.9,px),k2=1.-smoothstep(.12,.45,px);
 c=mix(vec3(.72,.61,.455),vec3(.875,.80,.665),smoothstep(.2,.8,a*.55+b*.45));c=mix(c,c*vec3(.90,.80,.66),smoothstep(.52,.80,d)*.45*k);float po=smoothstep(.60,.95,ns(q*4.6))*smoothstep(.45,.75,b*.6+d*.4)*(1.-smoothstep(.06,.24,px))*(1.-Q.w);c*=1.-po*.22;c=mix(c*vec3(.62,.47,.33),c,smoothstep(.10,.80,cav));bh=b*.55+d*.20*k+(e-.5)*.05*k2-po*.05;rough=.52;sp=.035;ss=vec3(.10,.05,.02);
 float g=smoothstep(.25,.75,Q.w);vec3 w=mix(vec3(.80,.86,.88),vec3(.90,.94,.94),b);w=mix(w,vec3(.30,.60,.92),sf*.72);c=mix(c,w,g*.92);bh=mix(bh,b*.05,g);rough=mix(rough,.20,g);sp=mix(sp,.055,g);
 float m=smoothstep(.15,.6,M.x+(d-.5)*.25*step(.02,M.x))*mo,m2=smoothstep(.15,.6,M.y+(d-.5)*.25*step(.02,M.y))*mo;c=mix(c,mA*(.8+.3*b),m*.9);c=mix(c,vec3(.16,.42,1.)*(.8+.3*b),m2*.9);}
else if(kind==1){float a=ns(q*.12),b=ns(q*.6);c=mix(vec3(.74,.78,.76),vec3(.87,.89,.85),a*.6+b*.4);c=mix(c*.72,c,smoothstep(.1,.8,cav));bh=b*.16;rough=.34;sp=.045;ss=vec3(.05,.07,.07);float g=smoothstep(.25,.75,Q.w);c=mix(c,mix(vec3(.88,.93,.93),vec3(.30,.60,.92),sf*.72),g);c=mix(c,mA,smoothstep(.15,.6,M.x)*mo*.9);c=mix(c,vec3(.16,.42,1.),smoothstep(.15,.6,M.y)*mo*.9);}
else if(kind==6){float x=X+300.,f1=ns(vec3(x*.42,Q.x*5.,seed)),f2=ns(vec3(x*1.25,Q.x*9.,seed+7.)),f3=ns(vec3(x*3.4,Q.x*16.,seed+3.));float w=fwidth(X);f2=mix(.5,f2,1.-smoothstep(.45,1.1,w*1.25));f3=mix(.5,f3,1.-smoothstep(.4,1.,w*3.4));float b=f1*.35+f2*.45+f3*.2;float rg=(ns(vec3(x*.5,2.,seed))-.5)*.7+(f2-.5)*.4,t=smoothstep(.16,.52,Y+rg*.55*smoothstep(0.,.25,Y));c=mix(mc*vec3(.46,.36,.36),mix(mc,vec3(1.,.80,.72),.10),smoothstep(.20,.78,b));c=mix(c*.62,c,smoothstep(.1,.8,cav));c=mix(c,mix(vec3(.66,.60,.53),vec3(.92,.89,.83),smoothstep(.2,.7,b)),t*.88);bh=f2*.55+f3*.2+f1*.3;rough=.40;sp=.045;aniso=.5;ss=vec3(.14,.02,.01);}
else{// collagen: wavy pearl-white bundles along the fibres
 float x=X+200.,wv=ns(vec3(Q.x*7.,X*.12,seed))*1.3,f1=ns(vec3((x+wv)*.75,Q.x*3.,seed)),f2=ns(vec3((x+wv)*2.3,Q.x*7.,seed+5.)),f3=ns(vec3((x+wv)*6.5,Q.x*13.,seed+9.));float w=fwidth(X);f2=mix(.5,f2,1.-smoothstep(.35,1.,w*2.3));f3=mix(.5,f3,1.-smoothstep(.3,.9,w*6.5));float b=f1*.30+f2*.42+f3*.28,l=ns(q*.10);
 if(kind==2){c=mix(vec3(.56,.47,.38),vec3(.93,.905,.85),smoothstep(.24,.62,b));c=mix(c,c*vec3(.98,.88,.80),l*.55);bh=f1*.25+f2*.42+f3*.20;rough=.36;sp=.05;aniso=.8;ss=vec3(.10,.06,.04);float e=min(Q.x,1.-Q.x);if(Q.w<.5){float m=smoothstep(.0,.075,e+(b-.5)*.075);c=mix(vec3(.86,.78,.65),c,m);}}
 else if(kind==3){c=mix(vec3(.70,.57,.50),vec3(.90,.83,.77),smoothstep(.22,.72,b*.7+l*.3));float ve=smoothstep(.035,.0,abs(ns(q*.17)-.5))*.35;c=mix(c,vec3(.62,.24,.20),ve*.55);bh=f1*.30+f2*.28+f3*.10;rough=.34;sp=.05;aniso=.45;ss=vec3(.14,.06,.04);}
 else if(kind==4){float a=ns(q*.5),d=ns(q*1.7);c=mix(vec3(.72,.78,.78),vec3(.90,.92,.88),a*.6+d*.4);bh=a*.14+f2*.08;rough=.27;sp=.055;ss=vec3(.05,.07,.07);}
 else{float a=ns(q*.16),ve=smoothstep(.03,.0,abs(ns(q*.24)-.5));c=mix(vec3(.72,.66,.60),vec3(.86,.83,.79),a);c=mix(c,vec3(.66,.28,.24),ve*.4);bh=a*.5;rough=.16;sp=.065;ss=vec3(.14,.07,.05);}
 c=mix(c*vec3(.62,.50,.42),c,smoothstep(.05,.75,cav));}
if(tint.a>0.)c=mix(c,tint.rgb*(.50+.62*dot(c,vec3(.33))),tint.a);if(kind==2||kind==0&&tint.a>0.&&M.x+M.y>0.){c=mix(c,mA*(.7+.4*dot(c,vec3(.33))),smoothstep(.15,.6,M.x)*mo*.92);c=mix(c,vec3(.16,.42,1.)*(.8+.4*dot(c,vec3(.33))),smoothstep(.15,.6,M.y)*mo*.92);}
vec3 dx=dFdx(W),dy=dFdy(W),r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(bh)*r1+dFdy(bh)*r2);vec3 n0=n;n=normalize(abs(det)*n-g*.55);
// shadow and ambient occlusion
float oc=texture(ao,gl_FragCoord.xy/sz).r,lit=0.;float bias=.0012+.004*(1.-max(0.,dot(n0,KL)));for(int i=0;i<9;i++){float a=float(i)*2.4+ign*6.2832,r=sqrt((float(i)+.5)/9.)*1.1/Rf;lit+=texture(sh,vec3(S.xy+vec2(cos(a),sin(a))*r,S.z-bias));}lit/=9.;
float soft=kind==0?.10:.22,kd=clamp((dot(n,KL)+soft)/(1.+soft),0.,1.)*mix(.04,1.,lit);vec3 fl=normalize(vec3(.85,.05,.45)),bk=normalize(vec3(.35,.45,-.8));
float A=oc*mix(.55,1.,cav);vec3 multi=pow(vec3(A),1.-c*.45);// light that bounces inside a crevice keeps the colour of the surface
vec3 L=vec3(1.62,1.50,1.32)*kd+vec3(.13,.17,.22)*max(0.,dot(n,fl))*A+vec3(.40,.46,.55)*pow(clamp(dot(n,bk)+.25,0.,1.),2.)*A+mix(vec3(.085,.07,.062),vec3(.21,.235,.275),n.y*.5+.5)*multi;
L+=ss*smoothstep(-.35,.25,dot(n,KL))*smoothstep(.65,.0,dot(n,KL))*mix(.3,1.,lit)*2.;
vec3 H=normalize(KL+v),H2=normalize(fl+v);float al=rough*rough,nh=max(0.,dot(n,H)),nv=max(.05,dot(n,v)),nl=max(0.,dot(n,KL));float D=al*al/pow(nh*nh*(al*al-1.)+1.,2.),fr=pow(1.-nv,5.);float s=D*.25/mix(nv,1.,.5)*(sp+.5*fr*(1.-rough))*nl*lit*1.7;
float nh2=max(0.,dot(n,H2));s+=al*al/pow(nh2*nh2*(al*al-1.)+1.,2.)*.05*sp*A;
if(aniso>0.){vec3 t=dFdx(W)*dFdy(X)-dFdy(W)*dFdx(X);t=normalize(t+1e-6);float th=dot(t,H);s+=pow(max(0.,1.-th*th),mix(24.,60.,1.-rough))*aniso*.10*nl*lit*(.4+bh);}
vec3 env=mix(vec3(.10,.10,.11),vec3(.52,.58,.66),smoothstep(-.2,.9,reflect(-v,n).y));vec3 x=c*c*L*.80+s+env*(sp+(1.-rough)*.35*fr)*A;
x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);o=vec4(pow(clamp(x,0.,1.),vec3(1./2.05)),1.)*alpha;}`);

const KIND={bone:0,cart:1,lig:2,cap:3,disc:4,burs:5,mus:6},RED=[.66,.20,.155],packs={};
const addPack=(S,fam)=>{const raw=S.raw||Uint8Array.from(atob(S.data),c=>c.charCodeAt(0));S.data=S.raw=0;const n0=inst.length,vb=gl.createBuffer(),mb=gl.createBuffer(),ib=gl.createBuffer(),mark=new Uint8Array(S.v*2);gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,raw.subarray(0,S.v*16),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,mb);gl.bufferData(gl.ARRAY_BUFFER,mark,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,raw.subarray(S.v*16),gl.STATIC_DRAW);
 packs[fam]={S,mark,mb,p16:fam==='bone'?new Int16Array(raw.buffer,0,S.v*8):null};
 for(const q of S.items){const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);const a=(i,c,y,z,f)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,y,z,16,q.v*16+f)};a(0,3,gl.SHORT,false,0);a(1,1,gl.SHORT,false,6);a(2,2,gl.BYTE,true,8);a(3,4,gl.UNSIGNED_BYTE,true,10);a(5,1,gl.UNSIGNED_BYTE,true,14);gl.bindBuffer(gl.ARRAY_BUFFER,mb);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.UNSIGNED_BYTE,true,2,q.v*2);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindVertexArray(null);
  for(const s of q.pair?[-1,1]:[q.side||0]){const L=q.pair&&s===1,k_=ONE_[q.k]||q.k,o={...q,k:k_,fam,vao,side:s,mir:L,A:q.A||'st',B:q.B||'st',c:q.C,m:OWN[q.k],fade:1,want:1,n:inst.length,lo:L?[MID-q.hi[0],q.lo[1],q.lo[2]]:q.lo,hi:L?[MID-q.lo[0],q.hi[1],q.hi[2]]:q.hi};inst.push(o);(by[k_]??=[]).push(o)}}
 return inst.slice(n0)};
// ---- targets
const tex=(f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t},fbo=()=>gl.createFramebuffer();
const SM=1536,tS=tex(gl.LINEAR),fS=fbo();gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.bindFramebuffer(gl.FRAMEBUFFER,fS);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tS,0);gl.drawBuffers([gl.NONE]);
let tZ,tI,tO,tO2;const fZ=fbo(),fO=fbo(),fO2=fbo();let hw=1,hh=1;
const targets=()=>{for(const t of[tZ,tI,tO,tO2])t&&gl.deleteTexture(t);const W=cv.width,H=cv.height;tZ=tex(gl.NEAREST);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,W,H);tI=tex(gl.NEAREST);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,fZ);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tZ,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tI,0);hw=Math.max(1,Math.round(W*.6));hh=Math.max(1,Math.round(H*.6));for(const[f,n]of[[fO,0],[fO2,1]]){const t=tex(gl.LINEAR);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,hw,hh);if(n)tO2=t;else tO=t;gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)}};

// ---- poses of the shoulder: rotation (quaternion) and shift for the clavicle, scapula and humerus. Computed for the right side, mirrored for the left
const qm=q=>{const[x,y,z,w]=q;return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]},mv=(m,v)=>[0,1,2].map(i=>m[i*3]*v[0]+m[i*3+1]*v[1]+m[i*3+2]*v[2]),mtv=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[i+3]*v[1]+m[i+6]*v[2]);
const slerp=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,r=a.map((v,i)=>v*(1-t)+b[i]*s*t),l=Math.hypot(...r);return r.map(v=>v/l)};
const still=()=>{const o={rel:{}};for(const n of['st','cla','sca','hum'])o[n]={q:[0,0,0,1],t:[0,0,0],m:[1,0,0,0,1,0,0,0,1]};return o},REST=still();let P_={'-1':REST,1:REST,0:REST};
const pose=(key,t)=>{const k=packs.joint.S.kin[key],f=Math.min(7.9999,Math.max(0,t)*8),i=Math.floor(f),e=f-i,a=k[i],b=k[i+1],o=still();['cla','sca','hum'].forEach((n,j)=>{const s=j*7,q=slerp(a.slice(s,s+4),b.slice(s,s+4),e);o[n]={q,m:qm(q),t:[0,1,2].map(c=>a[s+4+c]*(1-e)+b[s+4+c]*e)}});return o};
const relOf=(o,P)=>{if(o.A===o.B||!o.c||P===REST)return null;return P.rel[o.A+o.B+o.c[0]]??=(()=>{const a=P[o.A],b=P[o.B],c=o.c;// B seen from A, as a turn about the joint centre and a shift
 const q=[-a.q[0],-a.q[1],-a.q[2],a.q[3]],r=b.q,Q=[q[3]*r[0]+q[0]*r[3]+q[1]*r[2]-q[2]*r[1],q[3]*r[1]-q[0]*r[2]+q[1]*r[3]+q[2]*r[0],q[3]*r[2]+q[0]*r[1]-q[1]*r[0]+q[2]*r[3],q[3]*r[3]-q[0]*r[0]-q[1]*r[1]-q[2]*r[2]],s=Q[3]<0?-1:1,l=Math.hypot(Q[0],Q[1],Q[2]),an=2*Math.atan2(l,Q[3]*s),w=mv(b.m,c).map((v,i)=>v+b.t[i]-a.t[i]),d=mtv(a.m,w).map((v,i)=>v-c[i]);return{k:l>1e-7?[Q[0]*s/l,Q[1]*s/l,Q[2]*s/l]:[0,1,0],an,c,d}})()};
// ---- what each topic shows
const box=l=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const o of l)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],o.lo[i]);hi[i]=Math.max(hi[i],o.hi[i])}return[lo,hi]};
const GIRD=['sc_ant','sc_post','sc_inter','sc_costo','ac_lig','conoid','trapezoid','ac_cap','sc_cap','ca_lig','gh_cap','ch_lig','ghl','bic','th_lig'];
const sees=o=>{if(solo)return solo(o);if(o.fam==='nuchal')return withN(o.k);const B=o.fam==='bone';
 if(topic==='all')return B||(o.fam==='mus'?MU[o.m].l<7&&!HID.includes(o.k):!INNER.includes(o.k));
 if(topic==='bones')return B&&SETS[iso][1](o);
 if(topic==='muscles'){if(o.fam==='mus')return showM(o);if(!B||mbones==='none')return false;if(mbones==='own'&&(cur||grp))return inst.some(q=>q.fam==='mus'&&showM(q)&&q.bones.has(o))||withN()&&(o.k==='occ'||/^C[1-6]$/.test(o.k));return o.g!=='limb'||(cur?MU[cur].l:layer)<=2}
 if(o.fam==='mus')return false;const j=jj(),thorax=B&&o.g!=='limb';
 if(B){if(o.g==='skull'||o.g==='hip')return false;if(sel==='subscap'&&thorax||surf&&jn==='ac'&&thorax&&o.k!=='man')return false;return around||!thorax||(jn==='sc'||!jn)&&['man','car1','rib1'].includes(o.k)}
 if(jside&&o.side!==jside)return false;if(!j)return!INNER.includes(o.k)&&o.t!=='mus';if(o.k===sel)return true;if(DEEP.includes(sel))return sel==='sheath'&&o.k==='bic';if(surf||o.t==='mus')return false;
 if(j.st.includes(o.k)&&!(j.hide||[]).includes(o.k))return true;if(jn!=='gh'&&(axisOn||jn==='sct'))return GIRD.includes(o.k);if(jn==='gh')return['ac_lig','conoid','trapezoid','ac_cap'].includes(o.k);return jn==='ac'&&['ca_lig','gh_cap','ch_lig','ghl','bic','th_lig'].includes(o.k)};
sync=()=>{for(const o of inst)o.want=sees(o)?0:1;ask()};
const att=()=>topic==='muscles'&&(cur||grp)&&mode==='att';
const alphaOf=o=>o.fam==='mus'&&att()?.34:o.t==='burs'&&topic!=='all'?.80:1;
// ---- camera
const V4=()=>[D/zoom,F*h/w,F,.02],view=()=>{const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pit),d=Math.sin(pit);return[a,0,b,b*d,c,-a*d,-b*c,d,a*c]};
const dist=r=>Math.max(r*F/.80,r*F*h/w/.84)+r*.4,Rf=()=>Math.min(470,D/zoom/F*1.35*Math.max(1,w/h)+18);
const camTo=(b,ms=750)=>{D/=zoom;zoom=1;const g={yaw,pit,t,D,...b};g.yaw=Math.atan2(Math.sin(g.yaw-yaw),Math.cos(g.yaw-yaw))+yaw;cam={a:{yaw,pit,t,D},b:g,ms:calm?1:ms};ask()};
const fit=(l,pad=1.08)=>{const[lo,hi]=l.length?box(l):[[-200,-300,-80],[200,470,80]],r=lo.map((v,i)=>(hi[i]-v)/2);return{t:lo.map((v,i)=>(v+hi[i])/2+(i===1?r[1]*.03:0)),D:Math.max(Math.max(r[1],22)*pad*F/.84,Math.max(r[0],r[2]*.7,26)*pad*F*h/w/.92)+r[2]}};
const goal=()=>{const m=c=>fs()===1?[MID-c[0],c[1],c[2]]:c,s=fs()===1?-1:1,at=(c,r,y,p)=>({t:m(c),D:dist(r),yaw:y*s*rad,pit:p*rad});
 if(topic==='all')return{...fit(inst.filter(o=>o.fam==='bone'),1.0),yaw:200*rad,pit:6*rad};
 if(topic==='bones')return{...fit(inst.filter(o=>o.fam==='bone'&&SETS[iso][1](o))),yaw:(iso==='spine'?-62:iso==='scapula'?170:-14)*rad,pit:8*rad};
 if(topic==='muscles'){const l=inst.filter(o=>o.fam==='mus'&&showM(o)||o.fam==='nuchal'&&withN(o.k)),wide=!cur&&(!layer||layer>4||under&&!grp)&&layer<7,f=withN('snl')?fit([{lo:[-62,part?168:92,-60],hi:[58,part?428:440,20]}],1):wide?fit([{lo:[layer>4?-140:-175,layer>4?-290:-300,-75],hi:[layer>4?138:172,layer?385:470,60]}],1.02):fit(l,1.18),v=cur?MU[cur].v:[180,layer===7?0:4];return{...f,yaw:(mside===-1?360-v[0]:v[0])*rad,pit:v[1]*rad}}
 const j=jj();if(!j)return{t:[MID/2,168,0],D:dist(158),yaw:-10*rad,pit:8*rad};
 if(axisOn){const q=j.m[pend?pend.a:axis],b=q[8],wide=!jside&&!(q[6]>30&&q[6]<150);return wide?{t:[MID/2,b[1],b[2]],D:dist(Math.abs(b[0]-MID/2)+b[3]*.62),yaw:q[6]*rad,pit:q[7]*rad}:at(b,b[3]*.92,q[6],q[7])}
 if(surf)return at(j.c,j.r*1.3,...j.ov);if(!sel)return jn==='sct'&&!jside?{t:[MID/2,j.c[1],j.c[2]],D:dist(200),yaw:j.v[0]*rad,pit:j.v[1]*rad}:at(j.c,j.r,...j.v);
 const o=by[sel]?.[0],s_=ST[sel];if(!o)return{};if(opg)return at(j.c,j.r*1.25,...s_[3]);if(o.t==='mus')return at([-95,130,0],110,...s_[3]);if(sel==='bic')return at([-162,182,16],42,...s_[3]);const[lo,hi]=box(by[sel].filter(q=>q.side===o.side));let c=lo.map((v,i)=>(v+hi[i])/2),r=Math.max(26,Math.hypot(...lo.map((v,i)=>hi[i]-v))*.62);if(sel==='sc_inter'){c[0]=MID/2;r=30}return at(c,r,...s_[3])};
go=ms=>camTo(goal(),ms);
focus=(k,q,s)=>new Promise(done=>{const n={clavicle:'cla',scapula:'sca',humerus:'hum'}[k];solo=k==='spine'?o=>o.fam==='bone'&&(q&&by[q]?o.k===q:o.g==='spine'):k==='sternum'?o=>o.g==='sternum':k==='rib'?o=>o.k===(q===1?'rib1':`R${q}${s===1?'L':'R'}`)&&(q>1||o.side===s):o=>o.k===n&&o.side===s;const l=inst.filter(solo);if(!l.length)return done();sync();const f={sternum:[-14,4],clavicle:[0,48],scapula:[158,8],humerus:[12,4],rib:[-38,28],spine:q&&by[q]?[205,30]:[-90,0]}[k];camTo({...fit(l,1.15),yaw:f[0]*(s===1?-1:1)*rad,pit:f[1]*rad},900);cam.done=done;if(calm)setTimeout(done,60)});
$('views').onclick=e=>{const d=e.target.dataset;if(!d.y)return;const s=topic==='joints'&&fs()===1?-1:1;camTo({yaw:d.y*s*rad,pit:d.p*rad},650)};
// ---- drawing
const poseOf=o=>P_[o.side],geom=(U,o,P)=>{const p=P||poseOf(o),a=p[o.A],r=relOf(o,p);gl.uniform1f(U.mir,o.mir?-1:1);gl.uniformMatrix3fv(U.A,true,a.m);gl.uniform3fv(U.At,a.t);gl.uniform3fv(U.K,r?r.k:[0,1,0]);gl.uniform3fv(U.C,r?r.c:[0,0,0]);gl.uniform3fv(U.Dd,r?r.d:[0,0,0]);gl.uniform1f(U.an,r?r.an:0);gl.bindVertexArray(o.vao);gl.drawElements(gl.TRIANGLES,o.nf*3,gl.UNSIGNED_SHORT,o.f*6)};
const common=U=>{gl.uniformMatrix3fv(U.R,true,view());gl.uniform3fv(U.T,t);gl.uniform4fv(U.V,V4());gl.uniform1f(U.mid,MID);if(U.Rf)gl.uniform1f(U.Rf,Rf())},vis=()=>inst.filter(o=>o.fade<1);
const depthPass=(pr,ids,l)=>{gl.useProgram(pr.o);common(pr.U);for(const o of l){if(alphaOf(o)<(ids?.5:1))continue;gl.uniform1f(pr.U.fade,ids?0:o.fade);gl.uniform1f(pr.U.id,ids?o.n+1:0);geom(pr.U,o)}},ev=gl.createVertexArray(),tri=()=>{gl.bindVertexArray(ev);gl.drawArrays(gl.TRIANGLES,0,3)};
const tintOf=o=>{if(tap&&(tap===o||tap.fam==='mus'&&o.fam==='mus'&&o.m===tap.m&&o.side===tap.side||tap.fam==='joint'&&o.k===tap.k)){const c=o.fam==='bone'?[1,.80,.36]:o.fam==='mus'?[1,.80,.22]:rgb(tapName(o)[1]);return[...c,o.fam==='bone'?.62:.85]}if(o.fam==='nuchal')return[...rgb(NL[o.k][1]),o.k==='snl'?.6:.62];if(topic==='joints'&&sel===o.k)return[...rgb(HX[sel]).map(v=>v**1.05),.90];return[0,0,0,0]};
const mcOf=o=>{if(o.fam!=='mus')return RED;const m=MU[o.m],c=rgb(topic==='muscles'&&!layer?LAY[m.l][3]:m.c),j=Math.max(0,m.p.findIndex(q=>q[0]===o.k)),k=topic==='all'?.22:color||cur?.66:0,v=cur&&!part&&!ONE(m)?1-j*.15:1;return RED.map((r,i)=>(c[i]*k+r*(1-k))*v)};
const draw=()=>{const V=vis();gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fS);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);depthPass(pL,false,V);gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fZ);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(16640);depthPass(pD,true,V);
 gl.disable(gl.DEPTH_TEST);const T=(u,x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(u,i)};
 gl.viewport(0,0,hw,hh);gl.bindFramebuffer(gl.FRAMEBUFFER,fO);gl.useProgram(pA.o);T(pA.U.z,tZ,0);gl.uniform4fv(pA.U.V,V4());gl.uniform2f(pA.U.sz,hw,hh);gl.uniform1f(pA.U.rw,Math.min(26,D/zoom*.034));tri();
 gl.bindFramebuffer(gl.FRAMEBUFFER,fO2);gl.useProgram(pB.o);T(pB.U.a,tO,0);T(pB.U.z,tZ,1);gl.uniform4fv(pB.U.V,V4());gl.uniform2f(pB.U.sz,hw,hh);tri();
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(pBg.o);gl.uniform2f(pBg.U.sz,cv.width,cv.height);tri();gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
 const U=pM.U;gl.useProgram(pM.o);common(U);T(U.ao,tO2,0);T(U.sh,tS,1);gl.uniform2f(U.sz,cv.width,cv.height);gl.uniform1f(U.surf,topic==='joints'?surf:0);gl.uniform1f(U.plain,0);const C=packs.joint?.S.c;gl.uniform4fv(U.jc,!C||!jn?[0,0,0,1]:jn==='gh'?[-156,180,8,34]:jn==='ac'?[...C.ac,19]:[...C.sc,34]);gl.uniform3fv(U.mA,topic==='muscles'?[.95,.16,.14]:[.96,.44,.10]);
 const s0=topic==='muscles'?mside:jside,one=(o,al)=>{gl.uniform1f(U.fade,o.fade);gl.uniform1f(U.alpha,al);gl.uniform1i(U.kind,KIND[o.t]);gl.uniform1f(U.seed,o.n*3.7);gl.uniform3fv(U.mc,mcOf(o));gl.uniform1f(U.mo,!s0||!o.side||o.side===s0?1:0);const c=tintOf(o);gl.uniform4fv(U.tint,c);if(c[3]&&o.t==='lig'){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,D/zoom<700?-90000:-20000)}geom(U,o);gl.disable(gl.POLYGON_OFFSET_FILL)},late=[];
 for(const o of V){const a=alphaOf(o);if(a<1)late.push([o,a]);else one(o,1)}
 for(const[o,a]of late){gl.colorMask(false,false,false,false);one(o,1);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);one(o,a);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}
 if(ghostOn&&Math.abs(mt)>.03){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(U.plain,1);gl.uniform1f(U.fade,0);gl.uniform1f(U.alpha,.26*Math.min(1,Math.abs(mt)*3));for(const o of by[{gh:'hum',ac:'sca',sc:'cla',sct:'sca'}[jn]]||[])if(!jside||o.side===jside)geom(U,o,REST);gl.depthMask(true);gl.disable(gl.BLEND)}};
// ---- animation
const mix=(a,b,e)=>a+(b-a)*e;
const frame=now=>{queued=false;const raw=now-(last||now-16),dt=Math.min(120,raw);if(last)slow+=raw>60?1:raw<34?-1:0;last=now;let run=false,fin=null;
 if(cam){cam.t0??=now;const x=Math.min(1,(now-cam.t0)/cam.ms),e=x*x*(3-2*x),A=cam.a,B=cam.b;yaw=mix(A.yaw,B.yaw,e);pit=mix(A.pit,B.pit,e);D=Math.exp(mix(Math.log(A.D),Math.log(B.D),e));t=A.t.map((v,i)=>mix(v,B.t[i],e));if(x===1){fin=cam.done;cam=null}else run=true}
 const close=topic==='joints'&&jn&&jn!=='sct'&&!axisOn&&!solo&&D/zoom<340,M=view(),c=close?[fs()===1?MID-jj().c[0]:jj().c[0],jj().c[1],jj().c[2]]:null;// bones that stand between the viewer and a close-up step aside
 for(const o of inst){let g=o.want;if(close&&!g&&o.fam==='bone'&&!['man','car1','rib1'].includes(o.k)&&(o.g!=='limb'||jn==='sc'&&o.k!=='cla'||o.side!==fs()&&o.k!=='cla')&&mv(M,o.lo.map((v,i)=>(v+o.hi[i])/2-c[i]))[2]>38)g=1;if(o.fade!==g){const s=calm?1:dt/320;o.fade=o.fade<g?Math.min(g,o.fade+s):Math.max(g,o.fade-s);if(o.fade!==g)run=true}}
 const aim=pend?0:mgoal;if(op!==opg&&mt===0){op=calm?opg:op<opg?Math.min(opg,op+dt/700):Math.max(opg,op-dt/700);if(op!==opg)run=true}
 if(mt!==aim&&(op===0||opg===0)){spd=Math.min(1,(spd||.12)+dt/320);const s=calm?2:dt/(pend?420:1250)*spd*Math.min(1,.10+Math.abs(aim-mt)*3.2);mt=mt<aim?Math.min(aim,mt+s):Math.max(aim,mt-s);if(mt!==aim)run=true;else spd=0}
 if(pend&&mt===0){axis=pend.a;mgoal=pend.g;pend=null;run=true}
 let p=REST;if(packs.joint&&jn){if(op>0&&mt===0)p=pose(opk,op*op*(3-2*op));else if(mt!==0)p=pose(jj().m[axis][mt>0?2:5],Math.abs(mt))}P_={0:REST,'-1':jside===1?REST:p,1:jside===-1?REST:p};
 if(axisOn&&(document.activeElement!==$('rng')||run))$('rng').value=Math.round(mt*100);
 draw();fin?.();if(run)ask();else{last=0;if(slow>8&&level<2){level++;slow=0;size()}}};
ask=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};
// ---- attachment sites, painted on the bones
marks=()=>{const B=packs.bone;if(!B)return;const m=B.mark;m.fill(0);if(att())for(const o of inst){if(!part&&o.k===MU[cur]?.mx&&(!mside||o.side===mside))for(const i of o.oi)m[i*2]=255;if(o.fam==='mus'&&showM({...o,side:mside?mside:o.side})&&o.oi){const q=MU[o.m];if(part||!q.mo||q.mo.includes(o.k))for(const i of o.oi)m[i*2]=255;if(part||!q.mi||q.mi.includes(o.k))for(const i of o.ii)m[i*2+1]=255}}
 else if(topic==='joints'&&sel&&ST[sel][2]&&by[sel]){const o=by[sel][0],A=[],add=q=>{for(let i=0;i<q.length;i++){A.push(q[i]);if(i&&Math.hypot(...q[i].map((v,j)=>v-q[i-1][j]))<9)for(const f of[.25,.5,.75])A.push(q[i].map((v,j)=>v*f+q[i-1][j]*(1-f)))}};for(const{e}of by[sel].filter(q=>q.side===o.side)){if(ST[sel][2][0])add(e[0]);if(ST[sel][2][1]&&sel!=='sc_inter')add(e[1])}
  const lo=[0,1,2].map(j=>Math.min(...A.map(p=>p[j]))-5),hi=[0,1,2].map(j=>Math.max(...A.map(p=>p[j]))+5),X=B.p16;for(const k of['cla','sca','hum','man','car1','rib1']){const q=by[k][0];for(let i=q.v;i<q.v+q.nv;i++){let x=X[i*8]/50;const y=X[i*8+1]/50,z=X[i*8+2]/50;for(const f of k==='man'?[0,1]:[0]){const u=f?MID-x:x;if(u<lo[0]||u>hi[0]||y<lo[1]||y>hi[1]||z<lo[2]||z>hi[2])continue;let d=1e9;for(const p of A)d=Math.min(d,(u-p[0])**2+(y-p[1])**2+(z-p[2])**2);m[i*2]=Math.max(m[i*2],255*Math.min(1,Math.max(0,(3.6-Math.sqrt(d))/2)))}}}}
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,B.mb);gl.bufferSubData(gl.ARRAY_BUFFER,0,m);const N=packs.nuchal;if(N){gl.bindBuffer(gl.ARRAY_BUFFER,N.mb);gl.bufferSubData(gl.ARRAY_BUFFER,0,att()&&N.on?.[cur]||new Uint8Array(N.mark.length))}};
// ---- gestures
const pt=new Map(),xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let mvd=0;const zm=z=>Math.max(.45,Math.min(7,z));
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(!pt.size)mvd=0;pt.set(e.pointerId,xy(e));cam?.done?.();cam=null};
cv.onpointermove=e=>{const a=pt.get(e.pointerId);if(!a)return;const b=xy(e);if(pt.size===1){const x=b[0]-a[0],y=b[1]-a[1];mvd+=Math.hypot(x,y);if(mvd<4&&e.pointerType!=='mouse'){pt.set(e.pointerId,b);return}yaw+=x*.0085;pit=Math.max(-1.5,Math.min(1.5,pit+y*.0085))}else{const o=[...pt].find(q=>q[0]!==e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(b[0]-o[0],b[1]-o[1]);zoom=zm(zoom*d1/Math.max(8,d0));const s=D/zoom/F/h,m=view(),dx=-(b[0]-a[0])*s,dy=(b[1]-a[1])*s;t=t.map((v,i)=>v+m[i]*dx+m[3+i]*dy);mvd+=9}pt.set(e.pointerId,b);ask()};
const at=(x,y)=>{const px=new Uint8Array(4),k=cv.width/w;gl.bindFramebuffer(gl.FRAMEBUFFER,fZ);let r=0;for(const[a,b]of[[0,0],[5,0],[-5,0],[0,5],[0,-5],[9,9],[-9,9],[9,-9],[-9,-9]]){gl.readPixels(Math.round((x+a)*k),Math.round(cv.height-(y+b)*k),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(px[0]){r=px[0];break}}gl.bindFramebuffer(gl.FRAMEBUFFER,null);return inst[r-1]};
const pup=e=>{const T=pt.size===1&&mvd<8&&e.type==='pointerup';pt.delete(e.pointerId);if(!T)return;const o=at(...xy(e));if(!o)return;
 if(topic==='bones'){const k=boneInfo(o)[1];if(k)open(o.g==='spine'&&iso!=='spine'?'spine':k);return}
 if(o.fam==='nuchal')return;if(topic==='muscles'&&o.fam==='mus'){if(!cur)layer?openM(grp?o.m:GOF[o.m]||o.m):openL(MU[o.m].l);else if(!ONE(MU[cur])){part=part===o.k?'':o.k;marks();ui();go()}return}
 if(topic==='joints'&&o.fam==='joint'&&!axisOn){pick(o.k);return}
 if(topic==='joints'&&axisOn)return;tap=tap===o?null:o;if(topic==='joints'&&sel){sel='';marks();opg=0}ui()};cv.onpointerup=pup;cv.onpointercancel=pup;
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=zm(zoom*Math.exp(-e.deltaY*.0012));ask()},{passive:false});
const size=()=>{w=stage.clientWidth;h=stage.clientHeight;const k=Math.min(devicePixelRatio||1,[2,1.4,1][level],Math.sqrt(2.6e6/(w*h)));cv.width=Math.round(w*k);cv.height=Math.round(h*k);targets();if(!cam){const g=goal();if(!axisOn&&zoom===1&&g.D){t=g.t;D=g.D}}ask()};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!shown)location.reload()});
// ---- the three files come one after the other, so that the bones are on the screen first
need('body','BODY','העצמות',()=>{MID=self.BODY.mid;const l=addPack(self.BODY,'bone');for(const o of l)o.fade=0;new ResizeObserver(size).observe(stage);size();const g=goal();t=g.t;D=g.D;yaw=g.yaw??yaw;pit=g.pit??pit;sync();for(const o of l)o.fade=o.want;if(location.hash)read();
 need('joints','JOINTS','המפרקים והרצועות',()=>{addPack(self.JOINTS,'joint');marks();sync();if(topic==='joints'&&sel)go();
  need('muscles','MUSCLES','השרירים',()=>{const S=self.MUSCLES,m=Uint8Array.from(atob(S.marks),c=>c.charCodeAt(0));let p=0;const rd=n=>{const a=new Uint32Array(n);for(let i=0;i<n;i++,p+=3)a[i]=m[p]|m[p+1]<<8|m[p+2]<<16;return a},l=addPack(S,'mus');const B=inst.filter(o=>o.fam==='bone');
   l.forEach((o,i)=>{o.oi=rd(S.items[i].O);o.ii=rd(S.items[i].I);o.bones=new Set()});for(const o of l)for(const a of[o.oi,o.ii]){let q=null;for(const i of a){if(q&&i>=q.v&&i<q.v+q.nv)continue;q=B.find(b=>i>=b.v&&i<b.v+b.nv);for(const b of by[q.k])if(!b.side||b.side===o.side)o.bones.add(b)}}
   marks();sync();if(topic==='muscles')go();$('msg').remove();
   load('nuchal-mesh.js',()=>{const N=self.NUCHAL;addPack(N,'nuchal');const q=packs.nuchal;q.on={};for(const m in N.marks){const a=q.on[m]=new Uint8Array(N.v*2);N.marks[m].forEach((s,j)=>{const b=atob(s);for(let i=0;i<b.length;i++)a[i*2+j]=b.charCodeAt(i)})}marks();ui();if(withN())go()},'הרצועות')})})});
}
}
