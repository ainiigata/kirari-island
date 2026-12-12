// The first twelve identifiers also occur in records saved by the original sticker book.
(() => {
  'use strict';
  const rows = [
    ['sea-star','あかひとで','rest'], ['sea-shell','ほたてがい','rest'],
    ['sea-turtle','あおうみがめ','glide'], ['sea-fish','かくれくまのみ','swim'],
    ['sea-dolphin','ばんどういるか','glide'], ['sea-coral','みどりいし','root'],
    ['sea-crab','いそがに','walk'], ['sea-whale','しろながすくじら','glide'],
    ['sea-octopus','まだこ','jet'], ['sea-puffer','はりせんぼん','float'],
    ['sea-seal','ごまふあざらし','glide'], ['sea-jelly','みずくらげ','pulse'],

    ['blue-tang','なんようはぎ','swim'], ['yellow-tang','きいろはぎ','swim'],
    ['moorish-idol','つのだし','swim'], ['copperband','はしながちょうちょううお','swim'],
    ['lionfish','みのかさご','float'], ['boxfish','みなみはこふぐ','float'],
    ['mandarin','にしきてぐり','swim'], ['humphead','めがねもちのうお','swim'],
    ['royal-gramma','ろいやるぐらま','swim'], ['seahorse','たつのおとしご','float'],
    ['leafy-dragon','りーふぃーしーどらごん','float'], ['flying-fish','とびうお','swim'],

    ['manta','おにいとまきえい','glide'], ['blue-ray','るりほしえい','glide'],
    ['eagle-ray','まだらとびえい','glide'], ['electric-ray','しびれえい','glide'],
    ['whale-shark','じんべえざめ','glide'], ['hammerhead','しゅもくざめ','glide'],
    ['orca','しゃち','glide'], ['beluga','しろいるか','glide'],
    ['sperm-whale','まっこうくじら','glide'], ['narwhal','いっかく','glide'],
    ['humpback','ざとうくじら','glide'], ['dugong','じゅごん','glide'],

    ['lobster','おまーるえび','walk'], ['cleaner-shrimp','あかすじもえび','walk'],
    ['hermit-crab','やどかり','walk'], ['spider-crab','たかあしがに','walk'],
    ['urchin','むらさきうに','rest'], ['sea-cucumber','まなまこ','rest'],
    ['feather-star','うみしだ','root'], ['brittle-star','くもひとで','rest'],
    ['nautilus','おうむがい','float'], ['squid','するめいか','jet'],
    ['cuttlefish','こぶしめ','jet'], ['flapjack','めんだこ','pulse'],

    ['garden-eel','ちんあなご','root'], ['moray','うつぼ','eel'],
    ['oarfish','りゅうぐうのつかい','eel'], ['sunfish','まんぼう','float'],
    ['sailfish','ばしょうかじき','swim'], ['tuna','くろまぐろ','swim'],
    ['sea-bream','まだい','swim'], ['bonito','かつお','swim'],
    ['flounder','ひらめ','glide'], ['rockfish','かさご','swim'],
    ['coelacanth','しーらかんす','swim'], ['anglerfish','ちょうちんあんこう','float'],

    ['leatherback','おさがめ','glide'], ['horseshoe-crab','かぶとがに','walk'],
    ['mantis-shrimp','もんはなしゃこ','walk'], ['spiny-lobster','いせえび','walk'],
    ['giant-clam','しゃこがい','rest'], ['conch','ぴんくがい','rest'],
    ['blue-dragon','あおみのうみうし','float'], ['sea-bunny','ごまふびろーどうみうし','walk'],
    ['fan-worm','けやりむし','root'], ['anemone','いそぎんちゃく','root'],
    ['sea-fan','うちわやぎ','root'], ['barrel-jelly','びぜんくらげ','pulse'],
    ['reef-fish-01','すずめだい','swim'],
    ['reef-fish-02','きんぎょはなだい','swim'],
    ['reef-fish-03','あかはらやっこ','swim'],
    ['reef-fish-04','るりすずめだい','swim'],
    ['reef-fish-05','あおぶだい','swim'],
    ['reef-fish-06','れんてんやっこ','swim'],
    ['reef-fish-07','さざなみやっこ','swim'],
    ['reef-fish-08','たてじまきんちゃくだい','swim'],
    ['reef-fish-09','やまぶきすずめだい','swim'],
    ['reef-fish-10','ほしごんべ','swim'],
    ['reef-fish-11','あかはち','swim'],
    ['reef-fish-12','ちごべにやっこ','swim'],
    ['reef-fish-13','しまはぎ','swim'],
    ['reef-fish-14','にじはぎ','swim'],
    ['reef-fish-15','ごまはぎ','swim'],
    ['reef-fish-16','ごんずい','swim'],
    ['reef-fish-17','しまあじ','swim'],
    ['reef-fish-18','いしだい','swim'],
    ['reef-fish-19','いしがきだい','swim'],
    ['reef-fish-20','めばる','swim'],
    ['reef-fish-21','きんめだい','swim'],
    ['reef-fish-22','いとよりだい','swim'],
    ['reef-fish-23','しろぎす','swim'],
    ['reef-fish-24','とらふぐ','swim']
  ];
  const catalog = rows.map(([id,name,motion], index) => Object.freeze({ id, name, motion, index, rarity: index % 8 === 0 ? 3 : index % 3 === 0 ? 2 : 1 }));
  const byId = new Map(catalog.map(item => [item.id, item]));

  const imageUrl = file => window.ISLAND_IMAGES?.[file] || 'assets/' + file;
  function art(id) {
    if (!byId.has(id)) return '';
    return '<img class="oc-portrait" src="' + imageUrl('ocean-animal-' + id + '.webp') + '" alt="" draggable="false">';
  }

  const sounds = {
    empty: 'あそぶと、うみの なかまが やってくるよ。',
    guide: 'うみの なかまを さわると なまえが きけるよ。えさの ボタンで ごはんを あげよう。',
    previous: 'まえの うみへ いこう。',
    next: 'つぎの うみへ いこう。'
  };
  const symbols = {
    wave:'<path d="M2 9c4 1 5-4 9-4 3 0 5 2 5 5-2-1-4 0-4 2 1 3 5 4 10 1M2 17c4 3 6 0 9 0s5 3 10 0"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    back:'<path d="m14.5 5-7 7 7 7"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke="none"/>'
  };
  function icon(key) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + symbols[key] + '</svg>';
  }

  const perBay = 10;
  const bottomStyles = new Set(['root', 'rest', 'walk']);
  let activeView = null;
  let rememberedBay = 0;

  // Give each swimmer a small territory and a different tide. Even a full bay
  // keeps open water between animals, so children can follow one with a finger.
  function position(index, count, bottom) {
    const columns = bottom ? Math.min(count, 4) : Math.min(count, count > 4 ? 3 : 2);
    const laneCount = Math.ceil(count / columns);
    const lane = Math.floor(index / columns);
    const inLane = Math.min(columns, count - lane * columns);
    const column = index % columns;
    const x = 9 + (column + .5) * 82 / inLane;
    const y = bottom
      ? (laneCount === 1 ? 84 : 69 + 19 * lane / (laneCount - 1))
      : (laneCount === 1 ? 42 : 17 + 43 * lane / (laneCount - 1)) + (column % 2 ? 5 : -2);
    return { x, y, columns };
  }

  function unmount() {
    if (activeView) activeView.remove();
    activeView = null;
  }

  function mount(container, { residents = [], speak = () => {}, sfx = () => {}, onPlay, onClose, focusId } = {}) {
    unmount();
    const members = residents.map(entry => byId.get(typeof entry === 'string' ? entry : entry?.speciesId)).filter(Boolean);
    const pages = Math.max(1, Math.ceil(members.length / perBay));
    const focusIndex = focusId ? members.map(item => item.id).lastIndexOf(focusId) : -1;
    let current = focusIndex >= 0 ? Math.floor(focusIndex / perBay) : Math.min(rememberedBay, pages - 1);
    let selectedIndex = focusIndex;
    const root = document.createElement('section');
    root.className = 'oc-view';
    root.setAttribute('aria-labelledby', 'oc-title');
    root.innerHTML =
      '<header class="oc-titlebar"><div><h1 id="oc-title">' + icon('wave') + 'わたしの うみ</h1>' +
      '<p class="oc-count"></p></div><button type="button" class="oc-listen" aria-label="うみの あそびかたを きく">' + icon('sound') + '</button></header>' +
      '<div class="oc-water"><div class="oc-scenery" aria-hidden="true"></div>' +
      '<div class="oc-light" aria-hidden="true"></div><div class="oc-bubbles" aria-hidden="true"></div>' +
      '<div class="oc-members" role="group" aria-label="うみの なかま"></div></div>' +
      '<div class="oc-feed-bar"><button class="oc-feed ocean-button" type="button" aria-label="えさを あげる">🦐 ごはん</button></div>' +
      '<div class="oc-under"><div class="oc-selected" aria-live="polite" aria-atomic="true"></div>' +
      '<div class="oc-nav"></div></div>' +
      '<div class="oc-return"><button type="button" class="plain-button oc-back">' + icon('back') + 'あそびに もどる</button></div>';
    const water = root.querySelector('.oc-water');
    const scenery = root.querySelector('.oc-scenery');
    const swimmers = root.querySelector('.oc-members');
    const nav = root.querySelector('.oc-nav');
    const status = root.querySelector('.oc-selected');
    const feed = root.querySelector('.oc-feed');
    let cancelMeal = null;
    feed.disabled = members.length === 0;
    feed.onclick = () => {
      const targets = [...swimmers.querySelectorAll('.oc-being')];
      const target = targets.find(el => Number(el.dataset.index) === selectedIndex)
        || targets[Math.floor(Math.random() * targets.length)];
      if (!target) return;
      selectedIndex = Number(target.dataset.index);
      targets.forEach(el => el.setAttribute('aria-pressed',String(el === target)));
      showSelected();
      feed.disabled = true;
      const food = document.createElement('div');
      food.className = 'oc-food';
      food.setAttribute('aria-hidden','true');
      const portion = document.createElement('span');
      portion.textContent = '🦐';
      food.append(portion);
      const actor = document.createElement('div');
      actor.className = 'oc-meal-fish';
      actor.setAttribute('aria-hidden','true');
      const portrait = document.createElement('div');
      portrait.className = 'oc-meal-portrait';
      portrait.innerHTML = art(members[selectedIndex].id) + '<i class="oc-meal-mouth"></i>';
      actor.append(portrait);
      const frame = water.getBoundingClientRect();
      const fish = target.getBoundingClientRect();
      const startX = fish.left + fish.width/2 - frame.left;
      const startY = fish.top + fish.height/2 - frame.top;
      const direction = startX <= frame.width/2 ? 1 : -1;
      const endX = frame.width*(direction === 1 ? .37 : .63);
      const endY = frame.height*.46;
      actor.style.setProperty('--meal-facing',direction);
      actor.style.width = Math.min(frame.width*.38, Math.max(95,fish.width*1.55)) + 'px';
      actor.style.left = endX + 'px';
      actor.style.top = endY + 'px';
      food.style.left = (endX + direction * parseFloat(actor.style.width)*.37) + 'px';
      food.style.top = endY + 'px';
      water.append(actor,food);
      target.classList.add('oc-meal-source');
      const motion = document.documentElement.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      function clean() {
        reaction.remove();
        actor.remove();
        food.remove();
        target.classList.remove('oc-meal-source');
        feed.disabled = false;
        if (cancelMeal === clean) cancelMeal = null;
      }
      cancelMeal = clean;
      const reaction = document.createElement('span');
      reaction.textContent = '　もぐもぐ！';
      const enter = actor.animate([
        {transform:`translate(-50%,-50%) translate(${startX-endX}px,${startY-endY}px) scale(.68)`},
        {transform:'translate(-50%,-50%) rotate(-5deg) scale(1.04)',offset:.83},
        {transform:'translate(-50%,-50%) scale(1)'}
      ], {duration:motion ? 620 : 0,easing:'ease-out'});
      if (motion) portion.animate([{transform:'translateY(-110px)',opacity:.3},{transform:'translateY(0)',opacity:1}],{duration:620});
      enter.finished.then(() => {
        if (!actor.isConnected) return;
        actor.classList.add('oc-fed');
        actor.classList.toggle('oc-chewing',motion);
        status.append(reaction);
        for (let bite=0;bite<3;bite++) {
          setTimeout(() => {
            if (!actor.isConnected) return;
            sfx('tap');
            portion.style.scale = String(1-(bite+1)*.28);
            const bubble=document.createElement('i');
            bubble.className='oc-meal-bubble';
            bubble.textContent=bite===2 ? '💗' : '◌';
            bubble.style.setProperty('--bite-offset',(bite-1)*20+'px');
            food.append(bubble);
            if(bite===2) portion.hidden=true;
          },motion ? bite*240 : 0);
        }
        setTimeout(() => {
          reaction.remove();
          clean();
        },motion ? 1270 : 650);
      }).catch(clean);
    };
    root.querySelector('.oc-count').textContent = 'うみの なかま　' + members.length.toLocaleString('ja-JP') + ' ひき';
    root.querySelector('.oc-back').onclick = () => onClose?.();
    root.querySelector('.oc-listen').onclick = () => speak(members.length ? sounds.guide : sounds.empty);

    const bubbles = root.querySelector('.oc-bubbles');
    for (let i = 0; i < 11; i++) {
      const bubble = document.createElement('i');
      bubble.style.setProperty('--ox', (4 + ((i * 37) % 94)) + '%');
      bubble.style.setProperty('--os', (4 + ((i * 3) % 9)) + 'px');
      bubble.style.setProperty('--ot', (8 + ((i * 5) % 11)) + 's');
      bubble.style.setProperty('--odelay', (-i * 2.71) + 's');
      bubbles.append(bubble);
    }

    function residentButton(member, index, slot, peers) {
      const atBottom = bottomStyles.has(member.motion);
      const {x, y, columns} = position(slot, peers, atBottom);
      const seed = (member.index * 17 + index * 13) % 37;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'oc-being';
      button.dataset.motionKind = member.motion;
      button.dataset.rarity = member.rarity;
      button.dataset.index = index;
      button.setAttribute('aria-label',member.name);
      button.setAttribute('aria-pressed',String(index === selectedIndex));
      const travel = Math.min(17, 28 / columns) * (atBottom ? (member.motion === 'walk' ? .42 : 0) : member.motion === 'pulse' || member.motion === 'float' ? .42 : 1);
      const style = button.style;
      style.left = x + '%'; style.top = y + '%';
      style.setProperty('--travel', travel + 'cqw');
      style.setProperty('--journey', (member.motion === 'glide' ? 19 : 12) + (seed % 11) + 's');
      style.setProperty('--phase', (-seed * .93) + 's');
      style.setProperty('--stroke', (1.8 + seed % 11 / 5) + 's');
      style.setProperty('--max-width', (atBottom && columns >= 4 ? 20 : 25) + 'cqw');
      style.zIndex = 2 + Math.round(y);
      const split = ['swim','eel','glide','walk','jet','pulse'].includes(member.motion);
      button.innerHTML = '<span class="oc-facing"><span class="oc-gait">' + art(member.id) +
        (split ? '<span class="oc-moving-part" aria-hidden="true">' + art(member.id) + '</span>' : '') +
        '</span></span><span class="oc-halo" aria-hidden="true"></span><span class="oc-swim-stars fish-stars" aria-hidden="true">' + '★'.repeat(member.rarity) + '</span>';
      button.onclick = () => {
        selectedIndex = index;
        swimmers.querySelectorAll('.oc-being').forEach(el => el.setAttribute('aria-pressed',String(Number(el.dataset.index) === selectedIndex)));
        showSelected();
        speak(member.name);
      };
      return button;
    }

    function showSelected() {
      status.replaceChildren();
      const member = members[selectedIndex];
      if (member && Math.floor(selectedIndex / perBay) === current) {
        const replay = document.createElement('button');
        replay.type = 'button';
        replay.className = 'oc-name';
        replay.setAttribute('aria-label',member.name + 'の なまえを もういちど きく');
        replay.innerHTML = art(member.id) + '<strong>' + member.name + '</strong><span class="fish-stars" aria-label="ほし '+ member.rarity +'つ">' + '★'.repeat(member.rarity) + '</span>' + icon('sound');
        replay.onclick = () => speak(member.name);
        status.append(replay);
      } else if (members.length) {
        status.textContent = 'なかまを タッチすると なまえが きけるよ';
      }
    }

    function changeBay(next) {
      if (next < 0 || next >= pages || next === current) return;
      const forward = next > current;
      cancelMeal?.();
      current = next;
      selectedIndex = -1;
      draw();
      speak(forward ? sounds.next : sounds.previous);
    }

    let prev, next, bayLabel, jump;
    if (pages > 1) {
      nav.innerHTML = '<button class="oc-arrow" type="button" aria-label="まえの うみ">' + icon('back') + '</button>' +
        '<label class="oc-bay"><span></span><select aria-label="うみの ばしょを えらぶ"></select></label>' +
        '<button class="oc-arrow" type="button" aria-label="つぎの うみ">' + icon('next') + '</button>';
      [prev,next] = nav.querySelectorAll('button');
      bayLabel = nav.querySelector('.oc-bay span');
      jump = nav.querySelector('select');
      for (let i = 0; i < pages; i++) jump.add(new Option((i + 1) + 'ばんの うみ', String(i)));
      prev.onclick = () => changeBay(current - 1);
      next.onclick = () => changeBay(current + 1);
      jump.onchange = () => changeBay(Number(jump.value));
    }

    function draw() {
      rememberedBay = current;
      scenery.style.backgroundImage = 'url("' + imageUrl(current % 2 ? 'ocean-reef.webp' : 'ocean-bg.webp') + '")';
      water.dataset.zone = current % 4;
      swimmers.replaceChildren();
      if (!members.length) {
        swimmers.innerHTML = '<div class="oc-empty"><p>あそぶと ここに<br><strong>なかまが やってくるよ</strong></p>' +
          '<button type="button" class="ocean-button">' + icon('play') + 'ぼうけんに でる</button></div>';
        swimmers.querySelector('button').onclick = () => onPlay?.();
      } else {
        const start = current * perBay;
        const visible = members.slice(start, start + perBay);
        const floorCount = visible.filter(member => bottomStyles.has(member.motion)).length;
        let floorSlot = 0, swimSlot = 0;
        visible.forEach((member,i) => {
          const floor = bottomStyles.has(member.motion);
          swimmers.append(residentButton(member,start+i,floor ? floorSlot++ : swimSlot++,floor ? floorCount : visible.length - floorCount));
        });
      }
      if (pages > 1) {
        prev.disabled = current === 0;
        next.disabled = current === pages - 1;
        jump.value = String(current);
        bayLabel.textContent = (current + 1) + ' / ' + pages;
      }
      showSelected();
    }
    draw();
    container.append(root);
    activeView = root;
    return {destroy: () => { if (activeView === root) unmount(); }};
  }

  window.KirariOcean = { catalog:Object.freeze(catalog), art, mount, unmount };
})();
