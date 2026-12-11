/* Three small activities per visit. All child answers stay with the host app. */
(() => {
  'use strict';

  const titles = {
    kana: 'ひらがな', number: 'かず', shape: 'いろ・かたち', memory: 'ものおぼえ',
    puzzle: 'えあわせパズル', search: 'さがしえ', blocks: 'ブロック'
  };
  const worlds = {
    kana: ['✿', 'ことばの はなばたけ'], number: ['🐚', 'かずの はまべ'],
    shape: ['♜', 'つみきの おしろ'], memory: ['✦', 'たからの もり'],
    puzzle: ['🧩', 'えあわせ アトリエ'], search: ['🔍', 'しまの たんけんたい'],
    blocks: ['🧱', 'ブロック こうぼう']
  };
  const worldAsset = name => window.ISLAND_IMAGES?.[name] || 'assets/' + name;
  const words = [
    ['あひる','🦆'], ['いぬ','🐶'], ['うさぎ','🐰'], ['えんぴつ','✏️'], ['おにぎり','🍙'],
    ['かめ','🐢'], ['きのこ','🍄'], ['くま','🐻'], ['けいと','🧶'], ['こあら','🐨'],
    ['さかな','🐟'], ['しろくま','🐻‍❄️'], ['すいか','🍉'], ['そら','🌤️'],
    ['たこ','🐙'], ['ちょうちょ','🦋'], ['つき','🌙'], ['てんとうむし','🐞'], ['とけい','⏰'],
    ['なす','🍆'], ['にわとり','🐔'], ['ぬいぐるみ','🧸'], ['ねこ','🐱'], ['のーと','📓'],
    ['はな','🌷'], ['ひよこ','🐥'], ['ふね','⛵'], ['へび','🐍'], ['ほし','⭐'],
    ['まめ','🫘'], ['みかん','🍊'], ['むしめがね','🔍'], ['めがね','👓'], ['もも','🍑'],
    ['やま','⛰️'], ['ゆき','❄️'], ['よっと','⛵'], ['らいおん','🦁'], ['りんご','🍎'],
    ['れもん','🍋'], ['ろけっと','🚀'], ['わに','🐊']
  ];
  const earlyWords = ['あひる','いぬ','うさぎ','おにぎり','かめ','くま','さかな','すいか','たこ','つき','ねこ','はな','ひよこ','ふね','ほし','もも','ゆき','りんご','わに'];
  const animals = [
    ['🐢','かめ'],['🐠','さかな'],['🐙','たこ'],['🐬','いるか'],['🦀','かに'],
    ['🐧','ぺんぎん'],['🐰','うさぎ'],['🐥','ひよこ'],['🐱','ねこ'],['🐶','いぬ'],['🐼','ぱんだ']
  ];
  const counters = [['🐚','かいがら'],['⭐','おほしさま'],['🌷','おはな'],['🍎','りんご'],['🍓','いちご'],['🌻','ひまわり']];
  const countWords = ['ひとつ','ふたつ','みっつ','よっつ','いつつ','むっつ','ななつ','やっつ','ここのつ','とお'];
  const countInvite = ' さわって かぞえてみよう。';
  const countPraise = n => countWords[n - 1] + '、できたね！';
  const countSuccess = (n, last) => countPraise(n) + (last ? ' かいがらの ボタンで、うみの なかまに あいに いこう。' : ' さんかくの ボタンで、つぎに いこう。');
  const patterns = [['🐚','かいがら'],['⭐','ほし'],['🌷','おはな'],['🍎','りんご'],['🌙','おつきさま'],['🌻','ひまわり']];
  const colors = [
    ['red','あか','#e4494b'],['blue','あお','#3776d7'],['yellow','きいろ','#f6cb33'],
    ['green','みどり','#309c67'],['pink','ぴんく','#ee8eb6'],['purple','むらさき','#9559bd']
  ];
  const shapes = [
    ['circle','まる','●'],['triangle','さんかく','▲'],['square','しかく','■'],
    ['star','ほし','★'],['heart','はーと','♥'],['diamond','ひしがた','◆']
  ];
  const wordsForVoice = {
    retry: 'もう いちど、やってみよう。',
    hint: 'ぴかぴか ひかる ほうを、さわってみよう。',
    next: 'できたね！ さんかくの ボタンで、つぎに いこう。',
    end: 'やったね！ かいがらの ボタンで、うみの なかまに あいに いこう。',
    remember: 'よく みてね。おぼえたら、かいがらの ボタンを おしてね。',
    remembered: 'かくれたのは、どれかな？',
    first: 'さいしょに いたのは、だあれ？',
    last: 'さいごに いたのは、だあれ？',
    middle: 'まんなかに いたのは、だあれ？',
    pattern: 'ならびを よく みてね。つぎに くるのは、どれかな？',
    sum: 'ぜんぶ あわせると、いくつかな？',
    puzzle: 'ひかる ところに はまる ピースを、したから えらんでね。',
    fitted: 'ぴったり！ つぎの ピースは どれかな？',
    blocks: 'おてほんと おなじ ブロックを、したから じゅんに つんでね。',
    stacked: 'のったね！ つぎの ブロックを えらんでね。'
  };

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  const recent = new Map();
  function pickFresh(key, items) {
    const seen = recent.get(key) || [];
    const candidates = items.filter(item => !seen.includes(item));
    const value = shuffle(candidates.length ? candidates : items)[0];
    const limit = Math.min(12, Math.max(1, Math.floor(items.length / 2)));
    recent.set(key, [...seen, value].slice(-limit));
    return value;
  }
  function answers(right, others, count) {
    const used = new Set([right.label]);
    const wrongs = shuffle(others).filter(item => {
      if (used.has(item.label)) return false;
      used.add(item.label);
      return true;
    });
    return shuffle([right, ...wrongs.slice(0, count - 1)]);
  }
  const element = (tag, name, text) => {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function button(name, action, label) {
    const node = element('button',name);
    node.type = 'button';
    if (label) node.setAttribute('aria-label',label);
    node.addEventListener('click', action);
    return node;
  }
  function iconBox(symbol, label) {
    const icon = element('span','ig-symbol',symbol);
    const picture = window.KirariProps?.image(symbol,label);
    if (picture) icon.replaceChildren(picture);
    icon.setAttribute('role','img');
    icon.setAttribute('aria-label',label);
    return icon;
  }
  function sceneryImage(name, className) {
    const image = element('img',className);
    image.alt = '';
    image.draggable = false;
    image.src = worldAsset(name);
    return image;
  }
  function celebrate(root, choice, layer, star) {
    if (document.documentElement.dataset.motion === 'off' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const field = root.getBoundingClientRect();
    const origin = choice.getBoundingClientRect();
    layer.style.setProperty('--origin-x', (origin.left + origin.width / 2 - field.left) + 'px');
    layer.style.setProperty('--origin-y', (origin.top + origin.height / 3 - field.top) + 'px');
    const reach = Math.min(340,field.width * .43);
    for (let i = 0; i < 18; i++) {
      const theta = Math.PI * (.04 + .92 * i / 17);
      const piece = element('i','ig-particle');
      const distance = .72 + (i % 4) * .105;
      piece.style.setProperty('--flight-x', (reach * Math.cos(theta) * distance) + 'px');
      piece.style.setProperty('--flight-y', (-58 - Math.min(field.height * .48,260) * Math.sin(theta) * distance) + 'px');
      piece.style.setProperty('--twirl', ((i % 2 ? -1 : 1) * (24 + i * 8)) + 'deg');
      piece.style.setProperty('--wait', (i % 4 * 38) + 'ms');
      piece.style.setProperty('--size', (12 + (i * 7 % 16)) + 'px');
      layer.append(piece);
    }
    const target = star.getBoundingClientRect();
    const token = element('span','ig-flying-star','★');
    const dx = target.left + target.width / 2 - origin.left - origin.width / 2;
    const dy = target.top + target.height / 2 - origin.top - origin.height / 3;
    token.style.setProperty('--to-x',dx + 'px');
    token.style.setProperty('--to-y',dy + 'px');
    token.style.setProperty('--via-x',(dx * .36 - 12) + 'px');
    token.style.setProperty('--via-y',(dy * .68) + 'px');
    layer.append(token);
  }
  function glyph(shape, color) {
    const icon = element('span','ig-glyph',shape[2]);
    icon.style.color = color[2];
    icon.setAttribute('aria-hidden','true');
    return icon;
  }
  function kanaText(word, age, tail) {
    if (age === 3) return word + 'の「' + word[0] + '」。おなじ もじは、どれかな？';
    return word + '。' + (tail ? 'さいご' : 'さいしょ') + 'の もじは、どれかな？';
  }
  function kanaQuestion(age) {
    const pool = age === 3 ? words.filter(([w]) => earlyWords.includes(w)) : words;
    const tail = age === 5 && pickFresh('kanaDirection', ['first','last']) === 'last';
    const targets = tail ? pool.filter(([w]) => !'ゃゅょっー'.includes(w.slice(-1))) : pool;
    const [word, pic] = pickFresh('kana' + age + tail, targets);
    const char = tail ? word.slice(-1) : word[0];
    const makeChoice = letter => ({label: letter, view: () => element('span','ig-letter',letter)});
    return {
      category: 'kana', skill: age === 3 ? 'ひらがなの形合わせ' : (tail ? 'ことばの最後の音' : 'ことばの最初の音'),
      prompt: age === 3 ? 'おなじ もじは どれ？' : (tail ? 'さいごの もじは どれ？' : 'さいしょの もじは どれ？'),
      voice: kanaText(word, age, tail), answer: char,
      options: answers(makeChoice(char), pool.map(([w]) => makeChoice(w[0])), age === 3 ? 2 : 3),
      scene: () => {
        const row = element('div','ig-word');
        row.append(iconBox(pic,word));
        if (age === 3) row.append(element('b','ig-specimen',char));
        return row;
      }
    };
  }
  function countScene(emoji, count, label, countOne, compactColumns = 5) {
    const group = element('div', 'ig-count');
    group.style.setProperty('--ig-columns', String(Math.min(count, count > 5 ? Math.ceil(count / 2) : 5)));
    group.style.setProperty('--ig-compact-cols', String(Math.min(count, compactColumns)));
    group.setAttribute('role','group');
    group.setAttribute('aria-label',label + 'を かぞえる');
    for (let i = 0; i < count; i++) {
      const item = button('ig-count-item', () => {
        if (item.disabled) return;
        const total = countOne();
        if (!total) return;
        item.disabled = true;
        item.classList.add('ig-counted');
        item.dataset.order = String(total);
        item.setAttribute('aria-label',label + '、' + countWords[total - 1]);
      }, label + 'を さわる');
      const picture = element('span','',emoji);
      const illustration = window.KirariProps?.image(emoji,label);
      if (illustration) picture.replaceChildren(illustration);
      picture.setAttribute('aria-hidden','true');
      item.append(picture);
      group.append(item);
    }
    return group;
  }
  const numberVoice = name => name + 'は、いくつ あるかな？';
  function numberQuestion(age) {
    const limit = age === 3 ? 3 : age === 4 ? 7 : 10;
    const range = Array.from({length: limit}, (_, i) => i + 1);
    const [emoji, name] = pickFresh('counters', counters);
    const add = age === 5 && pickFresh('numberkind',['count','sum']) === 'sum';
    const count = pickFresh('number' + age + add, add ? range.slice(2) : range);
    const part = add ? 1 + Math.floor(Math.random() * (count - 1)) : count;
    const makeChoice = n => ({
      label: String(n),
      view: () => {
        const box = element('span','ig-number');
        box.append(element('b','',String(n)));
        if (age === 3) {
          const dots = element('span','ig-dots', '●'.repeat(n));
          dots.setAttribute('aria-hidden','true');
          box.append(dots);
        }
        return box;
      }
    });
    return {
      category: 'number', skill: add ? '合わせた数' : '数をかぞえる',
      prompt: add ? 'あわせて いくつ？' : 'いくつ あるかな？',
      voice: add ? wordsForVoice.sum : numberVoice(name), answer: String(count),
      options: answers(makeChoice(count), range.filter(n => Math.abs(n - count) <= 3).map(makeChoice), age === 3 ? 2 : 3),
      scene: (_, countOne) => {
        if (!add) return countScene(emoji,count,name,countOne);
        const row = element('div','ig-sum');
        const leftColumns = Math.max(1, Math.min(4, Math.round(5 * part / count)));
        row.append(
          countScene(emoji,part,name,countOne,leftColumns),
          element('b','ig-plus','＋'),
          countScene(emoji,count-part,name,countOne,5 - leftColumns)
        );
        return row;
      }
    };
  }
  function shapeVoice(kind, shape, color) {
    if (kind === 'color') return color[1] + 'だね。おなじ いろは、どれかな？';
    if (kind === 'shape') return shape[1] + 'だね。おなじ かたちは、どれかな？';
    return color[1] + 'の、' + shape[1] + 'を さがしてね。';
  }
  function shapeQuestion(age) {
    const kind = pickFresh('shapekind' + age, age === 5 ? ['both','color','both','shape'] : ['color','shape']);
    const palette = colors.slice(0, age === 3 ? 4 : 6);
    const figures = shapes.slice(0, age === 3 ? 3 : age === 4 ? 5 : 6);
    const color = pickFresh('colors' + age,palette);
    const shape = pickFresh('shapes' + age,figures);
    const altColor = shuffle(palette.filter(c => c !== color))[0];
    const altShape = shuffle(figures.filter(s => s !== shape))[0];
    const makeChoice = (s,c) => ({
      label: kind === 'both' ? c[1] + 'の' + s[1] : kind === 'shape' ? s[1] : c[1],
      view: () => glyph(s,c)
    });
    const right = makeChoice(shape,color);
    const alternatives = kind === 'both' ? [makeChoice(shape,altColor),makeChoice(altShape,color)]
      : kind === 'shape' ? figures.map(s => makeChoice(s,color)) : palette.map(c => makeChoice(shape,c));
    return {
      category: 'shape', skill: kind === 'both' ? '色と形を組み合わせる' : kind === 'shape' ? '形の見分け' : '色の見分け',
      prompt: kind === 'both' ? 'いろと かたちを さがそう' : kind === 'shape' ? 'おなじ かたちは どれ？' : 'おなじ いろは どれ？',
      voice: shapeVoice(kind,shape,color), answer: right.label,
      options: answers(right,alternatives,age === 3 ? 2 : 3),
      scene: () => {
        const row = element('div','ig-shape-clues');
        row.setAttribute('role','img');
        row.setAttribute('aria-label',right.label);
        if (kind === 'both') {
          const paint = element('span','ig-swatch');
          paint.style.backgroundColor = color[2];
          row.append(paint,element('span','ig-plus','＋'),glyph(shape,['','', '#626481']));
        } else {
          const shownShape = kind === 'color' && age > 3 ? altShape : shape;
          const shownColor = kind === 'shape' && age > 3 ? altColor : color;
          row.append(glyph(shownShape,shownColor));
        }
        return row;
      }
    };
  }
  const pictureOption = ([symbol,label]) => ({label, view: () => iconBox(symbol,label)});
  function patternQuestion(age) {
    const bits = shuffle(patterns).slice(0,3);
    const layout = age === 4 ? [0,1] : pickFresh('patternkind', ['AB','AAB','ABB','ABC']);
    const cycle = Array.isArray(layout) ? layout : [...layout].map(c => c.charCodeAt(0) - 65);
    const size = cycle.length === 2 ? 4 : 5;
    const visible = Array.from({length:size}, (_,i) => bits[cycle[i % cycle.length]]);
    const right = bits[cycle[size % cycle.length]];
    return {
      category: 'memory', skill: 'くり返しの規則', prompt: 'つぎに くるのは どれ？',
      voice: wordsForVoice.pattern, answer: right[1],
      options: answers(pictureOption(right),bits.map(pictureOption),3),
      scene: () => {
        const row = element('div','ig-sequence');
        visible.forEach(([picture,label]) => row.append(iconBox(picture,label)));
        row.append(element('span','ig-missing','？'));
        return row;
      }
    };
  }
  function memoryQuestion(age) {
    if (age > 3 && pickFresh('memorykind' + age,['memory','pattern']) === 'pattern') return patternQuestion(age);
    const items = shuffle(animals).slice(0,age - 2);
    const ix = Math.floor(Math.random() * items.length);
    const where = ix === 0 ? 'first' : ix === items.length - 1 ? 'last' : 'middle';
    const label = items[ix][1];
    const optionCount = age === 3 ? 2 : 3;
    const wrong = [...items.filter((_,i) => i !== ix), ...shuffle(animals.filter(a => !items.includes(a)))].slice(0,optionCount - 1);
    const position = {first: 'さいしょ', middle: 'まんなか', last: 'さいご'}[where];
    return {
      category: 'memory', skill: items.length === 1 ? '絵をおぼえる' : '順番をおぼえる', reveal: true,
      prompt: items.length === 1 ? 'かくれたのは どれ？' : position + 'に いたのは だあれ？',
      voice: items.length === 1 ? wordsForVoice.remembered : wordsForVoice[where],
      answer: label, options: answers(pictureOption(items[ix]),wrong.map(pictureOption),optionCount),
      scene: preview => {
        const row = element('div','ig-memory-row');
        items.forEach(([pic,name],idx) => {
          const selected = !preview && idx === ix;
          const tile = element('div','ig-memory-tile' + (selected ? ' ig-tile-focus' : ''));
          if (preview) tile.append(iconBox(pic,name));
          else tile.append(element('span','ig-covered',selected ? '？' : '✦'));
          if (items.length > 1) tile.append(element('span','ig-position',String(idx + 1)));
          row.append(tile);
        });
        return row;
      }
    };
  }
  const puzzlePictures = [
    ['kana.webp','はなばたけの うさぎ'], ['number.webp','はまべの かに'],
    ['shape.webp','つみきの おしろ'], ['memory.webp','たからばこの くま']
  ];
  function puzzleQuestion(age) {
    const picture = pickFresh('puzzle-pictures',puzzlePictures);
    const cols = age === 5 ? 3 : 2;
    const rows = age === 3 ? 1 : 2;
    const indices = Array.from({length: rows * cols}, (_,i) => i);
    const missing = shuffle(indices).slice(0,age === 5 ? 3 : 2);
    const trayOrder = shuffle(missing);
    const place = id => {
      const column = cols === 3 ? ['ひだり','まんなか','みぎ'][id % cols] : ['ひだり','みぎ'][id % cols];
      return rows === 1 ? column : (id < cols ? 'うえの ' : 'したの ') + column;
    };
    function paintedTile(id) {
      const face = element('span','ig-painted-tile');
      face.setAttribute('aria-hidden','true');
      face.style.backgroundPosition = (id % cols) * 100 / (cols - 1) + '% ' +
        (rows === 1 ? 0 : Math.floor(id / cols) * 100) + '%';
      return face;
    }
    return {
      category:'puzzle', skill:cols * rows + 'ピースの部分と全体', art:'kana',
      prompt:'ぴったり はめよう', voice:wordsForVoice.puzzle, answer:picture[1],
      play({root,stage,actions,miss,advance,finish}) {
        root.style.setProperty('--puzzle-paint','url("' + worldAsset(picture[0]) + '")');
        root.style.setProperty('--piece-cols',cols);
        root.style.setProperty('--piece-rows',rows);
        const model = element('figure','ig-puzzle-model');
        model.append(sceneryImage(picture[0],''),element('figcaption','','おてほん'));
        const board = element('div','ig-puzzle-board');
        board.setAttribute('aria-label',picture[1] + 'の パズル');
        board.setAttribute('role','group');
        const tiles = indices.map(id => {
          const slot = element('span','ig-puzzle-slot');
          slot.append(paintedTile(id));
          if (missing.includes(id)) slot.classList.add('ig-empty-slot');
          board.append(slot);
          return slot;
        });
        let fitted = 0;
        tiles[missing[0]].classList.add('ig-waiting-slot');
        board.setAttribute('aria-label',picture[1] + '、' + place(missing[0]) + 'に はめよう');
        stage.append(model,board);
        const tray = element('div','ig-piece-tray');
        const pieces = new Map();
        for (const id of trayOrder) {
          const piece = button('ig-piece',() => {
            const target = missing[fitted];
            if (id !== target) return miss(piece,pieces.get(target));
            const slot = tiles[id];
            slot.classList.remove('ig-empty-slot','ig-waiting-slot');
            slot.classList.add('ig-in-place');
            piece.disabled = true;
            piece.classList.add('ig-used-piece');
            fitted++;
            if (fitted === missing.length) return finish(slot);
            tiles[missing[fitted]].classList.add('ig-waiting-slot');
            board.setAttribute('aria-label',picture[1] + '、' + place(missing[fitted]) + 'に はめよう');
            advance(wordsForVoice.fitted);
            tray.querySelector('button:not(:disabled)').focus({preventScroll:true});
          },place(id) + 'の ピース');
          piece.append(paintedTile(id));
          pieces.set(id,piece);
          tray.append(piece);
        }
        actions.append(tray);
      }
    };
  }

  const searchPlaces = [
    {art:'number', items:[['🐢','かめ'],['🐟','さかな'],['🐙','たこ'],['🐬','いるか'],['🦀','かに'],['🐚','かいがら'],['🐧','ぺんぎん']]},
    {art:'kana', items:[['🐰','うさぎ'],['🐞','てんとうむし'],['🌷','チューリップ'],['🐥','ひよこ'],['🍓','いちご'],['🐱','ねこ'],['🌻','ひまわり']]},
    {art:'memory', items:[['🐻','くま'],['🍄','きのこ'],['🐼','ぱんだ'],['🐨','こあら'],['🍎','りんご'],['🐍','へび'],['🐶','いぬ'],['🍋','れもん']]}
  ];
  const searchVoice = name => name + 'を さがしてね。えの なかの、どこに いるかな？';
  function searchQuestion(age) {
    const place = pickFresh('search-place',searchPlaces);
    const wanted = pickFresh('search-target-' + place.art,place.items);
    const objects = shuffle([wanted, ...shuffle(place.items.filter(item => item !== wanted)).slice(0,2 * age - 4)]);
    // Keep swimming animals in the water and shore animals on the beach.
    const water = shuffle([[12,50],[37,54],[62,49],[87,55]]);
    const sand = shuffle([[18,83],[50,79],[82,84]]);
    const trail = shuffle([[12,49],[38,51],[63,50],[87,49],[15,79],[47,78],[80,80]]);
    const points = objects.map(([symbol]) => {
      if (place.art !== 'number') return trail.pop();
      return ['🐢','🐟','🐙','🐬'].includes(symbol) ? water.pop() : sand.pop();
    });
    return {
      category:'search', skill:'絵の中から対象を探す（' + objects.length + '個）', art:place.art,
      prompt:wanted[1] + 'は どこ？', voice:searchVoice(wanted[1]), answer:wanted[1],
      play({stage,prompt,miss,finish}) {
        const lens = element('span','ig-find-lens');
        lens.append(iconBox(...wanted));
        prompt.append(lens);
        const board = element('div','ig-seek-board');
        board.setAttribute('role','group');
        board.setAttribute('aria-label','さがしえ');
        board.dataset.age=String(age);
        const art = sceneryImage('stage-' + place.art + '.webp','ig-seek-scenery');
        board.append(art);
        let goal;
        const empty = button('ig-seek-ground',() => miss(empty,goal),'けしき');
        empty.tabIndex = -1;
        board.append(empty);
        objects.forEach((item,i) => {
          const [x,y] = points[i];
          const target = button('ig-hidden-item',() => {
            if (item !== wanted) return miss(target,goal);
            target.classList.add('ig-discovered');
            finish(target);
          },item[1]);
          if (item === wanted) goal = target;
          target.style.left = x + '%';
          target.style.top = y + '%';
          target.style.setProperty('--tilt', ((i * 7) % 17 - 8) + 'deg');
          target.append(iconBox(...item));
          board.append(target);
        });
        stage.append(board);
      }
    };
  }

  const blocks = [
    ['cube','あかい しかく','#dc6556'], ['bar','きいろい ながしかく','#edb83d'],
    ['arch','あおい はし','#599ac1'], ['dome','みどりの やま','#78ab72'],
    ['roof','ももいろの やね','#da88a8'], ['wall','むらさきの だい','#a287c7']
  ];
  function toyBlock([shape,,color]) {
    const block = element('span','ig-toy-block ig-wood-' + shape);
    block.style.setProperty('--wood',color);
    block.setAttribute('aria-hidden','true');
    return block;
  }
  function blocksQuestion(age) {
    const size = age - 1;
    const cap = pickFresh('block-cap',blocks.filter(b => b[0] === 'roof' || b[0] === 'dome'));
    const bases = shuffle(blocks.filter(b => b[0] !== 'roof' && b[0] !== 'dome'));
    const layers = [...bases.slice(0,size - 1),cap];
    const order = shuffle(layers);
    return {
      category:'blocks', skill:size + '段の見本を再現', art:'shape', prompt:'おなじに つもう',
      voice:wordsForVoice.blocks, answer:layers.map(b => b[1]).join(' → '),
      play({stage,actions,miss,advance,finish}) {
        const display = element('div','ig-workbench');
        const model = element('div','ig-tower ig-tower-model');
        model.setAttribute('role','img');
        model.setAttribute('aria-label','おてほん、したから ' + layers.map(b => b[1]).join('、'));
        const mine = element('div','ig-tower ig-tower-mine');
        const towerFigure = (tower,name) => {
          const figure = element('figure','ig-tower-figure');
          figure.append(element('figcaption','',name),tower,element('span','ig-wood-plinth'));
          return figure;
        };
        display.style.setProperty('--levels',size);
        display.append(towerFigure(model,'おてほん'),element('span','ig-build-arrow','›'),towerFigure(mine,'つくろう'));
        stage.append(display);
        const slots = layers.map(b => {
          const shown = element('span','ig-layer');
          shown.dataset.shape = b[0];
          shown.append(toyBlock(b));
          model.append(shown);
          const slot = element('span','ig-layer ig-next-space');
          slot.dataset.shape = b[0];
          mine.append(slot);
          return slot;
        });
        const rack = element('div','ig-block-rack');
        const tools = new Map();
        let level = 0;
        function guide() {
          slots[level].classList.add('ig-build-here');
          if (age < 5) model.children[level].classList.add('ig-build-example');
        }
        guide();
        order.forEach(b => {
          const item = button('ig-block-choice',() => {
            if (b !== layers[level]) return miss(item,tools.get(layers[level]));
            const slot = slots[level];
            slot.classList.remove('ig-next-space','ig-build-here');
            model.children[level].classList.remove('ig-build-example');
            slot.classList.add('ig-just-built');
            slot.append(toyBlock(b));
            level++;
            if (level === size) return finish(slot);
            guide();
            advance(wordsForVoice.stacked);
          },b[1]);
          item.append(toyBlock(b));
          tools.set(b,item);
          rack.append(item);
        });
        actions.append(rack);
      }
    };
  }
  const factories = {kana:kanaQuestion, number:numberQuestion, shape:shapeQuestion, memory:memoryQuestion,
    puzzle:puzzleQuestion, search:searchQuestion, blocks:blocksQuestion};
  function voiceLines() {
    const lines = new Set(Object.values(wordsForVoice));
    searchPlaces.forEach(place => place.items.forEach(([,name]) => lines.add(searchVoice(name))));
    for (const [word] of words) {
      if (earlyWords.includes(word)) lines.add(kanaText(word,3,false));
      lines.add(kanaText(word,4,false));
      lines.add(kanaText(word,5,true));
    }
    counters.forEach(([,name]) => lines.add(numberVoice(name)));
    [wordsForVoice.sum, ...counters.map(([,name]) => numberVoice(name))].forEach(line => lines.add(line + countInvite));
    countWords.forEach((word, i) => {
      lines.add(word);
      lines.add(countSuccess(i + 1,false));
      lines.add(countSuccess(i + 1,true));
    });
    for (const shape of shapes) {
      for (const color of colors) {
        ['color','shape','both'].forEach(kind => lines.add(shapeVoice(kind,shape,color)));
      }
    }
    return [...lines];
  }

  let active = null;
  function start({category = 'daily', age = 3, container, speak = () => {}, sfx = () => {}, onAnswer = () => {}, onComplete = () => {}, onExit = () => {}}) {
    if (active) active.destroy();
    age = [3,4,5].includes(Number(age)) ? Number(age) : 3;
    const topics = Object.hasOwn(factories, category) ? [category, category, category] : shuffle(Object.keys(factories)).slice(0,3);
    const questions = topics.map(topic => factories[topic](age));
    const root = element('section','ig-game');
    root.setAttribute('aria-label','おべんきょう');
    container.replaceChildren(root);
    let page = 0;
    let mistakes = 0;
    let done = false;
    let showing = Boolean(questions[0].reveal);
    let stopped = false;
    let currentUtterance = '';
    const end = callback => {
      if (stopped) return;
      controller.destroy();
      callback();
    };
    const controller = {
      destroy() {
        stopped = true;
        root.remove();
        if (active === controller) active = null;
      }
    };
    active = controller;

    function say(text) {
      currentUtterance = text;
      speak(text);
    }
    function render() {
      const q = questions[page];
      root.replaceChildren();
      root.dataset.subject = q.category;
      root.dataset.solved = 'false';
      const art = q.art || q.category;
      const backdrop = sceneryImage('stage-' + art + '.webp','ig-backdrop');
      const breeze = element('div','ig-breeze');
      breeze.setAttribute('aria-hidden','true');
      breeze.append(element('i'),element('i'),element('i'));
      const buddyWrap = button('ig-buddy-wrap',() => {
        if (stopped) return;
        buddyWrap.classList.remove('ig-buddy-tapped');
        void buddyWrap.offsetWidth;
        buddyWrap.classList.add('ig-buddy-tapped');
        say(currentUtterance);
      },'おともだちの こえを きく');
      const buddy = sceneryImage('buddy-' + art + '-idle.webp','ig-buddy');
      buddyWrap.append(buddy);
      const head = element('div','ig-head');
      const close = button('ig-control ig-exit',() => end(onExit),'あそびを とじる');
      close.append(element('span','ig-cross','×'));
      const step = element('div','ig-progress');
      step.setAttribute('role','img');
      step.setAttribute('aria-label','3もんのうち ' + (page+1) + 'もんめ');
      questions.forEach((_,i) => step.append(element('i','ig-bead' + (i < page ? ' ig-past' : i === page ? ' ig-now' : ''),'★')));
      const speaker = button('ig-control ig-speaker',() => say(currentUtterance),'もういちど きく');
      speaker.innerHTML = '<span aria-hidden="true">🔊</span>';
      head.append(close,step,speaker);
      const body = element('div','ig-body');
      const prompt = element('div','ig-prompt');
      const subject = element('div','ig-subject');
      const [symbol,worldName] = worlds[q.category];
      const categoryIcon = element('b','',symbol);
      categoryIcon.setAttribute('aria-hidden','true');
      subject.append(categoryIcon,document.createTextNode(worldName));
      const heading = element('h2','ig-question',showing ? 'よく みて おぼえてね' : q.prompt);
      heading.tabIndex = -1;
      const stage = element('div','ig-stage');
      let counted = 0;
      if (q.scene) stage.append(q.scene(showing, () => {
        if (stopped || done || q !== questions[page]) return 0;
        counted++;
        speak(countWords[counted - 1]);
        return counted;
      }));
      prompt.append(subject,heading);
      body.append(buddyWrap,prompt,stage);
      const actions = element('div','ig-actions');
      const status = element('p','ig-feedback');
      status.setAttribute('role','status');
      const dock = element('div','ig-dock');
      const foot = element('div','ig-foot');
      foot.append(status,dock);
      const festival = element('div','ig-festival');
      festival.setAttribute('aria-hidden','true');
      root.setAttribute('aria-label',titles[q.category] + 'の あそび');
      root.append(backdrop,breeze,head,body,actions,foot,festival);

      if (q.play) {
        q.play({root,stage,actions,prompt,miss,advance,finish});
        say(q.voice);
      } else if (showing) {
        const ready = button('ig-primary',() => {
          if (stopped || !showing) return;
          showing = false;
          sfx('tap');
          render();
        });
        ready.append(element('span','ig-button-icon','🐚'),document.createTextNode('おぼえた！'));
        actions.append(ready);
        say(wordsForVoice.remember);
      } else {
        const choices = element('div','ig-choices');
        choices.style.setProperty('--ig-options',String(q.options.length));
        let match;
        q.options.forEach(option => {
          const choice = button('ig-choice',() => {
            if (option.label === q.answer) finish(choice);
            else miss(choice,match);
          },option.label);
          if (option.label === q.answer) match = choice;
          choice.append(option.view());
          choices.append(choice);
        });
        actions.append(choices);
        if (q.reveal) {
          const peek = button('ig-recall',() => {
            if (stopped || done) return;
            showing = true;
            sfx('tap');
            render();
          });
          peek.append(element('span','','👀'),document.createTextNode('もういちど みる'));
          dock.append(peek);
        }
        if (q.category === 'number') {
          speak(q.voice + countInvite);
          currentUtterance = q.voice;
        } else say(q.voice);
      }
      heading.focus({preventScroll:true});

      function clearHint() {
        root.querySelectorAll('.ig-retry,.ig-guided').forEach(card => card.classList.remove('ig-retry','ig-guided'));
      }
      function miss(choice,right) {
        if (stopped || done || showing || q !== questions[page]) return;
        mistakes++;
        clearHint();
        sfx('tap');
        choice.classList.add('ig-retry');
        if (mistakes > 1) right.classList.add('ig-guided');
        status.textContent = mistakes > 1 ? 'ひかる ほうを さわってみよう' : 'もう いちど やってみよう';
        say(mistakes > 1 ? wordsForVoice.hint : wordsForVoice.retry);
        currentUtterance = q.voice;
      }
      function advance(line) {
        clearHint();
        status.textContent = '';
        sfx('tap');
        speak(line);
      }
      function finish(choice) {
        if (stopped || done || showing || q !== questions[page]) return;
        clearHint();
        done = true;
        root.dataset.solved = 'true';
        buddyWrap.classList.remove('ig-buddy-tapped');
        buddy.src = worldAsset('buddy-' + art + '-happy.webp');
        const star = step.children[page];
        star.classList.remove('ig-now');
        star.classList.add('ig-past','ig-star-won');
        step.setAttribute('aria-label',(page+1) + 'もん できたよ');
        celebrate(root,choice,festival,star);
        choice.classList.add('ig-matched');
        [...actions.querySelectorAll('button'),...stage.querySelectorAll('button')].forEach(card => {card.disabled = true;});
        status.textContent = q.category === 'number' ? countPraise(Number(q.answer)) : 'できたね！';
        status.classList.add('ig-happy');
        sfx(page === 2 ? 'complete' : 'correct');
        onAnswer({category: q.category, skill:q.skill, firstTry:mistakes === 0, question:q.voice, answer:q.answer});
        dock.replaceChildren();
        const last = page === 2;
        const next = button('ig-primary',() => {
          if (stopped || !done) return;
          sfx('tap');
          if (last) return end(onComplete);
          page++;
          mistakes = 0;
          done = false;
          showing = Boolean(questions[page].reveal);
          render();
        });
        next.append(element('span','ig-button-icon',last ? '🐚' : '▶'),document.createTextNode(last ? 'なかまに あう' : 'つぎへ'));
        dock.append(next);
        next.focus({preventScroll:true});
        say(q.category === 'number' ? countSuccess(Number(q.answer),last) : last ? wordsForVoice.end : wordsForVoice.next);
      }
    }
    render();
    return controller;
  }

  window.IslandGames = {start, voiceLines, destroy() {if (active) active.destroy();}};
})();
