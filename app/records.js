/* The local record format uses a separate key per outing so different tabs can play independently. */
(() => {
  'use strict';

  const prefix = 'kirari-island.v1.';
  const entryPrefix = prefix + 'outing.';
  const appId = 'kirari-island-records';
  const categories = {
    kana: 'ひらがな', number: 'かず', shape: 'いろ・かたち', memory: 'ものおぼえ', daily: 'きょうのぼうけん'
  };
  const icons = { kana: 'あ', number: '３', shape: '◆', memory: '✿', daily: '⚑' };
  const stickers = [
    ['sea-star', 'おほしさまの ヒトデ', '🌟', '#ffedab'],
    ['sea-shell', 'ももいろの かいがら', '🐚', '#ffe0df'],
    ['sea-turtle', 'のんびり うみがめ', '🐢', '#deefd3'],
    ['sea-fish', 'にじいろの おさかな', '🐠', '#fff0b8'],
    ['sea-dolphin', 'にこにこ いるか', '🐬', '#dceff5'],
    ['sea-coral', 'うみの おはな', '🪸', '#fbdedc'],
    ['sea-crab', 'ちょきちょき かに', '🦀', '#ffe0bd'],
    ['sea-whale', 'しおふき くじら', '🐳', '#dce6f8'],
    ['sea-octopus', 'くるりん たこ', '🐙', '#f4def0'],
    ['sea-puffer', 'ぷくぷく ふぐ', '🐡', '#f5e8c7'],
    ['sea-seal', 'まんまる あざらし', '🦭', '#dcece9'],
    ['sea-jelly', 'ふわふわ くらげ', '🪼', '#e5e0ff']
  ].map(([id, name, icon, color]) => ({id, name, icon, color}));
  const stickerMap = new Map(stickers.map(item => [item.id, item]));
  const defaultSettings = { age: 3, sound: true, motion: true };
  const memory = new Map();
  let storageWarning = '';
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const pad = value => String(value).padStart(2, '0');
  const localDay = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const dateFromDay = date => new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10)), 12);
  const shiftDay = (date, offset) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
  const prettyDay = day => dateFromDay(day).toLocaleDateString('ja-JP', {month:'long', day:'numeric', weekday:'short'});
  const timeLabel = stamp => new Date(stamp).toLocaleTimeString('ja-JP', {hour:'2-digit', minute:'2-digit', hour12:false});
  const validDay = day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && localDay(dateFromDay(day)) === day;
  const validStamp = stamp => Number.isSafeInteger(stamp) && stamp >= 0 && stamp <= 253402300799999;
  const validId = id => typeof id === 'string' && /^[a-zA-Z0-9-]{12,90}$/.test(id);
  const validAge = value => [3,4,5].includes(value);
  const validCategory = category => typeof category === 'string' && own(categories, category);

  function read(key) {
    if (memory.has(key)) return memory.get(key);
    try { return localStorage.getItem(key); }
    catch { storageWarning = '端末への保存が制限されています。画面を閉じる前に記録を書き出してください。'; return null; }
  }
  function write(key, raw) {
    try { localStorage.setItem(key, raw); memory.delete(key); }
    catch { memory.set(key, raw); storageWarning = '端末に保存できない記録があります。画面を閉じる前に記録を書き出してください。'; }
  }
  function getSettings() {
    const settings = {...defaultSettings};
    for (const key of Object.keys(settings)) {
      const raw = read(prefix + key);
      if (key === 'age') { if (validAge(Number(raw))) settings.age = Number(raw); }
      else if (raw === 'true' || raw === 'false') settings[key] = raw === 'true';
    }
    return settings;
  }
  function setSettings(partial) {
    for (const key of Object.keys(defaultSettings)) {
      if (!partial || !own(partial,key)) continue;
      const value = partial[key];
      if (key === 'age' ? validAge(value) : typeof value === 'boolean') write(prefix + key, String(value));
    }
    return getSettings();
  }
  const cleanText = value => typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, 300) : '';
  function validAnswer(item) {
    return item && validCategory(item.category) && typeof item.firstTry === 'boolean' && ['skill','question','answer'].every(key => typeof item[key] === 'string' && item[key].length <= 300);
  }
  function validEntry(item) {
    return item && validId(item.id) && validDay(item.day) && validStamp(item.started) && validCategory(item.category) && validAge(item.age) && Array.isArray(item.answers) && item.answers.length <= 3 && item.answers.every(validAnswer) && ((item.finished === null && item.sticker === null) || (item.answers.length === 3 && validStamp(item.finished) && item.finished >= item.started && stickerMap.has(item.sticker)));
  }
  function entryById(id) {
    if (!validId(id)) return null;
    try { const item = JSON.parse(read(entryPrefix + id)); return validEntry(item) && item.id === id ? item : null; }
    catch { return null; }
  }
  const saveEntry = item => write(entryPrefix + item.id, JSON.stringify(item));
  function entries() {
    const keys = new Set();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(entryPrefix)) keys.add(key);
      }
    } catch { storageWarning = '端末への保存が制限されています。画面を閉じる前に記録を書き出してください。'; }
    for (const key of memory.keys()) if (key.startsWith(entryPrefix)) keys.add(key);
    return Array.from(keys, key => entryById(key.slice(entryPrefix.length))).filter(Boolean).sort((a,b) => a.started - b.started || a.id.localeCompare(b.id));
  }
  function begin(category) {
    if (!validCategory(category)) return null;
    const started = Date.now();
    const id = globalThis.crypto?.randomUUID?.() || `${started.toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
    saveEntry({id, day:localDay(new Date(started)), started, age:getSettings().age, category, answers:[], finished:null, sticker:null});
    return id;
  }
  function answer(id, details) {
    const item = entryById(id);
    if (!item || !details || item.finished !== null || item.answers.length >= 3) return;
    item.answers.push({category:validCategory(details.category) ? details.category : item.category, skill:cleanText(details.skill), firstTry:details.firstTry === true, question:cleanText(details.question), answer:cleanText(details.answer)});
    if (item.answers.length === 3) award(item);
    saveEntry(item);
  }
  function award(item) {
    const total = entries().filter(entry => entry.finished !== null).length;
    item.finished = Math.max(Date.now(), item.started);
    item.sticker = stickers[total % stickers.length].id;
  }
  function finish(id) {
    const item = entryById(id);
    if (!item || item.answers.length !== 3) return;
    if (item.finished !== null) return item.sticker;
    award(item);
    saveEntry(item);
    return item.sticker;
  }
  function getSummary() {
    const all = entries();
    const played = new Set(all.filter(entry => entry.answers.length).map(entry => entry.day));
    const now = new Date();
    const monday = shiftDay(now, -((now.getDay() + 6) % 7));
    const done = all.filter(entry => entry.finished !== null);
    return {stickerCount:done.length, week:Array.from({length:7}, (_, index) => played.has(localDay(shiftDay(monday, index)))), todayCount:done.filter(entry => entry.day === localDay(now)).length};
  }
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = String(text);
    return el;
  }
  function button(text, css, action) {
    const el = node('button', css, text);
    el.type = 'button'; el.addEventListener('click',action);
    return el;
  }
  function textIcon(text) { const el = node('span','kr-icon',text); el.setAttribute('aria-hidden','true'); return el; }
  function page(container, title, onClose) {
    const region = node('section','kr-page');
    region.setAttribute('aria-label', title);
    const nav = node('div','kr-nav');
    const close = button('しまへ もどる','kr-back',() => onClose?.());
    close.prepend(textIcon('⌂'));
    nav.append(close);
    const heading = node('h1','kr-title',title);
    heading.tabIndex=-1;
    region.append(nav, heading); container.replaceChildren(region);
    heading.focus({preventScroll:true});
    return region;
  }
  function stat(value, caption, tone) {
    const box = node('div', 'kr-stat ' + tone);
    box.append(node('strong', '', value), node('span', '', caption)); return box;
  }
  function toggle(label, key, current, onChange) {
    const el = button('', 'kr-toggle', () => {
      const settings = setSettings({[key]:!getSettings()[key]});
      reflect(settings[key]); onChange?.(settings);
    });
    el.setAttribute('role','switch'); el.setAttribute('aria-label',label);
    const state = node('span','kr-switch');
    function reflect(value) { el.setAttribute('aria-checked',String(value)); state.textContent = value ? 'オン' : 'オフ'; }
    reflect(current); el.append(node('span','',label),state); return el;
  }
  const tabSections = ['きろく','あそびの設定','記録の保存'];
  function renderParents(container, options={}) {
    const region = page(container,'おうちの方へ',options.onClose);
    const tabs = node('div','kr-tabs');
    const panel = node('div','kr-panel');
    const today = localDay(new Date());
    let selectedDay = today;
    let month = dateFromDay(today);
    const all = entries();
    const dayMap = new Map();
    for (const item of all) {
      if (!dayMap.has(item.day)) dayMap.set(item.day,[]);
      dayMap.get(item.day).push(item);
    }
    function show(index) {
      Array.from(tabs.children).forEach((tab, i) => tab.setAttribute('aria-pressed',String(i === index)));
      panel.replaceChildren();
      if (index === 0) renderHistory();
      if (index === 1) renderSettings(panel,options.onSettings);
      if (index === 2) renderTransfer(panel, () => renderParents(container,options));
    }
    function renderHistory() {
      const completed = all.filter(item => item.finished !== null).length;
      const played = new Set(all.filter(item=>item.answers.length).map(item=>item.day));
      const summary = node('div','kr-stats');
      summary.append(stat(played.size,'遊んだ日','kr-mint'),stat(completed,'3問できた回','kr-peach'),stat(all.reduce((sum,item)=>sum+item.answers.length,0),'できた問題','kr-lilac'));
      const history = node('div','kr-history');
      const calendar = node('section','kr-card kr-calendar');
      const dayInfo = node('section','kr-card');
      dayInfo.setAttribute('aria-live','polite');
      const weekdays = ['月','火','水','木','金','土','日'];
      function showDay() {
        dayInfo.replaceChildren(node('h2','kr-h2',prettyDay(selectedDay) + 'の記録'));
        const items = dayMap.get(selectedDay) || [];
        if (!items.length) { dayInfo.append(node('p','kr-muted','この日はまだ記録がありません。')); return; }
        for (const item of Array.from(items).reverse()) {
          const details = node('details','kr-log');
          const head = node('summary','kr-log-head');
          const left = node('span','kr-log-left');
          left.append(textIcon(icons[item.category]),node('strong','',categories[item.category]));
          const subtitle = item.finished !== null ? '3問できた' : `${item.answers.length}問・途中まで`;
          head.append(left,node('span','kr-log-state',subtitle));
          const body = node('div','kr-log-body');
          body.append(node('p','kr-log-meta',`${timeLabel(item.started)} スタート　·　${item.age}歳のあそび`));
          if (!item.answers.length) body.append(node('p','kr-muted','遊びを開きました。'));
          for (const [index, response] of item.answers.entries()) {
            const row = node('div','kr-answer');
            const questionCaption = response.question || response.skill || categories[response.category];
            row.append(node('strong','',`${index + 1}. ${questionCaption}`));
            const result = response.firstTry ? '最初のタッチでできた' : 'もう一度ためしてできた';
            row.append(node('span','',`${response.answer ? response.answer + '　·　' : ''}${result}`)); body.append(row);
          }
          details.append(head,body); dayInfo.append(details);
        }
      }
      function drawMonth() {
        calendar.replaceChildren();
        const months = node('div','kr-month');
        const monthStart = new Date(month.getFullYear(),month.getMonth(),1,12);
        function changeMonth(delta) {
          month = new Date(month.getFullYear(), month.getMonth()+delta,1,12);
          drawMonth(); const replacement = calendar.querySelector(delta < 0 ? '.kr-prev' : '.kr-next');
          if (replacement?.disabled) calendar.querySelector('.kr-prev')?.focus(); else replacement?.focus();
        }
        const prev = button('‹','kr-month-btn kr-prev',()=>changeMonth(-1)); prev.setAttribute('aria-label','前の月');
        const next = button('›','kr-month-btn kr-next',()=>changeMonth(1)); next.setAttribute('aria-label','次の月');
        next.disabled = localDay(monthStart).slice(0,7) >= today.slice(0,7);
        months.append(prev,node('h2','kr-h2',`${month.getFullYear()}年 ${month.getMonth()+1}月`),next);
        const grid = node('div','kr-grid');
        for (const label of weekdays) grid.append(node('span','kr-weekday',label));
        for(let index=0;index<(monthStart.getDay()+6)%7;index++) grid.append(node('span','kr-blank'));
        const count = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
        for(let d=1;d<=count;d++) {
          const day = localDay(new Date(month.getFullYear(),month.getMonth(),d,12));
          const touched = dayMap.has(day);
          const dayButton = button(d,`kr-day${touched?' kr-visited':''}`,()=>{
            selectedDay = day;
            for (const b of grid.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b === dayButton));
            showDay();
          });
          dayButton.disabled = day > today;
          dayButton.setAttribute('aria-pressed',String(day===selectedDay));
          dayButton.setAttribute('aria-label',prettyDay(day) + (touched ? '、記録あり' : ''));
          if(day===today) dayButton.setAttribute('aria-current','date');
          grid.append(dayButton);
        }
        calendar.append(months,grid,node('p','kr-legend','●　遊びを開いた日'));
      }
      drawMonth(); showDay(); history.append(calendar,dayInfo);
      panel.append(summary,history);
    }
    for (const [index, name] of tabSections.entries()) tabs.append(button(name,'kr-tab',()=>show(index)));
    region.append(tabs,panel);
    if (storageWarning) region.append(node('p','kr-status',storageWarning));
    show(0);
  }
  function renderSettings(panel,onChange) {
    const prefs = getSettings();
    const level = node('section','kr-card');
    level.append(node('h2','kr-h2','あそびの難しさ'),node('p','kr-muted','お子さんの興味に合わせて選べます。次の冒険から切り替わります。'));
    const ages = node('div','kr-ages');
    for(const [index,label] of ['はじめの一歩','じっくり見つける','考えてみよう'].entries()) {
      const age = index+3;
      const ageButton = button('','kr-age',()=>{
        const settings = setSettings({age});
        Array.from(ages.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(settings.age===i+3)));
        onChange?.(settings);
      });
      ageButton.setAttribute('aria-pressed',String(prefs.age===age));
      ageButton.append(node('strong','',`${age}歳ごろ`),node('span','',label)); ages.append(ageButton);
    }
    level.append(ages);
    const appearance = node('section','kr-card');
    appearance.append(node('h2','kr-h2','声と動き'),toggle('声の案内・効果音','sound',prefs.sound,onChange),toggle('画面の動き','motion',prefs.motion,onChange));
    const credits=node('details','kr-card');
    credits.append(node('summary','','音声・イラストについて'),node('p','kr-muted','日本語音声はOpen JTalkで合成した HTS Voice “Mei” (Normal) です。© 2009–2013 Nagoya Institute of Technology / MMDAgent Project Team。速度・音量を調整してMP3に変換しました。音声波形は Creative Commons Attribution 3.0 Unported（creativecommons.org/licenses/by/3.0/）に基づきます。海の仲間たちの絵は、きらり島のために生成したものです。'));
    panel.append(level,appearance,credits);
  }
  function safeCopy(item) {
    return {id:item.id,day:item.day,started:item.started,category:item.category,age:item.age,finished:item.finished,sticker:item.sticker,answers:item.answers.map(a=>({category:a.category,skill:a.skill,firstTry:a.firstTry,question:a.question,answer:a.answer}))};
  }
  function compatible(local, imported) {
    return local.day===imported.day && local.started===imported.started && local.category===imported.category && local.age===imported.age && local.answers.every((answer, index) => {
      const b = imported.answers[index];
      return b && ['category','skill','firstTry','question','answer'].every(key=>answer[key]===b[key]);
    });
  }
  function renderTransfer(panel,refresh) {
    const card = node('section','kr-card kr-transfer');
    const status = node('p','kr-status'); status.setAttribute('role','status');
    const erase = 'ブラウザのデータを消す前や、端末を替えるときには、記録をファイルに保存できます。';
    card.append(node('h2','kr-h2','記録を持ち運ぶ'),node('p','kr-muted',erase));
    const download = button('記録を書き出す','kr-action',()=>{
      const data = {app:appId,version:1,sessions:entries().map(safeCopy)};
      const file = new Blob([JSON.stringify(data)],{type:'application/json'});
      const url = URL.createObjectURL(file); const link = document.createElement('a');
      link.href=url; link.download=`きらり島の記録_${localDay(new Date())}.json`; document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent=`${data.sessions.length}回分の記録の書き出しを開始しました。`;
    });
    const fileInput = node('input','kr-file'); fileInput.type='file'; fileInput.accept='.json,application/json';
    const restore = button('ファイルから読み込む','kr-action kr-secondary',()=>fileInput.click());
    fileInput.addEventListener('change',async()=>{
      const file=fileInput.files?.[0]; if (!file) return;
      fileInput.value=''; restore.disabled=true;
      try {
        if(file.size>24*1024*1024) throw Error('size');
        const data=JSON.parse(await file.text());
        if (data?.app!==appId || data.version!==1 || !Array.isArray(data.sessions) || data.sessions.length>40000 || !data.sessions.every(validEntry) || new Set(data.sessions.map(e=>e.id)).size!==data.sessions.length) throw Error('format');
        let changed=0;
        for (const item of data.sessions) {
          const local=entryById(item.id);
          if (local && (local.finished!==null || !compatible(local,item) || (local.answers.length===item.answers.length && item.finished===null))) continue;
          saveEntry(safeCopy(item)); changed++;
        }
        status.textContent=changed ? `${changed}回分の記録を追加・更新しました。` : '読み込みが完了しました。新しく追加する記録はありませんでした。';
        if(storageWarning) status.textContent+=' '+storageWarning;
        if(changed && !card.querySelector('.kr-show-records')) card.append(button('きろくを見る','kr-action kr-secondary kr-show-records',refresh));
      } catch { status.textContent='読み込めませんでした。きらり島から書き出した記録ファイルを選んでください。'; }
      finally {restore.disabled=false;}
    });
    const actions = node('div','kr-actions'); actions.append(download,restore,fileInput);
    card.append(actions,node('p','kr-small','読み込み時は同じ回をまとめ、保存済みの記録に追加します。'),status); panel.append(card);
  }
  function renderBook(container,options={}) {
    const region=page(container,'うみの シールちょう',options.onClose);
    const done=entries().filter(item => item.finished!==null);
    const total=done.length;
    const intro=node('div','kr-book-intro');
    intro.append(node('p','',total ? 'ぼうけんで あつめた、うみの なかまたち。' : 'ぼうけんを ひとつ おえると、シールが もらえるよ。'),node('strong','kr-book-count',`${total} まい`));
    const counts = new Map(); for(const item of done) counts.set(item.sticker,(counts.get(item.sticker)||0)+1);
    const album=node('div','kr-album'); album.setAttribute('aria-label','シールのコレクション');
    const caption=node('p','kr-sticker-caption',''); caption.setAttribute('role','status');
    for(const [index,sticker] of stickers.entries()) {
      const count=counts.get(sticker.id)||0;
      const badge=node(count?'button':'div',`kr-badge${count?' kr-earned':' kr-locked'}`);
      const art=node('span','kr-sticker-art'); art.setAttribute('aria-hidden','true');
      const picture=node('img','kr-glyph'); picture.alt=''; picture.width=96; picture.height=96;
      picture.src=window.ISLAND_IMAGES?.[sticker.id+'.webp'] || 'assets/'+sticker.id+'.webp'; art.append(picture);
      badge.style.setProperty('--sticker',sticker.color);
      badge.append(art,node('span','kr-sticker-name',count ? sticker.name : index===total%stickers.length ? 'つぎの シール' : '？'));
      if(count>1) badge.append(node('span','kr-mult',`${count}まい`));
      if(count) {
        badge.type='button'; badge.setAttribute('aria-label',`${sticker.name}、${count}まい`);
        badge.addEventListener('click',()=>{
          caption.textContent=`${sticker.name}　${count}まい`;
          if (getSettings().motion && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches && art.animate) art.animate([{transform:'rotate(0deg)'},{transform:'rotate(-9deg) scale(1.13)'},{transform:'rotate(7deg) scale(1.10)'},{transform:'none'}],{duration:480});
          if(getSettings().sound) options.speak?.(sticker.name);
        });
      } else badge.setAttribute('aria-label',`${index+1}ばん、これからのシール`);
      album.append(badge);
    }
    region.append(intro,album,caption);
  }
  window.IslandRecords=Object.freeze({getSettings,setSettings,begin,answer,finish,getSummary,renderParents,renderBook,getSticker:id=>stickerMap.has(id) ? {...stickerMap.get(id)} : null});
})();
