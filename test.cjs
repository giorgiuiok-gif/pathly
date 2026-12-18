const assert = require('node:assert/strict')
const vm = require('node:vm')
const {extract, predict, jobs, match} = vm.runInNewContext(require('fs').readFileSync(__dirname+'/model.js','utf8')+'\n;({extract,predict,jobs,match})')
for (const [cv,role,score] of [
 ['HTML5 CSS3 JS Git Git','Frontend Developer',80],
 ['Figma UX research prototyping','UI/UX Designer',100],
 ['Excel SQL Power BI სტატისტიკა','Data Analyst',80],
 ['Linux Python English','Python Engineer',100],
 ['Docker Linux K8s AWS Python','Software Engineer · K8s',100],
 ['QA Testing Postman Jira SQL','QA Tester',100],
 ['SEO Ads Analytics Copywriting','Digital Marketer',100]
]){
 const skills=extract(cv)
 const top=jobs.map(j=>match(j,skills)).sort((a,b)=>b.score-a.score)[0]
 assert.equal(top.title,role)
 assert.equal(top.score,score)
 console.log(role,score,predict(skills))
}
assert.equal(extract('არ ვიცი React').length,0)
assert.equal(extract('JavaScript').includes('Java'),false)
assert.equal(extract('no experience with Python').length,0)
assert.equal(match(jobs[0],[]).score,0)
assert.equal(match({req:extract('Python Linux Docker Kubernetes')},extract('Python Linux')).score,50)
