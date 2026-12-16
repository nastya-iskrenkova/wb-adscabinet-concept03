(() => {
  const promo='Продвижение', media='Медиа', outdoor='Наружная реклама'
  const channels=[promo,media], preferenceKey='attention.demo.channels'
  const influence='Инфлюенс', connectionKey='attention.demo.optionalTools'
  const optionalTools=[outdoor,influence]
  try{
    const connected=JSON.parse(localStorage.getItem(connectionKey))
    if(Array.isArray(connected))channels.push(...optionalTools.filter(c=>connected.includes(c)))
    localStorage.removeItem('attention.demo.influence')
  }catch{}
  let selectedChannels=channels.slice(),toolsFilter=channels.slice(),severity='all'
  try{
    const saved=JSON.parse(localStorage.getItem(preferenceKey))
    const visible=Array.isArray(saved)?channels.filter(c=>saved.includes(c)):[]
    if(visible.length)selectedChannels=visible
  }catch{}
  const homeList=list=>visual==='base'?list:list.filter(([f])=>selectedChannels.includes(f.channel))
  const level=f=>f.priority===2?'check':rank(f)<2||f.key==='reserve'?'urgent':'risk'
  const filtered=list=>visual==='base'?list:list.filter(([f])=>toolsFilter.includes(f.channel)&&(severity==='all'||severity===level(f)))
  const mode=new URLSearchParams(location.search).get('attention')
  let failure=mode==='error', empty=mode==='empty'
  const now=Date.now(), minute=60000
  const time=t=>new Date(t).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})
  const confirmedAt=t=>(new Date(t).toDateString()===new Date().toDateString()?'':'вчера ')+time(t)
  const money=n=>n.toLocaleString('ru')+' ₽'
  const definitions=[
    ['budget',promo,0,0,'Закончился бюджет','Пополнить бюджет','Показы остановлены, остаток 0 ₽',['Зимние ботинки','Пуховики женские','Термобельё'], 'Сумма на каждую кампанию, ₽',1000],
    ['reserve',outdoor,1,55,'Истекает бронь на 1 размещение','Подтвердить бронь','Экран 3 × 6 м, 7 дней, 120 выходов в день',['Москва, проспект Мира, 12']],
    ['reject',media,0,0,'Модерация отклонила 1 баннер','Исправить','Уберите неподтверждённое сравнение «лучшие» из заголовка',['Зимняя коллекция'],'Заголовок баннера','Лучшие куртки сезона'],
    ['limit',promo,0,0,'В 1 кампании исчерпан дневной лимит','Настроить лимит','Лимит 2 000 ₽ исчерпан до конца запланированных показов',['Шапки • CPC'],'Новый дневной лимит, ₽',3000],
    ['flight',media,1,240,'Нужно согласовать 1 флайт','Открыть','Баннер на главной • 7 дней • 250 000 показов',['Подарки к празднику']],
    ['pay',outdoor,1,360,'Ожидает оплаты 1 размещение','Открыть оплату','Счёт на 54 000 ₽ за 7 дней размещения',['Казань, ул. Баумана, 8']],
    ['creative',outdoor,1,420,'Нужно согласовать 1 макет','Согласовать материал','Экран в ПВЗ • 10 секунд • 1080 × 1920',['Скидки на обувь']],
    ['low',promo,1,0,'В 1 кампании бюджета осталось на 2 часа','Пополнить бюджет','Осталось 300 ₽ при расходе 150 ₽ в час',['Зимние перчатки'],'Сумма пополнения, ₽',1000],
    ['cap',promo,1,0,'В 1 кампании лимита осталось на час','Увеличить лимит','Израсходовано 1 800 ₽ из 2 000 ₽',['Свитеры • CPC'],'Новый дневной лимит, ₽',3000],
    ['traffic',promo,2,0,'Вчера не было показов','К кампаниям','За вчера 0 показов · Ставка 110 ₽ при минимуме 150 ₽',['Шарфы','Варежки','Сумки','Рюкзаки'],'Новая ставка CPM, ₽',150]
  ]
  // Индексы демоизображений в сетке 4 × 4, по порядку объектов в группе.
  const previews={budget:[0,1,2],limit:[3],low:[4],cap:[5],traffic:[6,7,8,9],
    reject:[10],flight:[11],reserve:[12],pay:[13],creative:[14]}
  const facts=definitions.flatMap(([key,channel,priority,due,title,action,info,names,label,value],i)=>
    names.map((name,j)=>({key,channel,priority,deadline:due?now+due*minute:Infinity,title,action,info,name,label,value,
      id:751200+i*10+j,preview:previews[key]?.[j],version:1,observed:now-(40-i*3-j)*minute,expires:now+60*minute,allowed:true,confirmed:true,plannedStop:false,account:'demo'})))
  const isStop=f=>['budget','limit'].includes(f.key)
  const rank=f=>isStop(f)?0:f.key==='reject'?1:isFinite(f.deadline)?2:f.priority===1?3:4
  const objectId=f=>[f.account,f.channel,f.id].join('/')
  const groupId=f=>f.channel+'/'+f.key
  const issueId=f=>objectId(f)+'/'+f.key
  const campaignForm=n=>n%10===1&&n%100!==11?'кампании':'кампаниях'
  const inCampaigns=n=>'В '+n+' '+campaignForm(n)
  // Контрольные факты не должны менять доступные пользователю счётчики.
  const budgetFact=facts[0], limitFact=facts.find(f=>f.key==='limit')
  facts.push({...budgetFact,version:0},{...budgetFact,id:99001,allowed:false},
    {...limitFact,id:99002,plannedStop:true},{...budgetFact,id:99003,confirmed:false},
    {...budgetFact,id:99004,account:'other'})
  if(mode==='blocked')facts.push({...limitFact,id:budgetFact.id,name:budgetFact.name,observed:now-minute})
  function groups(){
    const latest=new Map(), seen=new Set(), result=new Map(), at=Date.now()
    for(const f of facts){
      const previous=latest.get(issueId(f))
      if(!previous||f.version>previous.version||f.version===previous.version&&f.observed>previous.observed)
        latest.set(issueId(f),f)
    }
    const sorted=[...latest.values()].filter(f=>f.account==='demo'&&f.allowed&&f.confirmed&&!f.plannedStop&&
      channels.includes(f.channel)&&!f.done&&f.expires>at&&f.deadline>at&&!empty&&!(failure&&f.channel===media))
      .sort((a,b)=>rank(a)-rank(b)||a.deadline-b.deadline||a.observed-b.observed)
    for(const f of sorted){
      const id=objectId(f)
      if(seen.has(id))continue
      seen.add(id)
      const key=groupId(f)
      if(!result.has(key))result.set(key,[])
      result.get(key).push(f)
    }
    return [...result.values()]
  }
  function title([f,...others]){
    const n=others.length+1
    if(f.key==='budget')return inCampaigns(n)+' закончился бюджет'
    if(f.key==='limit')return inCampaigns(n)+' исчерпан дневной лимит'
    if(f.key==='traffic')return inCampaigns(n)+' вчера не было показов'
    return f.title
  }
  function log(event,items,extra={}){
    document.dispatchEvent(new CustomEvent('attention:event',{detail:{event,at:Date.now(),demo:true,visual,
      objects:items.map(({channel,key,id,version})=>({channel,key,id,version})),...extra}}))
  }
  function statusFor(f){
    if(isFinite(f.deadline)){
      const today=new Date(f.deadline).toDateString()===new Date().toDateString()
      return (today?'Сегодня':'Завтра')+' до '+time(f.deadline)
    }
    if(f.key==='reject')return 'Запуск заблокирован'
    if(f.key==='limit'||f.key==='budget')return 'Показы остановлены'
    if(f.key==='traffic')return 'Ставка ниже минимума'
    return 'Риск остановки'
  }
  function thumbnail(items){
    if(visual==='base'||!showPreviews)return ''
    const tiles=items.map(f=>f.preview).filter(Number.isInteger).slice(0,3)
    if(!tiles.length)return ''
    return `<span class="tv-preview" aria-hidden="true">${tiles.map(n=>
      `<span data-tile="${n}" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%"></span>`).join('')}</span>`
  }
  const chevron='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  let growthOffers=[
    {key:'bonus', tag:'Доступно 3 000 бонусов', title:'Запустите кампанию за бонусы', detail:'Продвижение товаров', action:'Использовать бонусы'},
    {key:'conversion', tag:'Конверсия в заказ 12% за 7 дней', title:'Продвиньте товар с высокой конверсией', detail:'Продвижение · Фоторамка 10×15, дерево', action:'Продвинуть товар'}
  ]
  const canShowGrowth=()=>visual==='growth'&&growthOffers.length>0&&selectedChannels.includes(promo)
  const homeTaskLimit=()=>canShowGrowth()?4-growthOffers.length:4

  function growthRows(){
    return growthOffers.map(offer=>`<button type="button" class="tv-row font-als" data-growth="${offer.key}">
        ${showPreviews?`<img class="tv-preview tv-growth-preview" src="./assets/attention-growth-${offer.key}.jpg" alt="" width="36" height="48">`:''}
        <span class="tv-copy">
          <span class="block text-[16px] font-[554] text-black leading-[22px]">${offer.title}</span>
          <span class="tv-meta font-gs"><span class="tv-tag">${offer.tag}</span><span>${offer.detail}</span></span>
        </span>
        <span class="tv-action rs-btn font-als shrink-0">${offer.action}</span>
      </button>`).join('')
  }
  function row(items,full=false){
    const f=items[0]
    const tone=f.key==='traffic'?'check':f.priority?'risk':'stop'
    const context=items.length===1 ? f.channel+' · '+f.name : f.channel
    const status=statusFor(f)
    const showName=items.length===1
    const detail=f.channel+' · '+status+(showName?' · '+f.name:'')
    return `<button class="tv-row font-als" data-group="${groupId(f)}" data-tone="${tone}">
      ${visual==='base'?'<span class="tv-dot" aria-hidden="true"></span>':thumbnail(items)}
      <span class="tv-copy">
        <span class="block text-[16px] font-[554] text-black leading-[22px]">${title(items)}</span>
        ${full&&visual!=='base'&&!selectedChannels.includes(f.channel)?'<small class="tv-hidden-label">Скрыто на главной</small>':''}
        <span class="tv-detail font-gs">${detail}</span>
        <span class="tv-meta font-gs"><span class="tv-tag">${status}</span><span>${context}</span></span>
      </span>
      <span class="tv-action ${visual==='base'?'wbc-all':'rs-btn'} font-als shrink-0">${f.action}${visual==='base'?chevron:''}</span></button>`
  }
  function clearState(){
    if(!empty&&facts.some(f=>channels.includes(f.channel)&&!f.done&&f.allowed&&f.confirmed&&!f.plannedStop&&f.account==='demo'&&
      (f.expires<=Date.now()||f.deadline<=Date.now())))
      return '<div class="tv-clear" role="status">Данные о кампаниях устарели. Обновите страницу для повторной проверки.</div>'
    return `<div class="tv-clear" role="status">
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#e2f5e8"/>
      <path d="m9.5 16 4.5 4.5 8.5-9" stroke="#26814b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    <div><strong class="font-als">${empty?'С кампаниями всё в порядке':'Все задачи выполнены'}</strong>
    <div class="font-gs">${empty?'Показы идут по плану, бюджета хватает. Срочных оплат и согласований нет.':'Бюджеты пополнены, лимиты обновлены. Сейчас от вас ничего не требуется.'}</div></div>
  </div>`
  }
  const error=()=>failure?'<div class="tv-error">Медиа · Не удалось проверить кампании <button data-refresh>Обновить</button></div>':''
  const dialog=document.createElement('dialog')
  dialog.className='tv font-als'
  dialog.setAttribute('aria-labelledby','tv-title')
  document.body.append(dialog)
  let host,view,pending,origin
  const shown=new WeakSet()
  const impressions=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      const group=groups().find(([f])=>groupId(f)===entry.target.dataset.group)
      if(group&&!shown.has(entry.target)){log('impression',group,{surface:dialog.contains(entry.target)?'all':'overview'});shown.add(entry.target)}
      impressions.unobserve(entry.target)
    }
  })
  function render(){
    if(!host?.isConnected)return
    const list=groups()
    const section=host.closest('section')
    const previous=new Map([...host.querySelectorAll('.tv-row[data-group]')].map(el=>[el.dataset.group,el]))
    for(const el of previous.values())impressions.unobserve(el)
    const total=list.length+(visual==='growth'?growthOffers.length:0)
    section.querySelector('.tv-all span').textContent='Все рекомендации'+(total?' · '+total:'')
    const notice=!list.length||visual==='base'||selectedChannels.includes(media)?error():''
    const noResults=visual!=='base'&&list.length?
      `<div class="tv-clear"><strong class="font-als">По выбранным инструментам нет срочных задач</strong>
      <button class="rs-link" data-settings>Настроить инструменты</button></div>`:clearState()
    const showGrowth=canShowGrowth()
    const urgentContent=homeList(list).slice(0,homeTaskLimit()).map(items=>row(items)).join('')+notice
    host.innerHTML=(urgentContent||(showGrowth?'':noResults))+(showGrowth?growthRows():'')
    host.querySelectorAll('.tv-row[data-group]').forEach(el=>{
      const old=previous.get(el.dataset.group)
      if(old&&old.innerHTML===el.innerHTML&&shown.has(old))shown.add(el)
      else impressions.observe(el)
    })
    updatePendingRow()
  }
  // Показываем результат на той поверхности, куда вернулся пользователь.
  let transition
  function revealResult(container=host){
    if(!transition)return
    const {before,group}=transition
    const prior=container===host?homeList(before):filtered(before)
    const previous=prior.map(([f])=>groupId(f))
    const index=previous.indexOf(group),items=prior[index]
    transition=null
    if(!host?.isConnected)return
    render()
    if(!container||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const rows=[...container.querySelectorAll('.tv-row[data-group]')]
    const updated=rows.find(el=>el.dataset.group===group)
    const timing={duration:460,easing:'cubic-bezier(.22,.7,.25,1)'}
    if(updated){
      updated.querySelector('.tv-copy').animate([{opacity:.4},{opacity:1}],timing)
      return
    }
    if(index<0||(container===host&&index>=homeTaskLimit()))return
    const slot=document.createElement('div')
    slot.inert=true
    slot.setAttribute('aria-hidden','true')
    slot.style.overflow='hidden'
    slot.innerHTML=row(items)
    const removed=slot.firstElementChild
    removed.querySelector('.tv-action').textContent='Готово'
    removed.querySelector('.tv-action').style.setProperty('color','#24804d','important')
    const clear=container.querySelector('.tv-clear')
    if(clear){
      clear.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1}],timing)
      clear.before(slot)
      slot.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden'
      removed.animate([{opacity:1},{opacity:0,transform:'translateY(-5px)'}],{duration:240}).onfinish=()=>slot.remove()
      return
    }
    container.insertBefore(slot,rows[index]||container.querySelector('.tv-error,[data-growth],details,[data-all]'))
    if(container!==host)dialog.scrollTop=Math.max(0,slot.offsetTop-dialog.querySelector('.tv-head').offsetHeight-24)
    const height=slot.offsetHeight+(container===host?4:0)
    const incoming=rows.find(el=>!previous.slice(0,homeTaskLimit()).includes(el.dataset.group))
    if(incoming&&container===host){
      incoming.style.overflow='hidden'
      incoming.animate([{height:'0px',opacity:0,paddingBlock:'0px'},
        {height:incoming.offsetHeight+'px',opacity:1,paddingBlock:getComputedStyle(incoming).paddingBlock}],timing)
        .onfinish=()=>incoming.style.removeProperty('overflow')
    }
    removed.animate([{opacity:1},{opacity:0,transform:'translateY(-5px)'}],
      {duration:250,easing:'ease-in',fill:'forwards'})
    const collapse=slot.animate([{height:height+'px'},{height:height+'px',offset:.27},{height:'0px'}],
      {...timing,fill:'forwards'})
    collapse.onfinish=()=>{
      slot.remove()
    }
  }
  function panel(name,body,back=true,toolbar=""){
    dialog.classList.toggle("tv-list",view==="all")
    if(!dialog.open)origin=document.activeElement?.dataset.group
    dialog.querySelectorAll('.tv-row').forEach(el=>impressions.unobserve(el))
    dialog.innerHTML=`<div class="tv-head"><div>${back?'<button class="rs-link" data-all>‹ К рекомендациям</button>':''}<h2 id="tv-title">${name}</h2></div><button class="tv-close rs-x" aria-label="Закрыть" data-close>×</button>${toolbar}</div>${body}`
    if(!dialog.open)dialog.showModal()
    dialog.querySelectorAll('.tv-row').forEach(el=>impressions.observe(el))
    dialog.scrollTop=0
    dialog.querySelector('input:not([type=checkbox]),.tv-close')?.focus({preventScroll:true})
  }
  function channelSwitch(c,checked){
    return `<label class="tv-switch">${c}<span class="tv-toggle"><input role="switch" type="checkbox" value="${c}" ${checked?'checked':''}><span aria-hidden="true"></span></span></label>`
  }
  function connectRow(tool){
    if(channels.includes(tool))return ''
    const ads=tool===outdoor, name=ads?'наружную рекламу':influence
    const icon=ads?'<path d="M3 5h18v12H3zM8 21h8m-4-4v4"/><path d="m7 13 3-3 2 2 3-4 2 2"/>':'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 8 5 4-5 4z"/>'
    return `<div class="tv-connect" data-tool-name="${tool}">
      <article class="tv-tool-card ${ads?'tv-tool-outdoor':'tv-tool-influence'}">
        <span class="tv-tool-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg></span>
        <div class="tv-tool-copy"><h4>${tool}</h4><p>${ads?'Покажите товары на городских экранах и в пунктах выдачи.':'Пусть блогеры покажут ваш товар в деле.'}</p></div>
        <button type="button" class="tv-connect-action" aria-label="Подключить ${name}" data-connect>Подключить</button>
      </article></div>`
  }
  function connect(button){
    const box=button.closest('.tv-connect')
    const tool=box.dataset.toolName
    if(!optionalTools.includes(tool)||channels.includes(tool))return
    if(button.hasAttribute('data-connect')){
      box.innerHTML=`<div class="tv-confirm"><b>Подключить ${tool===outdoor?'наружную рекламу':influence}?</b>
        <p>Рекомендации появятся на главной и в полном списке. Подключение действует только в демо.</p>
        <div><button type="button" class="rs-btn" data-cancel>Отмена</button>
        <button type="button" class="rs-btn p" data-confirm>Подключить в демо</button></div></div>`
      box.querySelector('[data-confirm]').focus()
      return
    }
    if(button.hasAttribute('data-cancel')){
      const parent=box.parentElement
      box.outerHTML=connectRow(tool)
      parent.querySelector(`[data-tool-name="${tool}"] [data-connect]`)?.focus()
      return
    }
    if(!button.hasAttribute('data-confirm'))return
    channels.push(tool)
    selectedChannels.push(tool)
    try{
      localStorage.setItem(connectionKey,JSON.stringify(optionalTools.filter(c=>channels.includes(c))))
      localStorage.setItem(preferenceKey,JSON.stringify(selectedChannels))
    }catch{}
    render()
    const message=tool===outdoor?'Наружная реклама подключена в демо.':'Инфлюенс подключён в демо. Пока нет рекомендаций.'
    const form=box.closest('form'), enabled=form.querySelector('.tv-enabled'), group=box.closest('.tv-connect-group')
    enabled.querySelector('.tv-connected')?.remove()
    enabled.insertAdjacentHTML('beforeend',channelSwitch(tool,true)+`<div role="status" class="tv-connected">${message}</div>`)
    box.remove()
    if(group&&!group.querySelector('.tv-connect'))group.remove()
    form.dispatchEvent(new Event('change'))
    Array.from(enabled.querySelectorAll('input')).find(input=>input.value===tool)?.focus()
  }
  function settings(){
    if(pending)return progress()
    view='settings'
    panel('Инструменты на главной',`<form class="tv-settings"><div class="tv-body">
      <p role="status">Если скрыть инструмент на главной, его события, включая критичные, останутся во «Всех рекомендациях».</p>
      <div class="tv-enabled">${channels.map(c=>channelSwitch(c,selectedChannels.includes(c))).join('')}</div>
      ${optionalTools.some(c=>!channels.includes(c))?`<section class="tv-connect-group" aria-labelledby="tv-connect-title"><h3 class="tv-connect-title" id="tv-connect-title">Ещё инструменты</h3><div class="tv-connect-cards">${optionalTools.map(connectRow).join('')}</div></section>`:''}</div>
      <div class="tv-foot"><button type="button" class="rs-btn" data-close>Отмена</button><button class="rs-btn p">Сохранить</button></div></form>`,false)
    const form=dialog.querySelector('form')
    const hint=form.querySelector('p')
    const defaultHint=hint.textContent
    form.onchange=()=>{
      hint.textContent=form.querySelector('input:checked')?defaultHint:
        'Вы выключили все инструменты. После сохранения на главной снова появятся рекомендации по всем подключённым инструментам.'
    }
    form.onsubmit=e=>{
      e.preventDefault()
      const checked=[...form.querySelectorAll('input:checked')].map(el=>el.value)
      selectedChannels=checked.length?checked:channels.slice()
      try{localStorage.setItem(preferenceKey,JSON.stringify(selectedChannels))}catch{}
      render()
      dialog.close()
    }
  }
  function all(focus){
    const opening=view!=='all'||!dialog.open
    view='all'
    const list=groups(),matches=filtered(list)
    const subset=list.filter(([f])=>toolsFilter.includes(f.channel))
    const growthCount=visual==='growth'&&toolsFilter.includes(promo)?growthOffers.length:0
    if(opening)log('open_all',list.flat())
    const filters=[['all','Все'],['urgent','Критичные'],['risk','Риски'],['check','Диагностика']]
    if(visual==='growth')filters.push(['growth','Для роста'])
    const growthOnly=severity==='growth'
    const controls=visual==='base'?'':`<div class="tv-filters">
      <details class="tv-tools">
        <summary><span>${toolsFilter.length===channels.length?'Все инструменты':toolsFilter.length===1?toolsFilter[0]:toolsFilter.length?'Инструменты · '+toolsFilter.length:'Выберите инструменты'}</span>${chevron}</summary>
        <div role="group" aria-label="Инструменты">
          <label><input type="checkbox" data-tool="all" ${toolsFilter.length===channels.length?'checked':''}>Все инструменты</label>
          ${channels.map((c,i)=>`<label><input type="checkbox" data-tool="${i}" value="${c}" ${toolsFilter.includes(c)?'checked':''}>${c}</label>`).join('')}
        </div>
      </details>
      <div role="group" aria-label="Тип рекомендаций">${filters.map(([id,label])=>{
        let count=subset.filter(([f])=>level(f)===id).length
        if(id==='all')count=subset.length+growthCount
        if(id==='growth')count=growthCount
        return `<button data-severity="${id}" aria-pressed="${severity===id}">${label} ${count}</button>`
      }).join('')}</div>
    </div>`
    const content=matches.map(items=>row(items,true)).join('')+
      (growthCount&&(severity==='all'||growthOnly)?growthRows():'')
    const noMatches=controls&&!toolsFilter.length?'<div class="tv-clear">Выберите хотя бы один инструмент</div>':
      growthOnly?`<div class="tv-clear">${growthOffers.length?'Нет предложений для роста по выбранным инструментам':'Все предложения для роста применены'}</div>`:
      list.length||growthCount?'<div class="tv-clear">Нет рекомендаций по этим фильтрам</div>':failure?'':clearState()
    panel('Все рекомендации',`<div class="tv-body">${content||noMatches}${growthOnly?'':error()}</div>`,false,controls)
    if(controls){
      const menu=dialog.querySelector('.tv-tools')
      menu.open=focus?.startsWith('[data-tool')||false
      menu.querySelector('[data-tool="all"]').indeterminate=toolsFilter.length>0&&toolsFilter.length<channels.length
      menu.onchange=({target})=>{
        toolsFilter=target.dataset.tool==='all'?(target.checked?channels.slice():[]):
          [...menu.querySelectorAll('input:checked:not([data-tool="all"])')].map(input=>input.value)
        all(`[data-tool="${target.dataset.tool}"]`)
      }
      menu.onkeydown=e=>{
        if(e.key==='Escape'&&menu.open){
          e.preventDefault()
          menu.open=false
          menu.querySelector('summary').focus()
        }
      }
      menu.onfocusout=e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false}
    }
    if(focus)dialog.querySelector(focus)?.focus({preventScroll:true})
    revealResult(dialog.querySelector('.tv-body'))
  }
  function stale(){
    view='stale'
    panel('Рекомендация больше не актуальна','<div class="tv-body">Данные обновились. Проверьте оставшиеся рекомендации.</div>')
    render()
  }
  // Демо за последние 7 дней активного продвижения. Ключ — ID кампании, независимо от порядка выбора.
  const campaignResults={
    751200:{spend:4850,orders:32,total:128000},
    751201:{spend:7200,orders:14,total:82600},
    751202:{spend:3100,orders:5,total:11500},
    751270:{spend:1950,orders:19,total:24700}
  }
  function budgetCard(x,multi){
    const tag=multi?'label':'div'
    const result=campaignResults[x.id]
    return `<${tag} class="tv-object tv-budget-card">
      <span class="tv-budget-item">
        ${multi?`<input type="checkbox" aria-label="${x.name}, ID ${x.id}" value="${x.id}" checked>`:''}
        ${thumbnail([x])}
        <span class="tv-copy">
          <b title="ID ${x.id}">${x.name}</b>
          ${result?`<span class="tv-metrics">
            <span title="Доля рекламных расходов от суммы заказов">ДРР ${result.total>0?(100*result.spend/result.total).toLocaleString('ru-RU',{maximumFractionDigits:1})+' %':'—'}</span>
            <span>Заказы ${result.orders}</span>
          </span>`:'<small>Нет данных за этот период</small>'}
        </span>
      </span>
    </${tag}>`
  }
  function openGroup(id,targetId){
    const group=groups().find(([f])=>groupId(f)===id)
    const items=targetId?group?.filter(f=>f.id===Number(targetId)):group
    const key=items?.[0].key
    if(!items?.length)return stale()
    const fromList=dialog.open&&view==='all'
    view=id
    log('open',items)
    const f=items[0], multi=items.length>1, budget=['budget','low'].includes(key)
    const cta={cap:'Сохранить лимит',traffic:'Изменить ставки',reject:'Отправить на модерацию',limit:'Сохранить лимит',flight:'Согласовать флайт',pay:'Оплатить 54 000 ₽'}[key]||f.action
    const minimum=['limit','cap'].includes(key)?2001:key==='traffic'?150:1
    const objectTag=multi?'label':'div'
    panel(budget?'Пополнение бюджета':title(items),`<form${budget?' class="tv-budget"':''}><div class="tv-body">
      ${budget?'<div class="tv-period">За последние 7 дней продвижения</div>':`<p>${f.channel} · ${statusFor(f)}</p>`}
      ${items.map(x=>budget?budgetCard(x,multi):`<${objectTag} class="tv-object">${multi?`<input type="checkbox" value="${x.id}" checked>`:''}${thumbnail([x])}<span class="tv-copy"><b>${x.name}</b><small>ID ${x.id} · Подтверждено · ${confirmedAt(x.observed)}</small>${x.info}</span></${objectTag}>`).join('')}
      ${multi&&!budget?'<p><button class="rs-link" type="button" data-selected>Показать отмеченные</button></p>':''}
      ${f.label?`<label>${f.label}<input required type="${typeof f.value==='number'?'number':'text'}" min="${minimum}" value="${f.value}"></label>`:''}
      ${budget?'':'<small>Демо · Действие не изменит реальные кампании</small>'}</div>
      <div class="tv-foot"><div aria-live="polite"></div><button class="tv-submit rs-btn p"></button></div></form>`,!budget||fromList)
    const form=dialog.querySelector('form'), submit=form.querySelector('.tv-submit'), field=form.querySelector('input:not([type=checkbox])')
    const checks=[...form.querySelectorAll('[type=checkbox]')]
    const selected=()=>!multi?items:items.filter((x,i)=>checks[i].checked)
    let only=false
    function update(){
      if(field?.type==='number')field.setCustomValidity('')
      const chosen=selected(), n=chosen.length
      if(multi&&!budget){
        if(!n)only=false
        const filter=form.querySelector('[data-selected]')
        filter.disabled=!n
        filter.textContent=only?'Показать все кампании':'Показать отмеченные'
      }
      if(!budget)checks.forEach(c=>c.closest('.tv-object').hidden=only&&!c.checked)
      submit.disabled=!n
      submit.textContent=budget&&multi?(n===items.length?'Пополнить всё':'Пополнить выбранные'):cta
      const summary=submit.previousElementSibling
      summary.textContent=budget&&multi&&n===1?chosen[0].name:multi?'Выбрано '+n+' из '+items.length:''
      if(budget&&field.validity.valid&&n){
        const total=document.createElement('strong')
        total.textContent='Итого '+money(n*Number(field.value))
        summary.append(total)
      }
      if(key==='reject')field.setCustomValidity(!field.value.trim()||/лучшие/i.test(field.value)?'Уберите слово «лучшие» и укажите новый заголовок':'')
    }
    form.oninput=update
    if(multi&&!budget)form.querySelector('[data-selected]').onclick=e=>{
      only=!only
      update()
    }
    update()
    log('action_available',items)
    form.onsubmit=e=>{
      e.preventDefault()
      const chosen=selected()
      if(pending||!chosen.length)return
      if(field?.type==='number'&&!Number.isSafeInteger(field.valueAsNumber*chosen.length)){
        field.setCustomValidity('Укажите меньшую сумму')
        field.reportValidity()
        return
      }
      const current=groups().flat()
      if(!chosen.every(x=>current.includes(x)))return stale()
      startOperation(chosen,field?.value)
    }
    if(mode==='stale'&&key==='budget'&&!budgetFact.done){
      setTimeout(()=>{
        if(!pending&&view===id&&dialog.open&&dialog.contains(form)){
          items.forEach(item=>item.done=true)
          log('resolved',items,{source:'external'})
          stale()
        }
      },3500)
    }
  }
  function updatePendingRow(){
    if(!host?.isConnected||!pending)return
    const button=[...host.querySelectorAll('.tv-row')].find(row=>row.dataset.group===pending.group)
    if(button)button.querySelector('.tv-action').textContent='Проверяем статус…'
  }
  function progress(){
    view='pending'
    panel('Проверяем статус','<div class="tv-body" role="status">'+pending.message+'</div>',false)
  }
  let partialDemo=mode==='partial'
  function startOperation(chosen,value){
    const key=chosen[0].key
    const before=groups()
    const group=groupId(chosen[0])

    const operationId=crypto.randomUUID()
    pending={group:groupId(chosen[0]),message:'Ждём подтверждения операции…'}
    updatePendingRow()
    log('operation',chosen,{operationId})
    progress()
    setTimeout(()=>{
      const available=groups().flat()
      const current=chosen.filter(f=>available.includes(f))
      const failed=partialDemo&&key==='budget'&&current.length>1?current.splice(-1):[]
      if(failed.length){partialDemo=false;log('operation_failed',failed,{operationId})}
      if(!current.length){pending=null;if(dialog.open)stale();else render();return}
      current.forEach(f=>f.done=true)
      log('resolved',current,{operationId})
      const budget=['budget','low'].includes(key)
      const heading=budget?'Бюджет пополнен':({
        reject:'Баннер отправлен на модерацию',traffic:'Ставки изменены',limit:'Лимит изменён',
        cap:'Лимит увеличен',reserve:'Бронь подтверждена',flight:'Флайт согласован',
        pay:'Размещение оплачено',creative:'Материал согласован'
      })[key]
      const info=budget?'Сумма пополнения '+money(Number(value)*current.length):
        ['limit','cap'].includes(key)?'Дневной лимит '+money(Number(value)):
        key==='traffic'?'Ставка CPM '+money(Number(value)):''
      const finish=()=>{
        pending=null
        transition={before,group}
        if(!dialog.open)revealResult()
        const remaining=groups().flat()
        const blocked=current.filter(f=>remaining.some(g=>objectId(g)===objectId(f)&&isStop(g)))
        const restored=current.filter(f=>isStop(f)&&!blocked.includes(f))
        if(restored.length)log('restored',restored,{operationId})
        if(!dialog.open)return
        view='done'
        const names=list=>list.map(x=>x.name).join(', ')
        const blocker=remaining.find(g=>blocked.some(f=>objectId(g)===objectId(f)))
        panel(failed.length?'Бюджет пополнен частично':heading,`<div class="tv-body" role="status">
          <p>${info?info+' · ':''}${names(current)}</p>
          ${restored.length?`<p>Показы возобновлены · ${names(restored)}</p>`:''}
          ${blocked.length?`<p>Показы не возобновились · ${names(blocked)}. Исчерпан дневной лимит.</p>
            <p><button class="rs-link" data-group="${groupId(blocker)}" data-object="${blocker.id}">Настроить лимит</button></p>`:''}
          ${failed.length?`<p>Не удалось пополнить · ${names(failed)}. Деньги не списаны.</p>
            <p><button class="rs-link" data-group="${groupId(failed[0])}">Проверить оставшиеся кампании</button></p>`:''}
          <small>Демо · Реальные кампании не изменились</small>
          <button class="tv-submit rs-btn p" data-close>Готово</button></div>`)
      }
      if(!isStop(current[0]))return finish()
      pending.message=heading+'. Проверяем, возобновились ли показы…'
      if(dialog.open)progress()
      setTimeout(finish,1100)
    },1200)
  }
  function click(e){
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-close'))return dialog.close()
    if(pending)return progress()
    if(b.dataset.growth){
      const key=b.dataset.growth
      const fromList=dialog.open
      const open=()=>window.wbOpenCreate?.(key,applied=>{
        if(applied){
          growthOffers=growthOffers.filter(offer=>offer.key!==key)
          render()
        }
        if(fromList&&host?.isConnected&&visual==='growth')all('[data-severity="'+severity+'"]')
      })
      if(fromList){
        dialog.addEventListener('close',open,{once:true})
        dialog.close()
      }else open()
      return
    }
    if(b.matches('[data-connect],[data-confirm],[data-cancel]'))return connect(b)
    if(b.hasAttribute('data-settings'))return settings()
    if(b.dataset.severity){severity=b.dataset.severity;return all('[data-severity="'+severity+'"]')}
    if(b.hasAttribute('data-refresh')){failure=false;render();if(dialog.open)all()}
    if(b.hasAttribute('data-all'))all()
    if(b.dataset.group){
      if(transition){transition=null;render()}
      openGroup(b.dataset.group,b.dataset.object)
    }
  }
  dialog.onclick=click
  dialog.onclose=()=>{
    revealResult()
    if(!host?.isConnected)return
    const rows=[...host.querySelectorAll(':scope > .tv-row')]
    if(view==='settings')return host.closest('section').querySelector('.tv-gear').focus({preventScroll:true})
    const target=rows.find(el=>el.dataset.group===origin)||host.closest('section').querySelector('.wb-allbtn')
    target?.focus({preventScroll:true})
  }
  const variants={base:'Исходный',mono:'Финальный',growth:'С ростом'}
  const archive={tags:'Теги',lines:'3 строки'}
  const requested=new URLSearchParams(location.search).get('visual')
  let visual=Object.hasOwn(variants,requested)||Object.hasOwn(archive,requested)?requested:'mono'
  const previewParam=new URLSearchParams(location.search).get('previews')
  let showPreviews=archive[visual]?previewParam==='on':previewParam!=='off'
  function syncPreviews(url){
    if(showPreviews===!archive[visual])url.searchParams.delete('previews')
    else url.searchParams.set('previews',showPreviews?'on':'off')
  }
  let picker
  document.addEventListener('pointerdown',e=>{
    const tools=dialog.querySelector('.tv-tools[open]')
    if(tools&&!tools.contains(e.target))tools.open=false
    const menu=picker?.querySelector('.tv-archive[open]')
    if(menu&&!menu.contains(e.target))menu.open=false
  })
  function addSwitcher(section){
    picker?.remove()
    picker=document.createElement('div')
    picker.className='tv-picker font-als'
    picker.setAttribute('role','group')
    picker.setAttribute('aria-labelledby','tv-picker-title')
    picker.innerHTML='<span id="tv-picker-title">Требует внимания</span>'+Object.entries(variants).map(([id,label])=>
      `<button type="button" data-visual="${id}">${label}</button>`).join('')
    picker.insertAdjacentHTML('beforeend','<button type="button" data-visual="empty">Нет рекомендаций</button>')
    picker.insertAdjacentHTML('beforeend',`<label class="tv-preview-control">Превью<span class="tv-toggle"><input type="checkbox" role="switch"><span aria-hidden="true"></span></span></label>`)
    picker.insertAdjacentHTML('beforeend',`<details class="tv-archive">
      <summary><span>Архив</span>${chevron}</summary>
      <div>${Object.entries(archive).map(([id,label])=>
        `<button type="button" data-visual="${id}">${label}</button>`).join('')}</div>
    </details>`)
    const menu=picker.querySelector('.tv-archive')
    const trigger=menu.querySelector('summary')
    menu.onkeydown=e=>{
      if(e.key==='Escape'&&menu.open){
        e.preventDefault()
        menu.open=false
        trigger.focus()
      }
    }
    menu.onfocusout=e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false}
    const toggle=picker.querySelector('input')
    toggle.onchange=()=>{
      showPreviews=toggle.checked
      const url=new URL(location.href)
      syncPreviews(url)
      history.replaceState(history.state,'',url)
      render()
    }
    function select(id){
      const archived=archive[id]&&!empty
      trigger.querySelector('span').textContent=archived?'Архив · '+archive[id]:'Архив'
      menu.classList.toggle('is-active',!!archived)
      menu.open=false
      toggle.disabled=id==='base'||empty
      toggle.checked=!toggle.disabled&&showPreviews
      visual=id
      section.querySelector('.tv-gear').hidden=id==='base'
      toolsFilter=channels.slice()
      severity='all'
      section.dataset.tvStyle=dialog.dataset.tvStyle=id
      for(const button of picker.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.visual===(empty?'empty':id)))
    }
    picker.onclick=e=>{
      if(!e.target.dataset.visual)return
      const next=e.target.dataset.visual
      const wasEmpty=empty,priorVisual=visual,priorPreviews=showPreviews
      empty=next==='empty'
      if(empty)failure=false
      if(archive[next])showPreviews=false
      if((next==='mono'||next==='growth')&&(wasEmpty||priorVisual!==next))showPreviews=true
      select(empty?visual:next)
      if(archive[next])trigger.focus({preventScroll:true})
      if(wasEmpty!==empty||priorVisual!==visual||priorPreviews!==showPreviews)render()
      const url=new URL(location.href)
      if(empty)url.searchParams.set('attention','empty')
      else if(wasEmpty)url.searchParams.delete('attention')
      syncPreviews(url)
      url.searchParams.set('visual',visual)
      history.replaceState(history.state,'',url)
    }
    document.body.append(picker)
    select(visual)
  }
  function mount(){
    const section=document.getElementById('attention-title')?.closest('section')
    if(!section){picker?.remove();if(dialog.open)dialog.close();return}
    if(section.contains(host||null))return
    const header=section.firstElementChild
    header.classList.add('wb-allhd','tv-header')
    const gear=document.createElement('button')
    gear.type='button'
    gear.className='tv-gear'
    gear.title='Настроить инструменты'
    gear.setAttribute('aria-label',gear.title)
    gear.setAttribute('aria-haspopup','dialog')
    gear.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></svg>'
    gear.onclick=e=>{e.stopPropagation();settings()}
    header.querySelector('h2').after(gear)
    const button=document.createElement('button')
    button.type='button'
    button.className='tv-all wb-allbtn wbc-all font-als'
    button.setAttribute('aria-haspopup','dialog')
    button.innerHTML='<span></span>'+chevron
    button.onclick=e=>{
      e.stopPropagation()
      if(pending)progress()
      else {toolsFilter=channels.slice();severity='all';all()}
    }
    header.append(button)
    addSwitcher(section)
    host=section.children[1]
    host.className='tv font-als'
    host.onclick=click
    render()
  }
  new MutationObserver(mount).observe(document.getElementById('root'),{childList:true,subtree:true})
  mount()
  for(const expiry of new Set(facts.map(f=>Math.min(f.deadline,f.expires)))){
    setTimeout(()=>{
      render()
      if(dialog.open&&!pending){
        if(view==='all')all()
        else if(!['done','stale','settings'].includes(view)&&!groups().some(([f])=>groupId(f)===view))stale()
      }
    },expiry-now+20)
  }
})()
