// Shared monthly delivery model for the labor and combined package modules.
function staffingMonthlyCounts(count){const base=Math.floor(count/3),remainder=count%3;return [0,1,2].map(i=>base+(i<remainder?1:0))}
function staffingBatches(cohorts){return cohorts.flatMap(c=>staffingMonthlyCounts(c.count).map((count,i)=>({...c,count,start:c.start+i}))).filter(c=>c.count>0)}
function staffingCalc({cohorts,quarter,configs,parameters}){
 const start=quarter*3,end=start+3,p=parameters,available=p.laborWorkdays*p.laborHoursDay*p.laborUtilization/100;
 const batches=staffingBatches(cohorts);
 const active=batches.filter(c=>c.start<end&&c.start+c.months>start);
 const newCount=active.filter(c=>c.start>=start).reduce((s,c)=>s+c.count,0),oldCount=active.filter(c=>c.start<start).reduce((s,c)=>s+c.count,0);
 const monthly=[];let firstTime=0,partnerFirst=0,geo=0,articles=0,reviews=0,reports=0;
 for(let month=start;month<end;month++){
  const config=configs['q'+(Math.floor(month/3)+1)],items=[];let own=0,partner=0,newN=0,continuing=0,priorQuarter=0;
  for(const c of batches){const age=month-c.start;if(age<0||age>=c.months)continue;
   const n=c.count,articleQty=c.articles/c.months,reviewQty=c.reviews/c.months,reportQty=c.reports/c.months;
   const setup=age===0?n*(config.laborKnowledge+config.laborPrompt):0;
   const partnerSetup=age===0?n*(config.laborPartnerKnowledge+config.laborPartnerPrompt):0;
   const geoHours=n*config.laborGeo*2*(c.months-age)/(c.months*(c.months+1));
   const articleHours=n*articleQty*config.laborArticle,reviewHours=n*reviewQty*config.laborReview,reportHours=n*reportQty*config.laborReport;
   own+=setup+geoHours+articleHours+reviewHours+reportHours;partner+=partnerSetup;
   firstTime+=setup;partnerFirst+=partnerSetup;geo+=geoHours;articles+=n*articleQty;reviews+=n*reviewQty;reports+=n*reportQty;
   if(age===0)newN+=n;else continuing+=n;if(c.start<start)priorQuarter+=n;
   items.push({count:n,months:c.months,age,articleQty,reviewQty,reportQty,setup,partnerSetup,geoHours,articleHours,reviewHours,reportHours,config});
  }
  const regularHours=Math.min(own,p.laborStaffLimit*available),internHours=Math.max(0,own-regularHours);
  const ceil=n=>Math.ceil(Math.max(0,n-1e-9));
  monthly.push({month,items,newN,continuing,priorQuarter,own,partner,regularHours,internHours,regularStaff:ceil(regularHours/available),internStaff:ceil(internHours/available),partnerStaff:ceil(partner/available)});
 }
 const sum=k=>monthly.reduce((s,m)=>s+m[k],0),peak=k=>Math.max(...monthly.map(m=>m[k]));
 const regularCost=sum('regularHours')/p.laborHoursDay*p.laborDayRate,internCost=sum('internHours')/p.laborHoursDay*p.laborInternRate,partnerCost=sum('partner')/p.laborHoursDay*p.laborPartnerRate;
 return {newCount,oldCount,activeCount:newCount+oldCount,firstTime,partnerFirst,geo,articles,reviews,reports,ownHours:sum('own'),partnerHours:sum('partner'),regularHours:sum('regularHours'),internHours:sum('internHours'),regularStaff:peak('regularStaff'),internStaff:peak('internStaff'),partnerStaff:peak('partnerStaff'),regularCost,internCost,partnerCost,totalCost:regularCost+internCost+partnerCost,available,monthly};
}
function staffingDetails(result){
 const f=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2});
 return result.monthly.map(m=>{
  // Group equal monthly deliveries so formulas show clients, per-client quantity and unit hours.
  const groups=new Map();for(const item of m.items){const key=JSON.stringify([item.months,item.articleQty,item.reviewQty,item.reportQty]);if(!groups.has(key))groups.set(key,{...item,count:0});groups.get(key).count+=item.count;}
  return `<tr class="total"><td colspan="3">${m.month+1}月交付</td></tr>`+[...groups.values()].map(x=>[
   ['核验文章',`${f(x.count)}家 × ${f(x.articleQty)}篇/家/月 × ${f(x.config.laborArticle)}小时/篇`,x.count*x.articleQty*x.config.laborArticle],
   ['内容审核',`${f(x.count)}家 × ${f(x.reviewQty)}篇/家/月 × ${f(x.config.laborReview)}小时/篇`,x.count*x.reviewQty*x.config.laborReview],
   ['人工月报',`${f(x.count)}家 × ${f(x.reportQty)}份/家/月 × ${f(x.config.laborReport)}小时/份`,x.count*x.reportQty*x.config.laborReport]
  ].map(([label,formula,hours])=>`<tr><td>${label}</td><td>${formula}</td><td>${f(hours)} h</td></tr>`).join('')).join('')+
  `<tr><td>首次准备</td><td>${f(m.newN)}家新启动客户 ×（知识库＋Prompt 单客户工时）</td><td>${f(m.items.reduce((s,x)=>s+x.setup,0))} h</td></tr><tr><td>GEO技术审核</td><td>在服务客户按各自服务进度递减分配</td><td>${f(m.items.reduce((s,x)=>s+x.geoHours,0))} h</td></tr>`;
 }).join('');
}
