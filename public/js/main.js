/* ToolShare Server - main.js (משותף לכל הדפים) */

function toggleMenu() {
  var nav = document.getElementById('mobile-nav');
  if (nav) nav.classList.toggle('open');
}

document.addEventListener('DOMContentLoaded', function () {
  // סגירת הודעת flash אוטומטית אחרי כמה שניות
  var flash = document.querySelector('.flash-message');
  if (flash) {
    setTimeout(function () {
      flash.style.transition = 'opacity .4s';
      flash.style.opacity = '0';
      setTimeout(function () { flash.style.display = 'none'; }, 400);
    }, 4000);
  }
});
