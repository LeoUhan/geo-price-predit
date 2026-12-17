(function(){
 const button=document.getElementById('publicPackagesBtn');
 const dialog=document.createElement('dialog');dialog.id='publicPackagesDialog';
 dialog.innerHTML='<div class="public-overview-head"><h2>套餐权益总览</h2><button class="btn" type="button" id="publicPackagesClose">关闭</button></div><div class="public-overview-body" id="publicPackagesContent"></div>';
 document.body.append(dialog);
 const $=id=>document.getElementById(id);
 const card=(name,items,type)=>`<article class="public-overview-card"><div class="public-overview-card-head"><span class="public-overview-type">${type}</span><h4>${name}</h4></div><div class="public-overview-specs">${items.map(([label,value])=>`<div class="public-overview-spec"><span>${label}</span><strong>${value}</strong></div>`).join('')}</div></article>`;
 const group=(title,cards)=>`<section class="public-overview-group"><h3>${title}</h3><div class="public-overview-grid">${cards.join('')}</div></section>`;
 function agentCards(){return ['start','growth','global','paidEntry','paidGrowth','paidPro'].map(key=>{const v={...A,...presets[key]},c=agentCalc(v);return card(presetTitles[key],agentBenefits(v,c,key),key.startsWith('paid')?'付费 AGENT':'赠送 AGENT')})}
 function expertCards(){const list=window.fusionCompareState().packages;return list.map(p=>card(opsTitles[p.key]||p.name,[['服务期',p.months+'个月'],['知识库准备与资料核对','1次'],['Prompt问题生成与审核',p.prompts+'个'],['品牌知识内容核验',p.articles+'篇'],['网站GEO技术优化审核','随月报进行技术审核'],['生成内容审核与修改',p.reviews+'篇'],['人工月度诊断报告',p.reports+'份']],p.key.startsWith('free')?'赠送专家服务':'付费专家服务'))}
 button.addEventListener('click',()=>{const expert=tab==='fusion'||tab==='ops';$('publicPackagesContent').innerHTML=expert?group('GEO专家服务',expertCards()):group('GEO Agent',agentCards())+group('GEO专家服务',expertCards());dialog.showModal()});
 $('publicPackagesClose').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
})();
