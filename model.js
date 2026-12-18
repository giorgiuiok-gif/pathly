// Each row contains selected criteria, a practical exercise and an optional official posting.
const jobs = [
 ['Frontend Developer','Orbit Studio','HTML CSS JavaScript React Git','შექმენი მობილურზე მორგებული ვებინტერფეისები.','ააწყე პროდუქტების კატალოგი ფილტრით და გამოაქვეყნე GitHub Pages-ზე.','#583ddf','◒'],
 ['UX Designer · Systems','Canonical','Figma Storybook DesignSystems DesignTokens UX','შექმენი დიზაინის სისტემა და აღწერე კომპონენტები. საჭიროა შესაბამისი პორტფოლიოც.','შექმენი ღილაკის კომპონენტი სხვადასხვა მდგომარეობით და აღწერე გამოყენების წესები.','#e95420','◉',7043028],
 ['Data Analyst','Kite Data','SQL Excel PowerBI Python Statistics','გაანალიზე გაყიდვები და მოამზადე ვიზუალური ანგარიშები.','შეადარე ორი თვის გაყიდვები და მოკლე ანგარიშში ახსენი სხვაობა.','#128877','◢'],
 ['Python Engineer','Canonical','Python Linux English','იმუშავე ღია კოდის პროდუქტებზე Python-ით. საჭიროა პროფესიული ინგლისური.','დაწერე Linux-ის ჟურნალის ანალიზატორი და დაურთე ინგლისური ინსტრუქცია.','#e95420','◉',5143074],
 ['Software Engineer · K8s','Canonical','Kubernetes Docker Linux Python Cloud','შექმენი ღრუბლოვანი ინფრასტრუქტურის მართვის პროგრამები. საჭიროა შესაბამისი განათლება და პრაქტიკა.','მოათავსე Python სერვისი კონტეინერში და გაუშვი სატესტო კლასტერში.','#e95420','◉',3752633],
 ['QA Tester','Verity','Testing Postman Jira SQL','შეამოწმე აპლიკაცია და აღწერე ხარვეზები.','შექმენი შესვლის ფორმის 5 ტესტი და დაწერე ხარვეზის ანგარიში.','#1668dc','V'],
 ['Digital Marketer','Wave','SEO Analytics Ads Copywriting','დაგეგმე ციფრული კამპანიები და შეაფასე შედეგები.','შექმენი კამპანიის გეგმა და შეარჩიე ორი საზომი.','#d6448d','W'],
 ['UI/UX Designer','Forma','Figma UX Prototyping Research','შეისწავლე მომხმარებლის საჭიროებები და შექმენი პროტოტიპები.','დახატე სამი ეკრანი და შეამოწმე ნავიგაცია ორ მომხმარებელთან.','#222438','✳']
].map(([title,company,list,desc,task,color,logo,id])=>({title,company,req:list.split(' '),desc,task,color,logo,id}))
const alias={
 HTML:'html5?',CSS:'css3?',JavaScript:'javascript|js|ჯავასკრიპტი?',React:'react(?:\\.?js)?|რეაქტი?',Git:'git|github',Python:'python3?|პითონი?|პაითონი?',Linux:'linux|ubuntu|debian|ლინუქსი?',English:'english|ინგლისურ[იად]*',Cloud:'cloud|aws|azure|gcp',Kubernetes:'kubernetes|k8s',DesignSystems:'design systems?|დიზაინის სისტემა[ა-ჰ]*',DesignTokens:'design tokens?',UX:'ux|user experience|product design',Figma:'figma|ფიგმა',Prototyping:'prototyp(e|ing|es)|პროტოტიპ[ა-ჰ]*',Research:'research|კვლევა[ა-ჰ]*',PowerBI:'power ?bi',Statistics:'statistics|სტატისტიკა[ა-ჰ]*',SQL:'sql|mysql|postgres(?:ql)?',Testing:'testing|qa|ტესტირებ[ა-ჰ]*',Analytics:'analytics|ga4',Ads:'ads|ppc',Copywriting:'copywriting|კოპირაიტინგი?',TypeScript:'typescript|ts',Node:'node(?:\\.?js)?',Excel:'excel|ექსელი?'
}
const vocabulary=[...new Set([...jobs.flatMap(j=>j.req),...Object.keys(alias),...'Vue Java C# PHP Angular API Tailwind Django Laravel MongoDB Swift Kotlin Go AWS Illustrator Photoshop Canva Tableau Pandas Selenium WordPress Rust Salesforce CRM PowerPoint Word Scrum Agile'.split(' ')])]
function extract(text){
 const clean=text.toLowerCase().replace(/https?:\/\/\S+|\S+@\S+/g,' ')
 return vocabulary.filter(key=>{
 const pattern=new RegExp('(?<![a-z0-9])(?:'+(alias[key]||key.toLowerCase())+')(?![a-z0-9])','g')
 return [...clean.matchAll(pattern)].some(m=>!/(?:არ ვიცი|არ ვფლობ|არ მაქვს|ვგეგმავ|მსურს ვისწავლო|no|without|lack|do not know|don.t know|no experience (?:in|with)|want to learn)\s*$/.test(clean.slice(0,m.index))&&!/^[-ის ]*\s*(?:არ ვიცი|არ ვფლობ|არ გამომიყენებია|არ მაქვს)/.test(clean.slice(m.index+m[0].length)))
 })
}
// Multinomial Naive Bayes trained on small, labelled skill profiles.
// Separate from the transparent requirement coverage metric.
const training=[
 ['ვებდეველოპმენტი','HTML CSS JavaScript React Git|React TypeScript CSS Tailwind|Vue Angular HTML JavaScript'],
 ['დიზაინი','Figma UX Research|DesignSystems Figma Storybook DesignTokens|Prototyping UX Illustrator Photoshop'],
 ['მონაცემთა ანალიზი','Excel SQL PowerBI|Python Pandas Statistics Tableau|SQL Statistics Excel'],
 ['სერვერები და ინფრასტრუქტურა','Linux Docker Cloud Kubernetes|Python Linux Django API|Java Node PHP MongoDB Docker'],
 ['ტესტირება','Testing Jira Selenium|Testing Postman API|Jira Testing SQL'],
 ['მარკეტინგი','SEO Ads Analytics|Copywriting SEO Canva|Analytics Ads Copywriting']
]
function predict(skills){
 const known=skills.filter(s=>training.some(([,docs])=>docs.split(/[ |]/).includes(s)))
 if(!known.length)return 'მიმართულების დასადგენად დაამატე პროფესიული უნარები'
 const scores=training.map(([name,docs])=>{
 const tokens=docs.split(/[ |]/)
 return [name,known.reduce((sum,s)=>sum+Math.log((1+tokens.filter(t=>t===s).length)/(tokens.length+vocabulary.length)),0)]
 }).sort((a,b)=>b[1]-a[1])
 return scores.filter(x=>scores[0][1]-x[1]<.1).map(x=>x[0]).join(' / ')
}
function match(job,skills){
 const hit=job.req.filter(k=>skills.includes(k)),missing=job.req.filter(k=>!skills.includes(k))
 if(missing.includes('Docker')&&missing.includes('Kubernetes')) missing.unshift(...missing.splice(missing.indexOf('Docker'),1))
 return {...job,hit,missing,score:Math.round(100*hit.length/job.req.length)}
}
