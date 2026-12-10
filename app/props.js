(() => {
  'use strict';
  const pictures = {
    '🦆':'duck', '🐶':'dog', '🐰':'rabbit', '🍙':'rice-ball', '🐻':'bear',
    '🍉':'watermelon', '🌙':'moon', '🐱':'cat', '🌷':'tulip', '🐥':'chick',
    '⛵':'boat', '⭐':'star', '🍑':'peach', '❄️':'snowflake', '🍎':'apple', '🐊':'crocodile',
    '🐚':'shell', '🍓':'strawberry', '🌻':'sunflower', '🐼':'panda', '🐧':'penguin',
    '✏️':'pencil', '🍄':'mushroom', '🧶':'yarn', '🐨':'koala', '🐻‍❄️':'polar-bear',
    '🌤️':'sky', '🦋':'butterfly', '🐞':'ladybug', '⏰':'clock', '🍆':'eggplant', '🐔':'hen',
    '🧸':'teddy', '📓':'notebook', '🐍':'snake', '🫘':'beans', '🍊':'mandarin',
    '🔍':'magnifier', '👓':'glasses', '⛰️':'mountain', '🦁':'lion', '🍋':'lemon',
    '🚀':'rocket', '🐢':'turtle', '🐟':'fish', '🐠':'fish', '🐙':'octopus', '🦀':'crab', '🐬':'dolphin'
  };
  function image(symbol) {
    const item = pictures[symbol];
    if (!item) return null;
    const filename = 'prop-' + item + '.webp';
    const img = document.createElement('img');
    img.src = window.ISLAND_IMAGES?.[filename] || 'assets/' + filename;
    img.alt = '';
    img.draggable = false;
    return img;
  }
  window.KirariProps = Object.freeze({image});
})();
