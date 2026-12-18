const $=id=>document.getElementById(id)
const cv=$('cv'),modal=document.querySelector('dialog')
let skills=null,expanded=false,custom=null
const examples=[
 ['Frontend Developer','გამოცდილება: 1 წელი ვმუშაობდი ვებდეველოპერად. შევქმენი 3 საიტი.\nგანათლება: კომპიუტერული მეცნიერების სტუდენტი.\nუნარები: HTML5, CSS3, JavaScript, Git.'],
 ['UX Designer','Experience: UX Designer, 2 years. Built a design system.\nEducation: BA in Design.\nSkills: Figma, UX research, prototyping, design tokens.'],
 ['Data Analyst','გამოცდილება: 6 თვე სტაჟირება. შევადგინე გაყიდვების ანგარიში.\nგანათლება: ეკონომიკის ბაკალავრი.\nუნარები: SQL, Excel, Power BI, სტატისტიკა.']
]
function escapeText(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function popup(html){
 $('body').innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('close').onclick=()=>modal.close()
$('help').onclick=()=>popup('<h2>როგორ მუშაობს Pathly?</h2><ol><li>ჩასვი ქართული ან ინგლისური CV პირადი საკონტაქტო ინფორმაციის გარეშე.</li><li>ლოკალური Naive Bayes მოდელი ამოცნობილი უნარებით ვარაუდობს კარიერულ მიმართულებას. განათლებისა და გამოცდილების ფრაგმენტები წესებით იძებნება.</li><li>ქულა აჩვენებს შერჩეული მოთხოვნების რა წილია ნახსენები CV-ში. 4 უნარი 5-დან ნიშნავს 80%-ს. ეს დასაქმების ალბათობა არ არის.</li><li>გახსენი პოზიცია და ნახე სასწავლო გეგმა. ოფიციალური განცხადებების სტატუსი და სრული პირობები გადაამოწმე წყაროზე.</li></ol><p>ლექსიკონი შეზღუდულია. სიტყვების კონტექსტი, ცოდნის დონე და უარყოფა შეიძლება არასწორად შეფასდეს. ტექსტი სერვერზე არ იგზავნება.</p>')
$('sample').onclick=()=>{
 popup('<h2>აირჩიე CV-ის მაგალითი</h2><p>მაგალითი ჩაანაცვლებს მიმდინარე ტექსტს.</p>'+examples.map(([name],i)=>'<button class="option" data-i="'+i+'">'+name+' →</button>').join(''))
 document.querySelectorAll('.option').forEach(b=>b.onclick=()=>{cv.value=examples[b.dataset.i][1];reset();modal.close();cv.focus()})
}
function reset(){
 $('error').textContent=''
 $('count').textContent=cv.value.length+' / 15 000'
 $('clear').style.visibility=cv.value?'visible':'hidden'
 skills=null
 $('results').hidden=true
 $('results').replaceChildren()
 render()
}
cv.oninput=reset
$('clear').onclick=()=>{cv.value='';reset();cv.focus()}
const tags=j=>'<div class="tags">'+j.req.map(k=>'<span class="'+(!skills?'':j.hit.includes(k)?'good':'bad')+'">'+(!skills?'':j.hit.includes(k)?'✓ ':'− ')+k+'</span>').join('')+'</div>'
function heading(j){
 return '<div class="line"><div class="logo" style="background:'+j.color+'">'+j.logo+'</div><div><strong>'+j.title+'</strong><small>'+j.company+' · '+(j.id?'რეალური':j.custom?'შენი ტექსტი':'დემო')+'</small></div></div>'
}
function list(){
 const source=$('filter').selectedIndex
 const rows=[...(custom?[custom]:[]),...jobs].filter(j=>!source||(source===1?j.id:!j.id&&!j.custom))
 return skills?rows.map(j=>match(j,skills)).sort((a,b)=>b.score-a.score):rows
}
function render(){
 const rows=list()
 $('title').innerHTML=(skills?'შესაბამისობა':'ვაკანსიები')+' <span class="num">'+rows.length+'</span>'
 $('all').hidden=rows.length<=3
 $('all').textContent=expanded?'აკეცვა ↑':'ყველას ნახვა →'
 $('cards').innerHTML=rows.slice(0,expanded?rows.length:3).map(j=>'<article>'+heading(j)+tags(j)+'<div class="row"><small>'+(skills?j.score+'% · '+j.hit.length+' / '+j.req.length:'')+'</small><button>დეტალები ↗</button></div></article>').join('')
 document.querySelectorAll('article').forEach((el,i)=>el.onclick=()=>detail(rows[i]))
}
$('all').onclick=()=>{expanded=!expanded;render()}
$('filter').onchange=render
function detail(j){
 popup(heading(j)+'<p>'+j.desc+'</p><h3>'+(skills?j.score+'% შესაბამისობა · '+j.hit.length+' / '+j.req.length:'შერჩეული მოთხოვნები')+'</h3>'+tags(j)+(skills?
 '<p>✓ ნაპოვნია — '+(j.hit.join(', ')||'არცერთი')+'<br>− CV-ში ვერ ამოვიცანი — '+(j.missing.join(', ')||'ყველა ჩამოთვლილი უნარი ჩანს')+'</p><h3>შენი სამოქმედო გეგმა</h3><ol>'+
 (j.missing.length?'<li>დაიწყე ამ უნარით — <b>'+j.missing[0]+'</b>. გაეცანი საფუძვლებს და შეასრულე ერთი სავარჯიშო.</li>':'<li>შეარჩიე პროექტი, სადაც ეს უნარები გამოიყენე.</li>')+
 '<li>'+j.task+'</li><li>CV-ში აღწერე შენი წვლილი, გამოყენებული უნარები და შედეგი. დაურთე ნამუშევარი.</li></ol>':'<button class="cta" id="start">შეადარე CV-ს →</button>')+
 (j.id?'<p>ქულა მხოლოდ აქ ჩამოთვლილ კრიტერიუმებს მოიცავს. სრული მოთხოვნები და სტატუსი ნახე წყაროზე.</p><a target="_blank" rel="noopener noreferrer" href="https://canonical.com/careers/'+j.id+'">ოფიციალური განცხადება ↗</a>':''))
 if($('start'))$('start').onclick=()=>{modal.close();cv.focus();$('editor').scrollIntoView()}
}
$('add').onclick=()=>{
 popup('<h2>შეადარე სხვა ვაკანსიას</h2><p>ჩასვი პოზიციის მოთხოვნები. ახალი ტექსტი შეცვლის წინა დამატებულ ვაკანსიას.</p><textarea class="input" aria-label="მოთხოვნები" id="req" maxlength="8000" placeholder="მაგ. JavaScript, React, Git ..."></textarea><p id="note"></p><button class="cta" id="save">დამატება</button>')
 $('save').onclick=()=>{
 const req=extract($('req').value)
 if(!req.length){$('note').textContent='უნარები ვერ ამოვიცანი. სცადე ტექნოლოგიების სახელები ინგლისურად.';return}
 custom={title:'ჩემი ვაკანსია',company:'Pathly',custom:true,req,desc:'ჩასმული ტექსტიდან ამოცნობილი უნარები',color:'#5341cb',logo:'+',task:'შექმენი მცირე პროექტი ამ მოთხოვნების მიხედვით და დაურთე გამოყენების მაგალითი.'}
 $('filter').selectedIndex=0;render();detail(skills?match(custom,skills):custom)
 }
}
function evidence(text,pattern){
 const parts=text.split(/[\n;]+|[.!?]\s+/).map(x=>x.trim()).filter(Boolean)
 const i=parts.findIndex(x=>pattern.test(x))
 if(i<0)return ''
 let s=parts[i].replace(/^(გამოცდილება|განათლება|education|(?:work )?experience)\s*[:–-]?\s*/i,'')
 if(!s && !/(განათლება|გამოცდილება|უნარები|education|experience|skills)/i.test(parts[i+1]||''))s=parts[i+1]||''
 return escapeText(s.slice(0,180))
}
$('run').onclick=()=>{
 const t=cv.value.trim()
 if(!/[a-zა-ჰ]/i.test(t)){$('error').textContent='ჩასვი CV-ის ტექსტი ან აირჩიე მაგალითი.';cv.focus();return}
 skills=extract(t)
 const work=evidence(t,/გამოცდილებ|ვმუშაობ|სტაჟირ|შევქმენი|პროექტ|წელი|experience|intern|built |developed|worked|years?|20\d\d\s*[-–]/i)
 const edu=evidence(t,/განათლებ|სკოლ|უნივერსიტეტ|კოლეჯ|კურს|ბაკალავრ|მაგისტრ|სტუდენტ|education|university|college|degree|school|bachelor|master|certificate/i)
 const tips=[]
 if(!work)tips.push('დაამატე სამუშაო გამოცდილება ან სასწავლო პროექტი, შენი როლი და თარიღები.')
 if(!edu)tips.push('მიუთითე სასწავლებელი, სპეციალობა ან გავლილი კურსი.')
 if(!skills.length)tips.push('ცალკე ჩამოწერე ტექნოლოგიები. სცადე ინგლისური დასახელებები.')
 if(!/\d+\s*(%|საიტ|პროექტ|მომხმარებელ|users|projects|clients)/i.test(t))tips.push('დააკონკრეტე შედეგი რეალური რიცხვით, მაგალითად, რამდენ ადამიანს დაეხმარა შენი პროექტი.')
 if(!/https?:|პორტფოლიო|portfolio/i.test(t))tips.push('დაურთე ნამუშევრის ან პორტფოლიოს ბმული.')
 $('filter').selectedIndex=0;expanded=true;render()
 const rows=list(),best=rows[0]
 const result=$('results')
 result.innerHTML='<div class="row"><h2>CV-ის ანალიზი</h2><button id="print">ბეჭდვა / PDF</button></div><h3><em>'+predict(skills)+'</em></h3><p><b>გამოცდილება</b> · '+(work||'ვერ ამოვიცანი')+'</p><p><b>განათლება</b> · '+(edu||'ვერ ამოვიცანი')+'</p><p><b>უნარები</b> · '+(skills.join(', ')||'ვერ ამოვიცანი')+'</p><h3>ძლიერი მხარეები</h3><p>'+(best.score?best.title+' — '+best.score+'%. პოზიციის მოთხოვნებს ემთხვევა '+best.hit.join(', '):'ამ ვაკანსიებთან საერთო უნარები ვერ ამოვიცანი.')+'</p><h3>რა გააუმჯობესო</h3><ol>'+ (tips.length?tips:['დაუკავშირე თითოეული ძირითადი უნარი კონკრეტულ შედეგს.']).map(t=>'<li>'+t+'</li>').join('')+'</ol><p>ქულა = ამოცნობილი მოთხოვნები ÷ შერჩეული მოთხოვნები × 100. ცოდნის დონე ცალკე არ ფასდება.</p><label for="target">აირჩიე სასურველი პოზიცია</label><select id="target">'+rows.map(j=>'<option>'+j.title+' · '+j.score+'%</option>').join('')+'</select><button id="plan">ნახე სასწავლო გეგმა →</button>'
 $('target').selectedIndex=custom?rows.findIndex(j=>j.custom):0
 $('plan').onclick=()=>detail(rows[$('target').selectedIndex])
 $('print').onclick=()=>window.print()
 result.hidden=false;result.scrollIntoView()
}
reset()
