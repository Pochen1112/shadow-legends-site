/* ===========================================================
   影子傳奇劇團 — 多語言切換系統
   支援：繁體中文(zh) / English(en) / 日本語(ja) / 한국어(ko) / Français(fr)

   運作方式：
   1. 全站共用的文字（導覽列、頁尾、品牌名）放在下面的 COMMON 裡
   2. 每一頁自己的內文，放在該頁 <script> 裡的 window.PAGE_I18N 變數
   3. 所有要被翻譯的文字，HTML 元素上都要加 data-i18n="鍵名"
   4. 選擇的語言會存在瀏覽器 localStorage，換頁也會記住

   給不熟程式的同仁：
   - 如果要新增一個可翻譯的文字，先在 HTML 元素上加 data-i18n="自訂鍵名"
   - 再到這個檔案（或該頁的 PAGE_I18N）裡，五種語言各自填一行對應的翻譯
   - 鍵名（key）中英文都可以，但同一個檔案裡不能重複
   =========================================================== */

(function(){

  var LANGS = {
    zh:{ label:'繁體中文', short:'中文' },
    en:{ label:'English',  short:'EN'   },
    ja:{ label:'日本語',   short:'日本語' },
    ko:{ label:'한국어',   short:'한국어' },
    fr:{ label:'Français', short:'FR'   }
  };

  /* 全站共用文字：導覽列 / 品牌名 / 頁尾 / 常用按鈕 */
  var COMMON = {
    zh:{
      nav_home:'首頁 Home', nav_news:'最新消息 News', nav_booking:'校園/團體 預約活動',
      nav_photo:'活動劇照 Photo', nav_product:'文創品 Product', nav_contact:'聯絡 Contact', nav_game:'玩皮影 Play',
      nav_hakka:'【回憶泡影】客家皮影戲劇',
      brand_name:'影子傳奇劇團', brand_sub:'SHADOW LEGENDS DRAMA GROUP',
      btn_contact_us:'聯絡我們'
    },
    en:{
      nav_home:'Home', nav_news:'News', nav_booking:'Group &amp; School Bookings',
      nav_photo:'Photos', nav_product:'Shop', nav_contact:'Contact', nav_game:'Play',
      nav_hakka:'&ldquo;Bubbles of Memory&rdquo; Hakka Shadow Play',
      brand_name:'Shadow Legends', brand_sub:'SHADOW LEGENDS DRAMA GROUP',
      btn_contact_us:'Contact Us'
    },
    ja:{
      nav_home:'ホーム', nav_news:'お知らせ', nav_booking:'団体・学校予約',
      nav_photo:'活動写真', nav_product:'グッズ', nav_contact:'お問い合わせ', nav_game:'遊んでみよう',
      nav_hakka:'「回憶泡影」客家影絵劇',
      brand_name:'シャドウ・レジェンズ劇団', brand_sub:'SHADOW LEGENDS DRAMA GROUP',
      btn_contact_us:'お問い合わせ'
    },
    ko:{
      nav_home:'홈', nav_news:'소식', nav_booking:'단체·학교 예약',
      nav_photo:'활동 사진', nav_product:'상품', nav_contact:'문의', nav_game:'체험 게임',
      nav_hakka:'「회억포영」객가 그림자극',
      brand_name:'섀도우 레전드 극단', brand_sub:'SHADOW LEGENDS DRAMA GROUP',
      btn_contact_us:'문의하기'
    },
    fr:{
      nav_home:'Accueil', nav_news:'Actualités', nav_booking:'Réservations groupes / écoles',
      nav_photo:'Photos', nav_product:'Boutique', nav_contact:'Contact', nav_game:'Jouer',
      nav_hakka:'&laquo;&nbsp;Bulles de m&eacute;moire&nbsp;&raquo; Th&eacute;&acirc;tre d&rsquo;ombres hakka',
      brand_name:'Shadow Legends', brand_sub:'SHADOW LEGENDS DRAMA GROUP',
      btn_contact_us:'Contactez-nous'
    }
  };

  function getLang(){
    return localStorage.getItem('site-lang') || 'zh';
  }

  function setLang(code){
    localStorage.setItem('site-lang', code);
    applyLang();
  }

  function buildDict(){
    var lang = getLang();
    var common = COMMON[lang] || COMMON.zh;
    var pageAll = window.PAGE_I18N || {};
    var page = pageAll[lang] || pageAll.zh || {};
    var merged = {};
    for(var k in common){ merged[k] = common[k]; }
    for(var k2 in page){ merged[k2] = page[k2]; }
    return merged;
  }

  function applyLang(){
    var lang = getLang();
    var d = buildDict();

    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var key = el.getAttribute('data-i18n');
      if(d[key] !== undefined){ el.innerHTML = d[key]; }
    });

    var current = document.getElementById('langCurrent');
    if(current){ current.textContent = LANGS[lang].short; }

    document.querySelectorAll('.lang-menu button[data-lang]').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
  }

  function initSwitcher(){
    var btn = document.getElementById('langBtn');
    var menu = document.getElementById('langMenu');
    if(!btn || !menu) return;

    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var isOpen = !menu.hasAttribute('hidden');
      if(isOpen){
        menu.setAttribute('hidden','');
        btn.setAttribute('aria-expanded','false');
      } else {
        menu.removeAttribute('hidden');
        btn.setAttribute('aria-expanded','true');
      }
    });

    document.addEventListener('click', function(){
      menu.setAttribute('hidden','');
      btn.setAttribute('aria-expanded','false');
    });

    menu.querySelectorAll('button[data-lang]').forEach(function(b){
      b.addEventListener('click', function(e){
        e.stopPropagation();
        setLang(b.getAttribute('data-lang'));
        menu.setAttribute('hidden','');
        btn.setAttribute('aria-expanded','false');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    initSwitcher();
    applyLang();
  });

  /* 開放給其他程式呼叫（目前用不到，先留著方便之後擴充） */
  window.setSiteLang = setLang;

})();


/* ===========================================================
   版面小工具（每頁都會載入 i18n.js，所以放這裡就全站有效）
   1. 窄視窗的「漢堡選單」按鈕   2. 右下角「TOP 回到頂端」按鈕
   不需要在各頁 HTML 另外加東西；樣式在 css/style.css 的對應區塊
   =========================================================== */
(function(){
  function init(){
    /* ---- 1. 漢堡選單 ---- */
    var inner = document.querySelector('.header-inner');
    var nav = document.querySelector('nav.main-nav');
    if(inner && nav){
      var t = document.createElement('button');
      t.type = 'button';
      t.className = 'nav-toggle';
      t.setAttribute('aria-label','選單 Menu');
      t.setAttribute('aria-expanded','false');
      t.innerHTML = '<span></span><span></span><span></span>';
      inner.appendChild(t);

      function setOpen(open){
        nav.classList.toggle('open', open);
        t.classList.toggle('open', open);
        t.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      t.addEventListener('click', function(e){ e.stopPropagation(); setOpen(!nav.classList.contains('open')); });
      nav.addEventListener('click', function(e){ if(e.target.closest('a')) setOpen(false); });
      document.addEventListener('click', function(e){ if(!e.target.closest('.site-header')) setOpen(false); });
      window.addEventListener('resize', function(){ if(window.innerWidth > 1100) setOpen(false); });
    }

    /* ---- 2. 回到頂端 ---- */
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'back-to-top';
    b.setAttribute('aria-label','回到頂端 Back to top');
    b.innerHTML = '▲<br>TOP';
    document.body.appendChild(b);
    b.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
    function onScroll(){ b.classList.toggle('show', (window.pageYOffset || document.documentElement.scrollTop) > 300); }
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }
  if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
