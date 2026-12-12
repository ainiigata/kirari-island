/* Three small activities per visit. All child answers stay with the host app. */
(() => {
  'use strict';

  const titles = {
    kana: 'ひらがな', number: 'かず', shape: 'いろ・かたち', memory: 'ものおぼえ',
    puzzle: 'えあわせパズル', search: 'さがしえ', blocks: 'ブロック', maze:'めいろ', rhythm:'リズム', sort:'おかたづけ'
  };
  const worlds = {
    kana: ['✿', 'ことばの はなばたけ'], number: ['🐚', 'かずの はまべ'],
    shape: ['♜', 'つみきの おしろ'], memory: ['✦', 'たからの もり'],
    puzzle: ['🧩', 'えあわせ アトリエ'], search: ['🔍', 'しまの たんけんたい'],
    blocks: ['🧱', 'ブロック こうぼう'], maze:['🐢','かめの めいろ'], rhythm:['🎵','うみの おんがくかい'], sort:['🧺','なかまわけ']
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
    puzzle: 'すきな ピースを、ぴったり はまる ところに はこんでね。',
    fitted: 'ぴったり！ つぎの ピースは どれかな？'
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
    ['shape.webp','つみきの おしろ'], ['memory.webp','たからばこの くま'],
    ['puzzle.webp','かめの パズル'], ['search.webp','むしめがねの らっこ'],
    ['blocks.webp','つみきで あそぶ くま']
  ];
  let jigsawRound = 0;

  // Traverse each edge clockwise. Opposite signs on adjoining edges draw the
  // same curved cut in reverse, including when cells are taller than wide.
  function jigsawOutline(x, y, width, height, signs) {
    let path = 'M' + x + ' ' + y;
    for (const [edge, [dx,dy]] of [[width,0],[0,height],[-width,0],[0,-height]].entries()) {
      const length = Math.hypot(dx,dy);
      const sign = signs[edge];
      if (sign) {
        const unit = Math.min(width,height) / 100;
        const pin = (along, out) => {
          const u = .5 + along * unit / length;
          const v = out * sign * unit / length;
          return (x + u*dx + v*dy) + ' ' + (y + u*dy - v*dx);
        };
        path += ' L' + pin(-16,0) +
          ' C' + pin(-8,0) + ' ' + pin(-8,4) + ' ' + pin(-10,8) +
          ' C' + pin(-17,19) + ' ' + pin(-8,24) + ' ' + pin(0,24) +
          ' C' + pin(8,24) + ' ' + pin(17,19) + ' ' + pin(10,8) +
          ' C' + pin(8,4) + ' ' + pin(8,0) + ' ' + pin(16,0);
      }
      x += dx; y += dy;
      path += ' L' + x + ' ' + y;
    }
    return path + ' Z';
  }

  function jigsawSvg(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name,value] of Object.entries(attrs)) node.setAttribute(name, String(value));
    return node;
  }
  function puzzleQuestion(age) {
    const picture = pickFresh('puzzle-pictures',puzzlePictures);
    const cols = age === 5 ? 3 : 2;
    const rows = age === 3 ? 1 : 2;
    const size = cols * 100;
    const width = size / cols, height = size / rows;
    const polarity = () => Math.random() < .5 ? -1 : 1;
    const vertical = Array.from({length:rows}, () => Array.from({length:cols-1},polarity));
    const horizontal = Array.from({length:rows-1}, () => Array.from({length:cols},polarity));
    const cells = Array.from({length:rows*cols}, (_,i) => {
      const col = i % cols, row = Math.floor(i / cols), x = col*width, y = row*height;
      const signs = [
        row ? -horizontal[row-1][col] : 0, col < cols-1 ? vertical[row][col] : 0,
        row < rows-1 ? horizontal[row][col] : 0, col ? -vertical[row][col-1] : 0
      ];
      const path = jigsawOutline(x,y,width,height,signs);
      const [top,right,bottom,left] = signs.map(sign => sign > 0 ? 30 : 6);
      const looseBox = [x-left,y-top,width+left+right,height+top+bottom];
      const side = (cols===3 ? ['ひだり','まんなか','みぎ'] : ['ひだり','みぎ'])[col];
      const place = rows === 1 ? side : (row ? 'したの ' : 'うえの ') + side;
      return {id:i, x, y, path, looseBox, place};
    });
    return {
      category:'puzzle', skill:cells.length + 'ピースの絵を自由な順番で組み立てる', art:'kana',
      prompt:'えを つなげよう', voice:wordsForVoice.puzzle, answer:picture[1],
      play({root,stage,actions,bindMove,miss,advance,finish}) {
        const printId = 'jg-picture-' + (++jigsawRound);
        const pattern = jigsawSvg('pattern',{id:printId, width:size, height:size, patternUnits:'userSpaceOnUse'});
        pattern.append(jigsawSvg('image',{href:worldAsset(picture[0]), width:size, height:size, preserveAspectRatio:'xMidYMid slice'}));
        const defs = jigsawSvg('defs');
        defs.append(pattern);
        const sheet = jigsawSvg('svg',{class:'jg-defs', width:0, height:0, 'aria-hidden':true});
        sheet.append(defs);
        stage.append(sheet);
        // Both the loose piece and its socket use the exact same cut and image coordinates.
        function drawing(cell, loose) {
          const box = loose ? cell.looseBox : [cell.x,cell.y,width,height];
          const svg = jigsawSvg('svg',{class:'jg-image',viewBox:box.join(' '),'aria-hidden':true,focusable:false});
          svg.append(
            jigsawSvg('path',{d:cell.path,class:'jg-underlay'}),
            jigsawSvg('path',{d:cell.path,class:'jg-print',fill:'url(#'+printId+')'}),
            jigsawSvg('path',{d:cell.path,class:'jg-cut'})
          );
          return svg;
        }
        const model = element('figure','jg-model');
        model.append(sceneryImage(picture[0],''),element('figcaption','','おてほん'));
        const frame = element('div','jg-frame');
        const board = element('div','jg-board');
        board.setAttribute('role','group');
        board.setAttribute('aria-label',picture[1] + 'を つくる ところ');
        root.style.setProperty('--jg-cols',cols);
        root.style.setProperty('--jg-rows',rows);
        root.style.setProperty('--jg-guide',age === 3 ? '.55' : age === 4 ? '.28' : '.08');
        frame.append(board);
        stage.append(model,frame);
        const sockets = cells.map(cell => {
          const slot = element('button','jg-slot');
          slot.type = 'button';
          slot.dataset.slot = cell.id;
          slot.setAttribute('aria-label',cell.place + 'に はめる');
          slot.append(drawing(cell,false));
          board.append(slot);
          return slot;
        });
        const tray = element('div','jg-tray');
        tray.dataset.count = cells.length;
        tray.setAttribute('role','group');
        tray.setAttribute('aria-label','えの ピース');
        for (const cell of shuffle(cells)) {
          const piece = element('button','jg-piece');
          piece.type = 'button';
          piece.dataset.piece = cell.id;
          piece.setAttribute('aria-label',cell.place + 'の ピース');
          piece.setAttribute('aria-pressed','false');
          piece.append(drawing(cell,true));
          tray.append(piece);
        }
        actions.append(tray);
        let placed = 0;
        bindMove({
          source:'.jg-piece', target:'.jg-slot',
          select(source) {
            for (const item of tray.children) item.setAttribute('aria-pressed',String(item === source));
            board.classList.toggle('jg-ready',Boolean(source));
          },
          drop(source,target) {
            if (target.disabled || source.disabled) return false;
            if (source.dataset.piece !== target.dataset.slot) {
              miss(target,sockets[Number(source.dataset.piece)]);
              return false;
            }
            source.disabled = true;
            target.disabled = true;
            target.classList.add('jg-fitted');
            placed++;
            if (placed === cells.length) {
              board.classList.add('jg-complete');
              finish(target);
            } else {
              advance(wordsForVoice.fitted);
            }
            return true;
          }
        });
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
    {shape:'cube', name:'あかい しかく', color:'#e57261'},
    {shape:'arch', name:'あおい トンネル', color:'#58acc2'},
    {shape:'roof', name:'ももいろの やね', color:'#ec899e'},
    {shape:'bar', name:'きいろい はり', color:'#eab747', width:3},
    {shape:'dome', name:'みどりの まるやね', color:'#83ae6b'},
    {shape:'wall', name:'むらさきの おしろ', color:'#af89bf'}
  ];
  const constructionVoice = {
    free:'ブロックを ゆびで はこんで、すきな ものを つくろう。ふたつ おいたら、もっと つんでも、できた ボタンを おしても いいよ。',
    house:'すきな ばしょに おうちを つくろう。ブロックの うえに、やねを のせてみてね。',
    tunnel:'トンネルを つくろう。あおい トンネルを じめんに おいて、そのうえに すきな ブロックを のせてね。',
    bridge:'はしを つくろう。まんなかを あけて、ふたつの はしらに きいろい はりを わたしてね。',
    castle:'おしろを つくろう。たかさの ちがう ふたつの とうに、すきな やねを のせてね。',
    done:'できたら、みどりの できた ボタンを おしてね。',
    move:'その れつは いっぱい。べつの ところに おいてみよう。',
    clear:'おかたづけ できたね。'
  };
  const buildingGoals = {
    free:{title:'すきな ものを つくろう', example:[]},
    house:{title:'おうちを つくろう', example:[[0,0,'cube'],[0,1,'roof']]},
    tunnel:{title:'トンネルを つくろう', example:[[0,0,'arch'],[0,1,'cube']]},
    bridge:{title:'はしを かけよう', example:[[0,0,'cube'],[2,0,'cube'],[0,1,'bar']]},
    castle:{title:'おしろを つくろう', example:[[0,0,'cube'],[0,1,'roof'],[2,0,'arch'],[2,1,'cube'],[2,2,'dome']]}
  };
  const blockTypes = new Map(blocks.map(block => [block.shape,block]));
  const blockWidth = shape => blockTypes.get(shape).width || 1;
  const roofTypes = new Set(['roof','dome','wall']);
  function woodenShape(shape) {
    const toy = element('span','bc-brick bc-' + shape);
    toy.style.setProperty('--wood',blockTypes.get(shape).color);
    toy.setAttribute('aria-hidden','true');
    return toy;
  }
  function buildingIcon(key) {
    const marks = {
      free:'<path d="m4 12 3.8-4.2 2.7 2.7 3.9-6 5.6 8.3-4 6.7H8Z"/>',
      task:'<rect x="5" y="5" width="14" height="16" rx="3"/><path d="M9 5V3h6v2m-6 7 2 2 4-5"/>',
      undo:'<path d="m8 5-5 5 5 5m-4-5h9a6 6 0 1 1 0 12" transform="translate(0 -2)"/>',
      bin:'<path d="m3 10 2 9h14l2-9H3Zm3 0 2-6h8l2 6M9 13v3m6-3v3"/>',
      check:'<path d="m4 12 5 5L20 6"/>'
    };
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+marks[key]+'</svg>';
  }
  function blocksQuestion(age) {
    const columns = age === 3 ? 4 : 5;
    const rows = age === 5 ? 4 : 3;
    const task = age === 3 ? 'free' : pickFresh('building-task-' + age,
      age === 4 ? ['house','tunnel'] : ['bridge','castle']);
    const stock = age === 3 ? blocks.slice(0,4) : blocks;
    const question = {
      category:'blocks', art:'shape', skill:'積み木の構成と空間把握',
      prompt:buildingGoals[task].title, voice:constructionVoice[task], answer:'',
      play({root,stage,actions,bindMove,miss,sfx,speak,finish}) {
        let goal = task, pieces = [], selected = null, nextId = 1;
        const history = [];
        const shop = element('div','bc-workshop');
        shop.style.setProperty('--bc-cols',columns);
        shop.style.setProperty('--bc-rows',rows);
        const header = element('div','bc-worktop');
        const plan = element('div','bc-plan');
        const modes = element('div','bc-modes');
        header.append(plan,modes);
        const field = element('div','bc-field');
        field.setAttribute('role','group');
        field.setAttribute('aria-label','つみきの ひろば');
        const lanes = element('div','bc-lanes');
        const buildings = element('div','bc-buildings');
        const plinth = element('div','bc-plinth');
        const layerNames = ['いち','に','さん','よん','ご'];
        const pads = Array.from({length:columns},(_,col)=>{
          const pad = button('bc-pad bc-destination',()=>{},layerNames[col]+'ばんの ばしょに おく');
          pad.dataset.col=col;
          pad.innerHTML='<span aria-hidden="true">＋</span>';
          lanes.append(pad);
          return pad;
        });
        field.append(lanes,buildings);
        shop.append(header,field,plinth); stage.append(shop);
        const shelf = element('div','bc-shelf');
        shelf.setAttribute('role','group'); shelf.setAttribute('aria-label','つみきばこ');
        stock.forEach(type=>{
          const choice = button('bc-choice bc-source',()=>{},type.name);
          choice.dataset.shape=type.shape;
          choice.append(woodenShape(type.shape)); shelf.append(choice);
        });
        const controls = element('div','bc-controls');
        const undo = button('bc-undo',()=>{
          if(!history.length)return;
          deselect(); pieces=history.pop();
          sfx('tap'); redraw();
        },'ひとつ もどす');
        undo.innerHTML=buildingIcon('undo')+'<span>もどす</span>';
        const bin = button('bc-bin bc-destination',()=>{},'えらんだ つみきを かたづける');
        bin.innerHTML=buildingIcon('bin')+'<span>かたづけ</span>';
        const doneButton = button('bc-done',()=>{
          if(!meetsGoal()){
            const hint=goal==='free' ? shelf.querySelector('button') : plan;
            miss(doneButton,hint,constructionVoice[goal]);
            return;
          }
          deselect();
          question.answer=buildingGoals[goal].title+'（'+pieces.length+'こ、'+
            Math.max(...pieces.map(p=>p.level+1))+'だん）';
          finish(doneButton);
        },'できた！');
        doneButton.innerHTML=buildingIcon('check')+'<span>できた！</span>';
        controls.append(undo,bin,doneButton);
        actions.append(shelf,controls);

        function heightAt(col,layout) {
          return layout.reduce((h,p)=>col>=p.col && col<p.col+blockWidth(p.shape) ?
            Math.max(h,p.level+1) : h,0);
        }
        function landingLevel(col,width,layout) {
          return Math.max(...Array.from({length:width},(_,i)=>heightAt(col+i,layout)));
        }
        // Settle from the ground up when a support is carried elsewhere.
        function without(id) {
          const layout=[];
          pieces.filter(p=>p.id!==id).sort((a,b)=>a.level-b.level).forEach(p=>{
            const level=landingLevel(p.col,blockWidth(p.shape),layout);
            layout.push({...p,level});
          });
          return layout;
        }
        function save() {
          history.push(pieces);
        }
        function covers(p,col) {return p.col<=col && col<p.col+blockWidth(p.shape);}
        function at(col,level) {return pieces.find(p=>p.level===level && covers(p,col));}
        function meetsGoal() {
          if(goal==='free')return pieces.length>=2;
          if(goal==='house')return pieces.some(p=>roofTypes.has(p.shape) && p.level>0);
          if(goal==='tunnel')return pieces.some(p=>p.shape==='arch' && p.level===0 && at(p.col,1));
          if(goal==='bridge')return pieces.some(p=>p.shape==='bar' && p.level>0 &&
            at(p.col,p.level-1) && at(p.col+2,p.level-1) &&
            !Array.from({length:p.level},(_,i)=>at(p.col+1,i)).some(Boolean));
          const tops=pieces.filter(p=>roofTypes.has(p.shape) && p.level>0 &&
            heightAt(p.col,pieces)===p.level+1);
          return tops.some(a=>tops.some(b=>a.col!==b.col && a.level!==b.level));
        }
        function setSelected(el) {
          if(selected){selected.classList.remove('bc-picked');selected.setAttribute('aria-pressed','false');}
          selected=el;
          if(el){el.classList.add('bc-picked');el.setAttribute('aria-pressed','true');}
          shop.classList.toggle('bc-holding',Boolean(el));
          bin.disabled=!el?.dataset.uid;
        }
        function place(source,target) {
          const id=Number(source.dataset.uid)||0;
          const current=id ? pieces.find(p=>p.id===id) : null;
          if(id && !current)return;
          if(target===bin) {
            if(!current)return false;
            save();pieces=without(id);redraw();sfx('tap');speak(constructionVoice.clear);return;
          }
          const shape=source.dataset.shape;
          const width=blockWidth(shape);
          const col=Math.min(Number(target.dataset.col),columns-width);
          if(!Number.isInteger(col)||col<0)return false;
          if(current?.col===col)return;
          const settled=current ? without(id) : pieces;
          const level=landingLevel(col,width,settled);
          if(level>=rows){speak(constructionVoice.move);return false;}
          const wasReady=meetsGoal();
          save();pieces=[...settled,{id:id||nextId++,shape,col,level}];
          redraw(id||nextId-1);
          sfx('tap');
          if(!wasReady && meetsGoal())speak(constructionVoice.done);
        }
        const deselect=bindMove({source:'.bc-source',target:'.bc-destination',select:setSelected,drop:place});
        function redraw(freshId) {
          buildings.replaceChildren();
          const ready=meetsGoal();
          for(const p of pieces) {
            const type=blockTypes.get(p.shape);
            const b=button('bc-placed bc-source',()=>{},layerNames[p.col]+'ばんの '+(p.level+1)+'だんめの '+type.name);
            Object.assign(b.dataset,{shape:p.shape,uid:String(p.id),col:String(p.col),level:String(p.level)});
            b.style.setProperty('--bc-col',p.col);b.style.setProperty('--bc-level',p.level);
            b.style.setProperty('--bc-span',blockWidth(p.shape));
            if(p.id===freshId)b.classList.add('bc-land');
            b.append(woodenShape(p.shape));
            for(let dx=0;dx<blockWidth(p.shape);dx++){
              const hit=element('span','bc-part bc-destination');
              hit.dataset.col=p.col+dx;hit.setAttribute('aria-hidden','true');b.append(hit);
            }
            buildings.append(b);
          }
          undo.disabled=!history.length;
          bin.disabled=true;
          // A first tap in the stock can never count as building anything.
          doneButton.disabled=pieces.length<2;
          doneButton.classList.toggle('bc-ready',ready);
          pads.forEach((pad,i)=>pad.style.setProperty('--bc-height',heightAt(i,pieces)));
        }
        function showPlan() {
          shop.dataset.goal=goal;
          question.voice=constructionVoice[goal];
          root.querySelector('.ig-question').textContent=buildingGoals[goal].title;
          plan.replaceChildren();
          if(goal==='free') {
            plan.hidden=true;
          } else {
            plan.hidden=false;plan.setAttribute('role','img');
            plan.setAttribute('aria-label',buildingGoals[goal].title+'、つくりかたの れい');
            const label=element('span','bc-plan-label','おだい');
            const sample=element('span','bc-sketch');
            const example=buildingGoals[goal].example;
            const h=Math.max(...example.map(([,y])=>y))+1;
            const w=Math.max(...example.map(([x,,s])=>x+blockWidth(s)));
            sample.style.setProperty('--mini-cols',w);sample.style.setProperty('--mini-rows',h);
            for(const [x,y,shape] of example) {
              const brick=woodenShape(shape);
              brick.style.gridColumn=(x+1)+' / span '+blockWidth(shape);
              brick.style.gridRow=String(h-y);sample.append(brick);
            }
            plan.append(label,sample);
          }
          modes.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',
            String((goal==='free')===(btn.dataset.mode==='free'))));
        }
        if(age>3){
          for(const [mode,label,mark] of [['task','おだい','task'],['free','じゆう','free']]){
            const b=button('bc-mode-'+mode,()=>{
              const newGoal=mode==='free' ? 'free' : task;
              if(goal===newGoal)return;
              deselect();goal=newGoal;showPlan();redraw();speak(constructionVoice[goal]);
            },label);
            b.dataset.mode=mode;b.innerHTML=buildingIcon(mark)+'<span>'+label+'</span>';modes.append(b);
          }
        }
        showPlan();redraw();
      }
    };
    return question;
  }
  function mazeQuestion(age) {
    const size = age === 3 ? 3 : age === 4 ? 4 : 5;
    const links = Array.from({length:size * size}, () => []);
    const neighbors = index => [index % size ? index - 1 : -1,
      index % size < size - 1 ? index + 1 : -1, index - size, index + size]
      .filter(next => next >= 0 && next < links.length);
    const visited = new Set([0]);
    function carve(index) {
      for (const next of shuffle(neighbors(index))) {
        if (visited.has(next)) continue;
        visited.add(next);
        links[index].push(next);
        links[next].push(index);
        carve(next);
      }
    }
    carve(0);
    const goal = links.length - 1;
    function route(index, from = -1) {
      if (index === goal) return [index];
      for (const next of links[index]) {
        if (next === from) continue;
        const rest = route(next,index);
        if (rest) return [index,...rest];
      }
    }
    const path = route(0);
    const shells = new Set(path.slice(1,-1).filter((_,i)=>i % 3 === 0));
    const voice = 'となりの みちを さわって、かめを うみへ つれていこう。';
    return {category:'maze', art:'search', prompt:'かめを うみへ！', voice, skill:'空間認識と経路探索', answer:'海に到着',
      play({stage,finish,miss,sfx}) {
        let current = 0, finger = null;
        const visitedCells = new Set([0]);
        const board = element('div','ig-mini-maze');
        board.style.setProperty('--size',size);
        const cells = links.map((paths,index) => {
          const cell = button('ig-maze-cell',() => move(index,true),(index === goal ? 'うみ、' : '')+(Math.floor(index/size)+1)+'だん '+(index%size+1)+'ばん');
          cell.dataset.cell = index;
          const sides = {top:index-size,bottom:index+size,left:index-1,right:index+1};
          for (const [side,next] of Object.entries(sides)) {
            const wraps = side==='left' && index%size===0 || side==='right' && index%size===size-1;
            if (!wraps && paths.includes(next)) cell.style['border'+side[0].toUpperCase()+side.slice(1)+'Color']='transparent';
          }
          return cell;
        });
        function move(index, deliberate) {
          if (current === goal || current === index) return;
          if (!links[current].includes(index)) {
            if (deliberate) miss(cells[index],cells[links[current][0]],'つながった みちを さわってね。');
            return;
          }
          current = index;
          visitedCells.add(index);
          const collected = shells.has(index) && !found.has(index);
          if (collected) found.add(index);
          paint();
          if (index === goal) finish(cells[index]);
          else sfx(collected ? 'shellBeat' : 'tap');
        }
        const found = new Set();
        const bag = element('div','ig-maze-bag');
        function paint() {
          bag.textContent = '🐚 '.repeat(found.size) + '○ '.repeat(shells.size-found.size);
          cells.forEach((cell,index) => {
            cell.dataset.near = links[current].includes(index);
            cell.dataset.trail = visitedCells.has(index);
            cell.textContent = index===current ? '🐢' : index===goal ? '🌊' : shells.has(index) && !found.has(index) ? '🐚' : '';
            cell.setAttribute('aria-current',String(index===current));
          });
        }
        board.append(...cells);
        board.addEventListener('pointerdown',event=>{
          if (!event.isPrimary || Number(event.target.dataset.cell)!==current || current===goal) return;
          finger = event.pointerId;
          board.setPointerCapture(finger);
        });
        board.addEventListener('pointermove',event=>{
          if (finger!==event.pointerId) return;
          const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('.ig-maze-cell');
          if (board.contains(cell)) move(Number(cell.dataset.cell),false);
        });
        board.addEventListener('lostpointercapture',()=>{finger=null;});
        stage.append(bag,board);
        paint();
      }};
  }

  function rhythmQuestion(age) {
    const pads = ['🥁','🪇','🔔'];
    const beats = Array.from({length:age-1}, () => Math.floor(Math.random()*(age===3 ? 2 : 3)));
    return {category:'rhythm', art:'number', prompt:'おとを まねしよう', voice:'きいてから、おなじ じゅんばんに ならしてね。', skill:'聴覚と順序の記憶', answer:beats.map(i=>pads[i]).join(''),
      play({stage,actions,finish,miss,root,sfx}) {
        let step = 0, playing = false, turn = -1;
        const cue = element('div','ig-rhythm-cue','👂');
        cue.setAttribute('aria-hidden','true');
        const notes = ['shellBeat','fishBeat','dolphinBeat'];
        const row = element('div','ig-extra-row');
        const score = element('div','ig-extra-score');
        score.setAttribute('aria-label','できた おとの かず');
        const keys = pads.slice(0,age===3 ? 2 : 3).map((face,i) => {
          const key = button('ig-extra-key',() => {
            if (playing) return;
            sfx(notes[i]);
            if (beats[step] !== i) {
              miss(key,keys[beats[step]],'もういちど きいてみよう。');
              return;
            }
            step++;
            paint();
            if (step === beats.length) finish(key);
          },['たいこ','マラカス','すず'][i]);
          key.textContent = face;
          key.disabled = true;
          return key;
        });
        const listen = button('ig-primary', async () => {
          if (playing) return;
          playing = true;
          listen.disabled = true;
          keys.forEach(key=>key.disabled=true);
          step = 0;
          paint();
          cue.textContent='👂';
          for (const [index,i] of beats.entries()) {
            if (!root.isConnected) return;
            turn=index;
            paint();
            keys[i].classList.add('ig-note-lit');
            sfx(notes[i]);
            await new Promise(resolve=>setTimeout(resolve,400));
            keys[i].classList.remove('ig-note-lit');
            await new Promise(resolve=>setTimeout(resolve,170));
          }
          playing = false;
          turn=-1;
          cue.textContent='🎶';
          paint();
          if (!root.isConnected) return;
          listen.disabled = false;
          listen.textContent='🔊 もういちど きく';
          keys.forEach(key=>key.disabled=false);
        });
        listen.textContent = '🔊 おとを きく';
        function paint(){
          score.replaceChildren(...beats.map((beat,i)=>{
            const mark=element('span','ig-rhythm-beat',i < step || i===turn ? pads[beat] : '♪');
            mark.dataset.lit=String(i===turn);
            mark.dataset.played=String(i < step);
            return mark;
          }));
        }
        row.append(...keys);
        stage.append(cue,score,row);
        actions.append(listen);
        paint();
      }};
  }

  function sortQuestion(age) {
    const sets = [['🍎','🍌','🍇','🍓'],['🐠','🐙','🐬','🐢'],['🚗','🚲','🚂','🚌'],['🧦','👕','👗','👟'],['🌷','🌻','🌼','🌹']];
    const names = ['くだもの','うみの なかま','のりもの','みにつける もの','おはな'];
    const groups = shuffle([0,1,2,3,4]).slice(0,age===3 ? 2 : 3);
    const items = shuffle(groups.flatMap(group=>shuffle(sets[group]).slice(0,age-2).map(face=>({face,group}))));
    const voice = 'えを えらんで、なかまの かごに いれよう。';
    return {category:'sort', art:'shape', prompt:'どの かごに いれる？', voice, skill:'意味による仲間分け', answer:'全部の絵を仲間分け',
      play({stage,actions,finish,miss,bindMove,sfx}) {
        const tray = element('div','ig-extra-row ig-sort-tray');
        const bins = element('div','ig-extra-row');
        let remaining = items.length;
        items.forEach(({face,group}) => {
          const piece = button('ig-extra-key ig-sort-piece',()=>{},face);
          piece.dataset.group = group;
          const picture=window.KirariProps?.image(face,face);
          piece.append(picture || document.createTextNode(face));
          piece.dataset.face=face;
          tray.append(piece);
        });
        groups.forEach(group=>{
          const bin = button('ig-extra-key ig-sort-bin',()=>{},names[group]+'の かご');
          bin.dataset.group = group;
          bin.style.setProperty('--basket-tone',['#ff8d86','#55cfd4','#f0be51','#b79eff','#9adb83'][group]);
          bin.append(element('span','ig-bin-marker',sets[group][0]),element('small','ig-bin-items'));
          bins.append(bin);
        });
        stage.append(tray);
        actions.append(bins);
        bindMove({source:'.ig-sort-piece',target:'.ig-sort-bin',
          select(piece){tray.querySelectorAll('.ig-sort-piece').forEach(key=>key.setAttribute('aria-pressed',String(key===piece)));},
          drop(piece,bin){
            if (piece.dataset.group !== bin.dataset.group) {
              miss(bin,bins.querySelector('[data-group="'+piece.dataset.group+'"]'),'おなじ なかまを さがしてね。');
              return false;
            }
            const item=element('span','ig-sorted-item',piece.dataset.face);
            bin.querySelector('small').append(item);
            piece.remove();
            if (--remaining === 0) finish(bin);
            else sfx('tap');
          }});
      }};
  }

  const factories = {kana:kanaQuestion, number:numberQuestion, shape:shapeQuestion, memory:memoryQuestion,
    puzzle:puzzleQuestion, search:searchQuestion, blocks:blocksQuestion,
    maze:mazeQuestion, rhythm:rhythmQuestion, sort:sortQuestion};
  function voiceLines() {
    const lines = new Set([...Object.values(wordsForVoice), ...Object.values(constructionVoice)]);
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

  // Dragging and choosing a piece followed by a destination use the same move.
  function bindBoardMove(root, signal, {source, target, select, drop}) {
    let selected = null, gesture = null, over = null, suppressClick = false;
    const options = {signal};
    function match(node, selector) {
      const el = node?.closest?.(selector);
      return el && root.contains(el) && !el.disabled ? el : null;
    }
    function choose(el) {
      selected = el;
      select(el);
    }
    function highlight(el) {
      if (el === over) return;
      over?.classList.remove('ig-drop-over');
      over = el;
      el?.classList.add('ig-drop-over');
    }
    function release() {
      if (!gesture) return;
      const {piece, pointerId, ghost} = gesture;
      gesture = null;
      ghost?.remove();
      piece.classList.remove('ig-move-origin');
      if (piece.hasPointerCapture(pointerId)) piece.releasePointerCapture(pointerId);
      highlight(null);
    }
    function cancel() {
      release();
      choose(null);
    }
    function place(zone) {
      if (!selected || !root.contains(selected) || selected.disabled || !zone) return;
      if (drop(selected, zone) !== false) choose(null);
    }
    root.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || gesture) return;
      suppressClick = false;
      const piece = match(event.target, source);
      if (!piece || root.dataset.solved === 'true') return;
      const box = piece.getBoundingClientRect();
      gesture = {piece, box, pointerId:event.pointerId, x:event.clientX, y:event.clientY, ghost:null};
    }, options);
    window.addEventListener('pointermove', event => {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const {piece, box, x, y} = gesture;
      if (!gesture.ghost) {
        if (Math.hypot(event.clientX - x, event.clientY - y) < 6) return;
        choose(piece);
        const ghost = piece.cloneNode(true);
        ghost.removeAttribute('id');
        ghost.tabIndex = -1;
        ghost.inert = true;
        ghost.setAttribute('aria-hidden','true');
        ghost.classList.add('ig-carry-ghost');
        ghost.style.setProperty('--carry-width',box.width + 'px');
        ghost.style.setProperty('--carry-height',box.height + 'px');
        root.append(ghost);
        gesture.ghost = ghost;
        piece.classList.add('ig-move-origin');
        if (piece.isConnected) piece.setPointerCapture(event.pointerId);
      }
      gesture.ghost.style.transform = 'translate3d(' + (box.left + event.clientX - x) + 'px,' + (box.top + event.clientY - y) + 'px,0)';
      highlight(match(document.elementFromPoint(event.clientX,event.clientY),target));
    }, options);
    window.addEventListener('pointerup', event => {
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const dragging = Boolean(gesture.ghost);
      const zone = dragging ? match(document.elementFromPoint(event.clientX,event.clientY),target) : null;
      release();
      if (dragging) {
        suppressClick = true;
        if (zone) place(zone); else choose(null);
      }
    }, options);
    window.addEventListener('pointercancel', event => {
      if (gesture?.pointerId === event.pointerId) cancel();
    }, options);
    window.addEventListener('lostpointercapture', event => {
      // Touch initially belongs to the artwork under the finger. Its capture
      // loss is expected when the enclosing piece takes over the drag.
      if (gesture?.pointerId === event.pointerId && event.target === gesture.piece &&
          !gesture.piece.hasPointerCapture(event.pointerId)) cancel();
    }, options);
    root.addEventListener('click', event => {
      if (suppressClick && event.detail !== 0) {
        suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (root.dataset.solved === 'true') return;
      const piece = match(event.target,source);
      const zone = match(event.target,target);
      if (selected && zone && selected !== piece) place(zone);
      else if (piece) choose(piece === selected ? null : piece);
    }, {capture:true,signal});
    root.addEventListener('dragstart',e => {if (match(e.target,source)) e.preventDefault();},options);
    root.addEventListener('contextmenu',e => {if (match(e.target,source)) e.preventDefault();},options);
    root.addEventListener('keydown',e => {if (e.key === 'Escape') cancel();},options);
    window.addEventListener('blur', cancel, options);
    document.addEventListener('visibilitychange', () => {if (document.hidden) cancel();}, options);
    signal.addEventListener('abort', cancel, {once:true});
    return cancel;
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
    let moveEvents;
    const end = callback => {
      if (stopped) return;
      controller.destroy();
      callback();
    };
    const controller = {
      destroy() {
        stopped = true;
        moveEvents?.abort();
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
      moveEvents?.abort();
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
        q.play({root,stage,actions,prompt,miss,advance,finish,sfx,speak:say,bindMove(handlers) {
          moveEvents = new AbortController();
          return bindBoardMove(root,moveEvents.signal,handlers);
        }});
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
      function miss(choice,right,spokenHint) {
        if (stopped || done || showing || q !== questions[page]) return;
        mistakes++;
        clearHint();
        sfx('tap');
        choice.classList.add('ig-retry');
        if (mistakes > 1) right.classList.add('ig-guided');
        status.textContent = spokenHint ? q.prompt : mistakes > 1 ? 'ひかる ほうを さわってみよう' : 'もう いちど やってみよう';
        say(spokenHint || (mistakes > 1 ? wordsForVoice.hint : wordsForVoice.retry));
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
