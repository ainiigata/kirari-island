(() => {
  'use strict';
  const paths = {
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-2.8 6.2-6.2 2.8 2.8-6.2z"/>',
    book:'<path d="M4 4.5h12a3 3 0 0 1 3 3v12H6a3 3 0 0 1-3-3v-10a2 2 0 0 1 2-2z"/><path d="M3 17.5a2 2 0 0 1 2-2h14M9.2 8.8l1.3.1.6-1.2.6 1.2 1.4.2-1 .9.2 1.4-1.2-.7-1.2.7.2-1.4z"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    play:'<path fill="currentColor" stroke="none" d="M6 3.8a1.6 1.6 0 0 1 2.4-1.3l13.1 8.1a1.6 1.6 0 0 1 0 2.8L8.4 21.5A1.6 1.6 0 0 1 6 20.2z"/>',
    sun:'<circle fill="#ffd672" cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    sparkle:'<path fill="#ffd26a" d="m10 2 2.1 6.2L18 11l-5.9 2.6L10 20l-2.2-6.4L2 11l5.8-2.8z"/><path fill="#ffe4a3" d="m19 12 1.1 3.2 3.1 1.4-3.1 1.4L19 21.3l-1-3.3-3.2-1.4 3.2-1.4z" stroke-width="1.4"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18m-13 5 2.1 2L15 14"/>',
    star:'<path d="m12 2.5 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" fill="#f4cf73"/>',
    check:'<path d="m5 12 4 4L19 7"/>',
    home:'<path d="m3 11 9-8 9 8m-15-2v11h12V9m-8 11v-7h4v7"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    replay:'<path d="M4 10a8 8 0 1 1 1.3 7M4 4v6h6"/>'
  };
  const paintIcons = root => root.querySelectorAll('i[data-icon]').forEach(el => {
    el.setAttribute('aria-hidden','true');
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(paths[el.dataset.icon] || '')+'</svg>';
  });
  const asset = name => window.ISLAND_IMAGES?.[name] || 'assets/'+name;
  const icon = name => '<i data-icon="'+name+'" aria-hidden="true"></i>';
  const scenes = [
    ['kana','ひらがな','おはなの ことばあそび'],
    ['number','かず','かいがらを かぞえよう'],
    ['shape','いろ・かたち','つみきの おしろ'],
    ['memory','ものおぼえ','たからばこを のぞこう']
  ];
  const records = window.IslandRecords;
  const main = document.querySelector('#main');
  const gate = document.querySelector('#parent-gate');
  let screen = 'home', gameControl = null, soundContext, gateAnswer, noticeTimer;
  let reward, rewardCategory, utterance = null;
  let chestTimer;
  let effectBus;
  const chimes = {
    tap: [[698.5,0,.085,.035]],
    correct: [[784,0,.23,.048],[988,.09,.25,.042],[1318,.19,.30,.038]],
    complete: [[523,0,.23,.040],[659,.07,.23,.041],[784,.14,.27,.041],[1047,.24,.32,.049],[1319,.32,.34,.032]],
    reveal: [[587,0,.18,.033],[740,.07,.18,.035],[880,.14,.21,.036],[1175,.24,.30,.046],[1480,.31,.36,.032]]
  };

  function stopVoice(){
    if (window.IslandVoice) window.IslandVoice.stop();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    utterance = null;
  }
  function showNotice(message){
    let el = document.querySelector('.island-notice');
    if (!el) { el = document.createElement('aside'); el.className='island-notice';el.setAttribute('role','status');document.body.append(el); }
    el.textContent = message; clearTimeout(noticeTimer);
    noticeTimer = setTimeout(()=>el.remove(),3200);
  }
  function speak(text){
    stopVoice();
    if(!records.getSettings().sound) return;
    const fallback=()=>{
      if(!records.getSettings().sound) return;
      if(!('speechSynthesis' in window)){showNotice('この端末で音声を再生できませんでした。');return;}
      utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP'; utterance.rate = .87; utterance.pitch=1.1;
      const voices = speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ja'));
      const preferred = voices.find(v=>v.localService) || voices[0]; if(preferred) utterance.voice=preferred;
      speechSynthesis.speak(utterance);
    };
    if(window.IslandVoice?.play(text,fallback)) return;
    fallback();
  }
  function unlockAudio(){
    if(!records.getSettings().sound) return;
    try{
      const Context=window.AudioContext || window.webkitAudioContext;
      if(!soundContext && Context) soundContext=new Context();
      if(soundContext?.state==='suspended') soundContext.resume().catch(()=>{});
    }catch{}
  }
  function sfx(kind){
    if(!records.getSettings().sound) return;
    unlockAudio(); if(!soundContext || soundContext.state==='closed') return;
    if(!effectBus){
      effectBus=soundContext.createGain();effectBus.connect(soundContext.destination);
    }
    effectBus.gain.value=1;
    const now=soundContext.currentTime;
    for(const [frequency,offset,decay,volume] of chimes[kind] || chimes.tap){
      const start=now+offset;
      // A short overtone gives each little bell a struck, glockenspiel-like onset.
      for(const [ratio,tail,level] of [[1,decay,volume],[2.74,decay*.37,volume*.18]]){
        const tone=soundContext.createOscillator(), envelope=soundContext.createGain();
        tone.type='sine';tone.frequency.value=frequency*ratio;
        envelope.gain.setValueAtTime(.0001,start);
        envelope.gain.exponentialRampToValueAtTime(level,start+.009);
        envelope.gain.exponentialRampToValueAtTime(.0001,start+tail);
        tone.connect(envelope);envelope.connect(effectBus);
        tone.start(start);tone.stop(start+tail+.015);
        tone.onended=()=>{tone.disconnect();envelope.disconnect();};
      }
    }
  }
  function quietEffects(){
    if(effectBus){effectBus.disconnect();effectBus=null;}
  }
  function settingsUi(){
    const s=records.getSettings(), b=document.querySelector('#sound-toggle');
    b.setAttribute('aria-pressed',String(s.sound)); b.setAttribute('aria-label',s.sound?'音をオフにする':'音をオンにする');
    b.querySelector('i').dataset.icon=s.sound?'sound':'mute';paintIcons(b);
    document.documentElement.dataset.motion=s.motion?'on':'off';
    if(!s.sound){stopVoice();quietEffects();}
  }
  function navigate(next,{push=true}={}){
    if(gameControl?.destroy) gameControl.destroy();
    clearTimeout(chestTimer);quietEffects();
    gameControl=null; stopVoice(); screen=next;
    if(push && location.hash!=='#'+next){
      try{history.pushState(null,'','#'+next);}catch{}
    }
    for(const t of document.querySelectorAll('.head-tab')){
      const selected=t.dataset.go===next;t.classList.toggle('selected',selected);
      if(selected)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
    }
    document.body.dataset.screen=next;
    document.querySelector('.island-tabs').hidden=next==='game';
    document.querySelector('#open-parents').hidden=next==='game';
    main.className=''; main.replaceChildren();
    window.scrollTo(0,0);main.focus({preventScroll:true});
  }
  function home(options){
    navigate('home',options);main.className='island-home';
    const summary=records.getSummary(),today=(new Date().getDay()+6)%7;
    const week=['月','火','水','木','金','土','日'].map((day,i)=>{
      const done=summary.week[i];return '<span class="weekday '+(done?'done ':'')+(i===today?'is-today':'')+'" aria-label="'+day+'曜日'+(i===today?'、今日':'')+(done?'、遊んだ':'')+'"><span>'+day+'</span><span class="day-mark">'+(done?icon('star'):'')+'</span></span>';
    }).join('');
    const cards=scenes.map(([key,title,sub])=>'<button type="button" class="place-card" data-game="'+key+'"><span class="place-image"><img src="'+asset(key+'.webp')+'" alt="" width="627" height="627"></span><span class="place-label"><span><strong>'+title+'</strong><small>'+sub+'</small></span><span class="card-play">'+icon('play')+'</span></span></button>').join('');
    main.innerHTML='<section class="voyage" aria-labelledby="voyage-title"><div class="voyage-copy"><span class="day-pill">'+icon('sun')+'まいにち 3もん</span><h1 id="voyage-title">きょうの ぼうけん</h1><p>ふねに のって、まなびの うみへ！</p><button type="button" class="ocean-button" data-game="daily">'+icon('play')+'ぼうけんに でる</button></div><button type="button" class="hero-audio" data-guide="hero" aria-label="ぼうけんの案内を聞く">'+icon('sound')+'</button></section>'+
      '<section aria-labelledby="play-title"><div class="section-line"><h2 id="play-title">'+icon('sparkle')+'あそびを えらぼう</h2><button type="button" class="section-audio" data-guide="activities">'+icon('sound')+'こえで きく</button></div><div class="activity-grid">'+cards+'</div></section>'+
      '<section class="week-strip" aria-label="今週の記録"><div class="week-title">'+icon('calendar')+'<div><h2>こんしゅうの あしあと</h2><p>あそんだ ひに ほしが つくよ</p></div></div><div class="week-days">'+week+'</div><button type="button" class="week-book" data-go="book">'+icon('star')+'シール <b>'+summary.stickerCount+'</b> まい</button></section>';
    paintIcons(main);
  }
  function launch(category,options){
    navigate('game',options);main.className='game-area';
    const id=records.begin(category);let count=0,sticker=null,finished=false;
    gameControl=IslandGames.start({category,age:records.getSettings().age,container:main,speak,sfx,onExit:()=>home(),
      onAnswer(info){records.answer(id,info);count++;if(count===3) sticker=records.finish(id);},
      onComplete(){if(finished)return;finished=true; reward=sticker || records.finish(id);rewardCategory=category;showReward();}
    });
  }
  function showReward(){
    navigate('reward');main.className='reward-home';
    const sticker=records.getSticker(reward);
    const name=sticker?.name || 'うみの シール';
    const card=document.createElement('section');card.className='reward-card';
    card.setAttribute('aria-labelledby','treasure-heading');
    card.innerHTML=
      '<img class="reward-backdrop" alt="">'+
      '<div class="reward-festival">'+
        '<h1 id="treasure-heading">'+icon('sparkle')+'シール みつけた！'+icon('sparkle')+'</h1>'+
        '<button type="button" class="reward-chest" aria-label="もういちど たからばこを あける">'+
          '<span class="reward-aura" aria-hidden="true"></span>'+
          '<img class="chest-open" alt=""><img class="chest-closed" alt="">'+
          '<span class="reward-sticker"><img alt=""></span>'+
          '<span class="reward-sparks" aria-hidden="true"></span>'+
          '<span class="reward-replay">'+icon('replay')+'</span>'+
        '</button>'+
        '<p class="reward-name"></p>'+
      '</div>'+
      '<div class="reward-footer"><div class="reward-actions">'+
        '<button class="ocean-button" type="button" data-go="book">'+icon('book')+'シールちょう</button>'+
        '<button class="plain-button" type="button" data-go="home">'+icon('home')+'おしまい</button>'+
      '</div><p class="offline-play"></p></div>';
    const chest=card.querySelector('.reward-chest');
    card.querySelector('.reward-backdrop').src=asset('stage-memory.webp');
    card.querySelector('.chest-closed').src=asset('treasure-closed.webp');
    card.querySelector('.chest-open').src=asset('treasure-open.webp');
    card.querySelector('.reward-sticker img').src=asset((sticker?.id || 'sea-shell')+'.webp');
    card.querySelector('.reward-name').textContent=name;
    const sparks=card.querySelector('.reward-sparks');
    for(const [i,angle] of [-166,-145,-124,-103,-81,-60,-39,-17,5].entries()){
      const spark=document.createElement('i');
      const distance=i%2 ? 74 : 95;
      spark.style.setProperty('--spark-x',(Math.cos(angle*Math.PI/180)*distance).toFixed(1)+'%');
      spark.style.setProperty('--spark-y',(Math.sin(angle*Math.PI/180)*distance).toFixed(1)+'%');
      spark.style.setProperty('--spark-tilt',angle+'deg');sparks.append(spark);
    }
    function openChest(replay){
      if(replay && chest.dataset.state==='opening') return;
      clearTimeout(chestTimer);
      const motion=records.getSettings().motion && !window.matchMedia('(prefers-reduced-motion:reduce)').matches;
      chest.dataset.state=motion?'opening':'open';
      if(motion) chestTimer=setTimeout(()=>{chest.dataset.state='open';},960);
      sfx('reveal');speak(replay ? name : 'きょうの シール、みつけたよ！');
    }
    chest.addEventListener('click',()=>openChest(true));
    const prompts={kana:'おへやに あるものの なまえを いってみよう。',number:'おうちの スプーンを かぞえてみよう。',memory:'きょう みつけたものを おはなししよう。',daily:'おうちで まるいものを さがしてみよう。',shape:'おうちで まるいものを さがしてみよう。'};
    const suggestion=card.querySelector('.offline-play');suggestion.textContent=prompts[rewardCategory];
    const listen=document.createElement('button');listen.type='button';listen.className='section-audio tip-audio';listen.setAttribute('aria-label','おうちでの遊びを聞く');listen.innerHTML=icon('sound');listen.onclick=()=>speak(prompts[rewardCategory]);suggestion.append(listen);
    main.append(card);paintIcons(main);openChest(false);
  }
  function book(options){
    navigate('book',options);main.className='records-area';
    records.renderBook(main,{onClose:()=>home(),speak});speak('シールちょうだよ。あつめた シールを みてみよう！');
  }
  function parents(){
    navigate('parents');main.className='records-area';records.renderParents(main,{onClose:()=>home(),onSettings:settingsUi});
  }
  function openGate(){
    if(screen==='parents') return;
    const a=3+Math.floor(Math.random()*6),b=3+Math.floor(Math.random()*6);
    gateAnswer=a*b;document.querySelector('#gate-task').textContent=a+' × '+b+' = ?';
    document.querySelector('#gate-input').value='';document.querySelector('#gate-error').textContent='';
    gate.showModal();document.querySelector('#gate-input').focus();speak('おうちのひとに、かわってね。');
  }
  document.querySelector('#gate-form').addEventListener('submit',e=>{
    e.preventDefault();
    const input=document.querySelector('#gate-input'),value=input.value.normalize('NFKC').trim();
    if(/^\d+$/.test(value) && Number(value)===gateAnswer){gate.close();parents();}
    else{document.querySelector('#gate-error').textContent='もう一度、答えを入力してください。';input.select();}
  });
  document.querySelector('#gate-close').onclick=()=>gate.close();
  gate.addEventListener('close',()=>{stopVoice();});
  document.querySelector('#open-parents').onclick=openGate;
  document.querySelector('#sound-toggle').onclick=()=>{
    const newValue=!records.getSettings().sound;
    records.setSettings({sound:newValue});settingsUi();
    if(newValue)speak('おとが でるよ。');
    if(screen==='parents') records.renderParents(main,{onClose:()=>home(),onSettings:settingsUi});
  };
  document.addEventListener('pointerdown',unlockAudio,{passive:true});
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-game],[data-go],[data-guide]');if(!btn)return;
    unlockAudio();
    if(btn.dataset.game){launch(btn.dataset.game);return;}
    if(btn.dataset.go==='home'){home();return;}
    if(btn.dataset.go==='book'){book();return;}
    if(btn.dataset.guide){
      if(!records.getSettings().sound){records.setSettings({sound:true});settingsUi();}
      speak(btn.dataset.guide==='hero'?'ふねに のって、きょうの ぼうけんに でかけよう。したの えを さわると、すきな あそびを えらべるよ。':'ひらがな、かず、いろと かたち、ものおぼえ。すきな えを さわってね。');
    }
  });
  window.addEventListener('popstate',()=>{if(gate.open)gate.close();if(location.hash==='#book')book({push:false});else{home({push:false});try{history.replaceState(null,'','#home');}catch{}}});
  window.addEventListener('pagehide',()=>{stopVoice();quietEffects();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice();quietEffects();}});
  paintIcons(document);settingsUi();if(location.hash==='#book')book({push:false});else home({push:false});
})();
