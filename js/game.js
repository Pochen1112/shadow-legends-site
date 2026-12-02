/* ===========================================================
   組裝皮影戲偶小遊戲 — game.js（多角色版）
   -----------------------------------------------------------
   【這個遊戲怎麼運作】
   玩家先選一個角色，再把右邊零件盤的零件，拖到戲偶身上「對的位置」，
   一層一層疊起來。全部放好後可以「點燈」，戲偶的關節會各自擺動。

   【檔案結構（要改角色時看這裡）】
   CHARS 裡每個角色是一個物件：
     viewBox  畫布大小 [寬, 高]
     mirror   true = 下面的圖原本畫成面向「右」，程式會自動翻成面向「左」
              （之後換成劇團真正的圖，如果圖本身就面向左，把它改成 false）
     base     不屬於零件的底圖（例如撐戲偶的竹竿）
     parts    零件陣列。每個零件：
                id    代號（不要重複）
                key   名稱的翻譯鍵（在 game.html 的 PAGE_I18N 裡）
                sfx   名稱後面加的文字（例如第幾節），可省略
                slot  零件在畫布上的位置大小 { x, y, w, h }
                ghost 還沒放時的虛線提示形狀
                svg   零件本身的圖形
     tree     「由下往上疊」的順序，也是關節的連動關係。
              陣列裡越後面的越在上面；children 裡的零件會跟著父零件一起轉動。
              pivot = 旋轉中心座標、amp = 擺動角度、delay = 延遲秒數（點燈後才會動）

   【想把零件換成真實去背圖片】
     把該零件的 svg 改成 '<image href="images/遊戲/頭.png" x="100" y="18" width="100" height="135"/>'
     x、y、width、height 要跟 slot 一致。
   =========================================================== */
(function(){
  var OL = '#2b1a12';        /* 輪廓線 */
  var HOLE = '#fff3d6';      /* 皮影鏤空透光的小洞 */
  var SKIN = '#f2d4b0';
  var SLEEVE = '#e6a23c';

  function $(id){ return document.getElementById(id); }

  /* ---------------------------------------------------------
     角色一：人物（側面，原圖面向右，程式自動翻成面向左）
     疊放順序（由下到上）：頭 → 裝飾手 → 後腳 → 身體 → 前腳 → 上手臂 → 前手臂 → 手掌
     --------------------------------------------------------- */
  var HUMAN = {
    id:'human', nameKey:'char_human', viewBox:[300,460], mirror:true,
    base:'<line x1="141" y1="124" x2="141" y2="458" stroke="#7a5a38" stroke-width="5" stroke-linecap="round"/>',
    parts:[
      { id:'head', key:'p_head', slot:{x:100,y:18,w:100,h:135},
        ghost:'<ellipse cx="152" cy="84" rx="42" ry="48"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'
          + '<polygon points="138,110 162,110 166,150 134,150" fill="'+SKIN+'"/>'
          + '<circle cx="130" cy="34" r="13" fill="#1d1a24"/>'
          + '<path d="M120,92 C112,66 124,44 152,42 C172,42 184,56 184,76 L184,84 L195,94 L186,100 L187,109 C185,119 174,125 160,127 C138,129 124,114 120,92 Z" fill="'+SKIN+'"/>'
          + '<path d="M118,98 C106,62 124,38 154,40 C176,40 187,56 184,70 C170,60 150,58 138,70 C132,80 130,92 129,106 C124,104 120,102 118,98 Z" fill="#1d1a24"/>'
          + '<rect x="122" y="42" width="16" height="7" rx="2" fill="#c0392b"/>'
          + '<path d="M132,52 L183,67" fill="none" stroke="#c0392b" stroke-width="6"/>'
          + '<ellipse cx="141" cy="93" rx="6" ry="9" fill="'+SKIN+'"/></g>'
          + '<ellipse cx="172" cy="81" rx="5.5" ry="3.8" fill="#fff" stroke="'+OL+'" stroke-width="1.8"/><circle cx="174.5" cy="81" r="2.2" fill="'+OL+'"/>'
          + '<path d="M163,73 L183,71" fill="none" stroke="'+OL+'" stroke-width="3.5" stroke-linecap="round"/>'
          + '<path d="M181,109 L189,107" fill="none" stroke="'+OL+'" stroke-width="3" stroke-linecap="round"/>'
          + '<circle cx="165" cy="99" r="5" fill="#f4a3a0" opacity=".7"/>' },

      { id:'deco', key:'p_deco', slot:{x:82,y:150,w:72,h:158},
        ghost:'<path d="M144,162 Q118,206 108,258" stroke-dasharray="7 6"/><rect x="92" y="262" width="22" height="42" rx="4"/>',
        svg:'<path d="M144,162 Q118,206 108,258" fill="none" stroke="'+OL+'" stroke-width="24" stroke-linecap="round"/>'
          + '<path d="M144,162 Q118,206 108,258" fill="none" stroke="#c9822a" stroke-width="17" stroke-linecap="round"/>'
          + '<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"><polygon points="97,262 113,262 120,304 90,304" fill="#c0392b"/>'
          + '<circle cx="106" cy="262" r="10" fill="'+SKIN+'"/></g>'
          + '<g stroke="'+HOLE+'" stroke-width="2.5" stroke-linecap="round"><path d="M103,274 L101,298 M108,274 L108,298 M113,274 L115,298"/></g>' },

      { id:'legb', key:'p_legb', slot:{x:112,y:254,w:62,h:186},
        ghost:'<path d="M128,258 L152,258 L148,412 L126,412 Z"/><path d="M120,408 L150,408 C158,408 166,418 168,428 L168,434 L116,434 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<polygon points="128,258 152,258 148,412 126,412" fill="#2f5aa8"/>'
          + '<path d="M120,408 L150,408 C158,408 166,418 168,428 L168,434 L116,434 Z" fill="'+OL+'"/>'
          + '<rect x="127" y="398" width="22" height="8" fill="#e6b422"/></g>'
          + '<g fill="'+HOLE+'"><circle cx="139" cy="330" r="3.5"/><circle cx="138" cy="372" r="3.5"/></g>' },

      { id:'body', key:'p_body', slot:{x:115,y:135,w:75,h:175},
        ghost:'<path d="M130,142 L160,142 C170,150 174,170 172,190 L174,230 L180,300 L124,300 L128,230 C126,200 126,170 130,142 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<path d="M130,142 L160,142 C170,150 174,170 172,190 L174,230 L180,300 L124,300 L128,230 C126,200 126,170 130,142 Z" fill="#1f8a8a"/>'
          + '<path d="M125,284 L181,284 L182,300 L124,300 Z" fill="#e6b422"/>'
          + '<path d="M126,230 L175,230 L175,246 L126,246 Z" fill="#b83a2e"/>'
          + '<circle cx="171" cy="238" r="8" fill="#e6b422"/></g>'
          + '<path d="M137,143 L168,180" fill="none" stroke="'+HOLE+'" stroke-width="5" stroke-linecap="round"/>'
          + '<g fill="'+HOLE+'"><circle cx="146" cy="200" r="4"/><circle cx="158" cy="214" r="3.5"/><circle cx="142" cy="264" r="4"/><circle cx="160" cy="268" r="3.5"/><circle cx="150" cy="184" r="3"/></g>' },

      { id:'legf', key:'p_legf', slot:{x:142,y:260,w:70,h:180},
        ghost:'<path d="M154,268 L180,268 L182,412 L156,412 Z"/><path d="M150,404 L186,404 C198,404 206,414 208,424 L208,434 L146,434 L146,414 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<polygon points="154,268 180,268 182,412 156,412" fill="#2f5aa8"/>'
          + '<rect x="152" y="266" width="30" height="11" fill="#e6b422"/>'
          + '<path d="M150,404 L186,404 C198,404 206,414 208,424 L208,434 L146,434 L146,414 Z" fill="'+OL+'"/>'
          + '<rect x="156" y="396" width="26" height="8" fill="#e6b422"/></g>'
          + '<g fill="'+HOLE+'"><circle cx="167" cy="304" r="3.5"/><circle cx="168" cy="340" r="3.5"/><circle cx="168" cy="376" r="3.5"/></g>' },

      { id:'upper', key:'p_upper', slot:{x:134,y:148,w:56,h:96},
        ghost:'<path d="M150,162 L176,224" stroke-dasharray="7 6"/><circle cx="150" cy="162" r="9"/>',
        svg:'<path d="M150,162 L176,224" fill="none" stroke="'+OL+'" stroke-width="27" stroke-linecap="round"/>'
          + '<path d="M150,162 L176,224" fill="none" stroke="'+SLEEVE+'" stroke-width="20" stroke-linecap="round"/>'
          + '<circle cx="150" cy="162" r="4" fill="'+HOLE+'" stroke="'+OL+'" stroke-width="2"/>' },

      { id:'fore', key:'p_fore', slot:{x:160,y:186,w:76,h:56},
        ghost:'<polygon points="171.8,213.8 218.2,190.2 229.8,217.8 180.2,234.2"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<polygon points="171.8,213.8 218.2,190.2 229.8,217.8 180.2,234.2" fill="'+SLEEVE+'"/>'
          + '<circle cx="176" cy="224" r="11" fill="'+SLEEVE+'" stroke="none"/>'
          + '<path d="M218.2,190.2 L229.8,217.8" fill="none" stroke="#e6b422" stroke-width="8"/></g>'
          + '<g fill="'+HOLE+'"><circle cx="196" cy="215" r="3"/><circle cx="208" cy="209" r="3"/></g>' },

      { id:'hand', key:'p_hand', slot:{x:214,y:180,w:50,h:42},
        ghost:'<path d="M222,196 L244,190 Q258,190 258,198 Q258,206 246,208 L226,214 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'
          + '<path d="M222,196 L244,190 Q258,190 258,198 Q258,206 246,208 L226,214 Z" fill="'+SKIN+'"/>'
          + '<path d="M238,197 Q247,201 252,199" fill="none" stroke-width="2"/></g>' }
    ],
    tree:[
      {id:'head'}, {id:'deco'}, {id:'legb'}, {id:'body'}, {id:'legf'},
      {id:'upper', pivot:[150,162], amp:6, delay:0, children:[
        {id:'fore', pivot:[176,224], amp:9, delay:.15, children:[
          {id:'hand', pivot:[224,204], amp:14, delay:.3}
        ]}
      ]}
    ]
  };

  /* ---------------------------------------------------------
     角色二：傳統風格的龍（原圖就是面向左）
     疊放順序（由下到上）：頭 → 身體第1節 → 第2節 → 第3節 → 第4節（尾）
     兩隻手不分節：前手畫在第1節裡、後手畫在第3節裡，跟著該節一起動。
     身體曲線用「貝茲曲線」自動畫出，要改龍的彎度就改 DRAGON_CURVES 的座標。
     --------------------------------------------------------- */
  var G1='#2e9d6a', G2='#27885a', RED='#d9482b', GOLD='#e6b422';
  /* 每一節：[起點, 控制點1, 控制點2, 終點]、起始寬度、結束寬度 */
  var DRAGON_CURVES = [
    { b:[[160,125],[192,125],[205,190],[235,190]], w0:54, w1:48 },
    { b:[[235,190],[265,190],[275,132],[305,132]], w0:48, w1:42 },
    { b:[[305,132],[335,132],[345,192],[375,192]], w0:42, w1:34 },
    { b:[[375,192],[405,192],[415,112],[442,112]], w0:34, w1:6 }
  ];
  function bz(b,t){
    var m=1-t, a=m*m*m, c=3*m*m*t, d=3*m*t*t, e=t*t*t;
    var x=a*b[0][0]+c*b[1][0]+d*b[2][0]+e*b[3][0], y=a*b[0][1]+c*b[1][1]+d*b[2][1]+e*b[3][1];
    var tx=3*(m*m*(b[1][0]-b[0][0])+2*m*t*(b[2][0]-b[1][0])+t*t*(b[3][0]-b[2][0]));
    var ty=3*(m*m*(b[1][1]-b[0][1])+2*m*t*(b[2][1]-b[1][1])+t*t*(b[3][1]-b[2][1]));
    var l=Math.hypot(tx,ty)||1; tx/=l; ty/=l;
    return {x:x,y:y,tx:tx,ty:ty,nx:-ty,ny:tx};   /* n = 往身體「下方」的法線 */
  }
  function r1(v){ return Math.round(v*10)/10; }
  function dragonSeg(c, idx){
    var n=18, pts=[], i, p, w, svg='', g='', minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
    for(i=0;i<=n;i++){ var t=i/n; p=bz(c.b,t); p.w=c.w0+(c.w1-c.w0)*t; pts.push(p);
      var pad=p.w/2+16; minx=Math.min(minx,p.x-pad); maxx=Math.max(maxx,p.x+pad); miny=Math.min(miny,p.y-pad); maxy=Math.max(maxy,p.y+pad); }
    /* 背鰭（紅色小三角，畫在身體後面） */
    for(i=2;i<n;i+=4){ p=pts[i]; var hw=p.w/2;
      var cx=p.x-p.nx*hw*.85, cy=p.y-p.ny*hw*.85, tx=p.x-p.nx*(hw+14)+p.tx*4, ty=p.y-p.ny*(hw+14)+p.ty*4;
      svg+='<polygon points="'+r1(cx-p.tx*7)+','+r1(cy-p.ty*7)+' '+r1(tx)+','+r1(ty)+' '+r1(cx+p.tx*7)+','+r1(cy+p.ty*7)+'" fill="'+RED+'" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/>'; }
    /* 輪廓、身體 */
    for(i=0;i<n;i++){ svg+='<line x1="'+r1(pts[i].x)+'" y1="'+r1(pts[i].y)+'" x2="'+r1(pts[i+1].x)+'" y2="'+r1(pts[i+1].y)+'" stroke="'+OL+'" stroke-width="'+r1(pts[i].w+7)+'" stroke-linecap="round"/>'; }
    for(i=0;i<n;i++){ svg+='<line x1="'+r1(pts[i].x)+'" y1="'+r1(pts[i].y)+'" x2="'+r1(pts[i+1].x)+'" y2="'+r1(pts[i+1].y)+'" stroke="'+G1+'" stroke-width="'+r1(pts[i].w)+'" stroke-linecap="round"/>'; }
    /* 腹部淡黃條紋與鱗片 */
    for(i=0;i<n;i++){ var a=pts[i], b=pts[i+1], o=.3;
      svg+='<line x1="'+r1(a.x+a.nx*a.w*o)+'" y1="'+r1(a.y+a.ny*a.w*o)+'" x2="'+r1(b.x+b.nx*b.w*o)+'" y2="'+r1(b.y+b.ny*b.w*o)+'" stroke="#f2d58a" stroke-width="'+r1(a.w*.26)+'" stroke-linecap="round"/>'; }
    for(i=1;i<n;i+=2){ p=pts[i]; var k=(i%4===1)?-.12:.02;
      svg+='<circle cx="'+r1(p.x+p.nx*p.w*k)+'" cy="'+r1(p.y+p.ny*p.w*k)+'" r="'+r1(Math.max(1.6,p.w*.075))+'" fill="none" stroke="#1f6e4a" stroke-width="1.8"/>'; }
    /* 虛線提示：沿著這一節的外框 */
    var L=[],R=[]; for(i=0;i<=n;i++){ p=pts[i]; L.push(r1(p.x+p.nx*p.w/2)+','+r1(p.y+p.ny*p.w/2)); R.unshift(r1(p.x-p.nx*p.w/2)+','+r1(p.y-p.ny*p.w/2)); }
    g='<polygon points="'+L.join(' ')+' '+R.join(' ')+'"/>';
    return { id:'seg'+(idx+1), key:'p_seg', sfx:' '+(idx+1),
      slot:{x:Math.floor(minx),y:Math.floor(miny),w:Math.ceil(maxx-minx),h:Math.ceil(maxy-miny)}, ghost:g, svg:svg };
  }
  function claws(x,y,dir){   /* 三根小爪子，dir=-1 往左下、+1 往右下 */
    var s='';
    [[-9,0],[0,3],[9,0]].forEach(function(o){
      s+='<path d="M'+(x+o[0]-3)+','+(y+o[1])+' Q'+(x+o[0]+dir*2)+','+(y+o[1]+12)+' '+(x+o[0]+dir*6)+','+(y+o[1]+15)+' Q'+(x+o[0]+3)+','+(y+o[1]+6)+' '+(x+o[0]+3)+','+(y+o[1])+' Z" fill="#fff3d6" stroke="'+OL+'" stroke-width="2" stroke-linejoin="round"/>'; });
    return s;
  }
  function limb(sx,sy,mx,my,ex,ey,name,slot){
    var d='M'+sx+','+sy+' Q'+mx+','+my+' '+ex+','+ey;
    return { id:name, key:name==='dfront'?'p_dfront':'p_drear', slot:slot,
      ghost:'<path d="'+d+'" stroke-dasharray="7 6"/><ellipse cx="'+ex+'" cy="'+(ey+4)+'" rx="14" ry="9"/>',
      svg:'<path d="'+d+'" fill="none" stroke="'+OL+'" stroke-width="21" stroke-linecap="round"/>'
        + '<path d="'+d+'" fill="none" stroke="'+G1+'" stroke-width="14" stroke-linecap="round"/>'
        + claws(ex,ey+8,-1)
        + '<ellipse cx="'+ex+'" cy="'+(ey+4)+'" rx="13" ry="8.5" fill="'+G2+'" stroke="'+OL+'" stroke-width="3"/>'
        + '<g fill="'+GOLD+'"><circle cx="'+(sx+2)+'" cy="'+(sy+8)+'" r="3"/></g>' };
  }
  var DRAGON_HEAD = { id:'dhead', key:'p_head', slot:{x:4,y:20,w:196,h:176},
    ghost:'<path d="M45,105 C55,80 85,66 120,70 C146,76 158,95 156,118 C152,144 130,158 104,158 C82,158 68,146 58,136 C48,128 43,117 45,105 Z"/>',
    svg:'<path d="M150,70 C170,55 185,75 172,88 C190,92 182,110 168,112 C184,122 172,140 156,138 C150,120 150,90 150,70 Z" fill="'+RED+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'
      + '<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'
      + '<path d="M120,72 C128,50 140,36 160,28" fill="none" stroke-width="12"/><path d="M138,50 C142,38 150,32 158,34" fill="none" stroke-width="10"/></g>'
      + '<path d="M120,72 C128,50 140,36 160,28" fill="none" stroke="#e6c27a" stroke-width="6" stroke-linecap="round"/><path d="M138,50 C142,38 150,32 158,34" fill="none" stroke="#e6c27a" stroke-width="4.5" stroke-linecap="round"/>'
      + '<path d="M48,108 C30,100 18,106 8,120 M52,116 C34,122 22,134 14,146" fill="none" stroke="'+GOLD+'" stroke-width="3" stroke-linecap="round"/>'
      + '<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
      + '<path d="M70,152 C62,170 54,176 46,186 C60,184 70,178 80,160 Z" fill="'+GOLD+'"/>'
      + '<path d="M60,132 C74,146 100,152 124,146 C132,150 128,158 112,162 C90,166 66,156 54,142 Z" fill="'+G2+'"/>'
      + '<path d="M45,105 C55,80 85,66 120,70 C146,76 158,95 156,118 C152,144 130,158 104,158 C82,158 68,146 58,136 C48,128 43,117 45,105 Z" fill="'+G1+'"/>'
      + '<ellipse cx="58" cy="104" rx="17" ry="13" fill="'+G1+'"/></g>'
      + '<path d="M46,116 C64,128 92,128 120,120" fill="none" stroke="'+OL+'" stroke-width="3" stroke-linecap="round"/>'
      + '<g fill="#fff" stroke="'+OL+'" stroke-width="1.5" stroke-linejoin="round"><polygon points="60,124 66,124 63,132"/><polygon points="74,127 80,127 77,135"/><polygon points="88,128 94,127 91,135"/></g>'
      + '<circle cx="50" cy="100" r="3.5" fill="'+OL+'"/>'
      + '<ellipse cx="100" cy="92" rx="10" ry="7" fill="#fff" stroke="'+OL+'" stroke-width="2.5"/><circle cx="97" cy="92" r="4.5" fill="#c0392b" stroke="'+OL+'" stroke-width="1.5"/>'
      + '<path d="M86,81 Q100,73 116,84" fill="none" stroke="'+OL+'" stroke-width="5" stroke-linecap="round"/>'
      + '<g fill="'+HOLE+'"><circle cx="128" cy="104" r="3.5"/><circle cx="138" cy="120" r="3.5"/><circle cx="118" cy="132" r="3"/></g>' };

  var DRAGON = {
    id:'dragon', nameKey:'char_dragon', viewBox:[460,300], mirror:false,
    base:'',
    parts:(function(){
      var segs = DRAGON_CURVES.map(dragonSeg);
      /* 手不分節：前手併入身體第1節、後手併入身體第3節 */
      function merge(seg, l){
        var a=seg.slot, b=l.slot, x=Math.min(a.x,b.x), y=Math.min(a.y,b.y);
        seg.slot={x:x,y:y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y};
        seg.ghost+='<g>'+l.ghost+'</g>'; seg.svg+=l.svg;
      }
      merge(segs[0], limb(214,184,204,214,196,240,'dfront',{x:176,y:166,w:50,h:98}));
      merge(segs[2], limb(354,190,348,222,342,248,'drear',{x:322,y:172,w:50,h:96}));
      return [DRAGON_HEAD].concat(segs);
    })(),
    tree:[
      {id:'dhead', pivot:[150,115], amp:2, delay:0},
      {id:'seg1', pivot:[160,125], amp:2.5, delay:0, children:[
        {id:'seg2', pivot:[235,190], amp:3.5, delay:.2, children:[
          {id:'seg3', pivot:[305,132], amp:4.5, delay:.4, children:[
            {id:'seg4', pivot:[375,192], amp:6, delay:.6}
          ]}
        ]}
      ]}
    ]
  };

  var CHARS = [HUMAN, DRAGON];

  /* ---------- 角色載入：需要時自動左右翻轉 ---------- */
  function prep(ch){
    var W = ch.viewBox[0], flip = 'translate('+W+',0) scale(-1,1)';
    ch.byId = {};
    ch.parts.forEach(function(p){
      if(ch.mirror && !p._m){
        p.svg = '<g transform="'+flip+'">'+p.svg+'</g>';
        p.ghost = '<g transform="'+flip+'">'+p.ghost+'</g>';
        p.slot = { x:W-p.slot.x-p.slot.w, y:p.slot.y, w:p.slot.w, h:p.slot.h };
        p._m = true;
      }
      ch.byId[p.id] = p;
    });
    if(ch.mirror && !ch._baseM){ ch.base = '<g transform="'+flip+'">'+ch.base+'</g>'; ch._baseM = true; }
    (function walk(list){ list.forEach(function(n){
      if(n.pivot && ch.mirror && !n._m){ n.pivot = [W-n.pivot[0], n.pivot[1]]; n._m = true; }
      if(n.children) walk(n.children);
    }); })(ch.tree);
  }
  CHARS.forEach(prep);

  var cur = CHARS[0], placed = {}, lit = false, selected = null;   /* selected = 目前「點選」的零件（點選後再點舞台也能放） */

  function thumb(p){
    var s = p.slot;
    return '<svg viewBox="'+(s.x-4)+' '+(s.y-4)+' '+(s.w+8)+' '+(s.h+8)+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+p.svg+'</svg>';
  }
  function count(){ return Object.keys(placed).length; }
  function shuffle(a){ for(var i=a.length-1;i>0;i--){ var k=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[k]; a[k]=t; } return a; }

  /* ---------- 舞台 ---------- */
  function layerHtml(id){
    return '<g class="slot-layer" id="layer-'+id+'"><g class="ghost">'+cur.byId[id].ghost+'</g><g class="part"></g></g>';
  }
  function nodeHtml(n){
    var inner = layerHtml(n.id) + (n.children ? n.children.map(nodeHtml).join('') : '');
    if(!n.pivot) return inner;
    return '<g class="joint" style="transform-origin:'+n.pivot[0]+'px '+n.pivot[1]+'px;--amp:'+n.amp+';--delay:'+(n.delay||0)+'s">'+inner+'</g>';
  }
  function buildStage(){
    var W = cur.viewBox[0], H = cur.viewBox[1];
    $('stage').setAttribute('viewBox','0 0 '+W+' '+H);
    $('stageWrap').style.aspectRatio = W+' / '+H;
    $('stageWrap').style.setProperty('--ar', (W/H).toFixed(4));
    var html = '<g id="puppet">'+cur.base+cur.tree.map(nodeHtml).join('')+'</g>';
    cur.parts.forEach(function(p){
      var s = p.slot, pad = 32;
      html += '<rect class="slot-hit" data-slot="'+p.id+'" x="'+(s.x-pad)+'" y="'+(s.y-pad)+'" width="'+(s.w+pad*2)+'" height="'+(s.h+pad*2)+'" rx="8"/>';
    });
    $('stage').innerHTML = html;
  }

  function setStatus(key){
    var el = $('gameStatus');
    el.setAttribute('data-i18n', key);
    window.setSiteLang(localStorage.getItem('site-lang') || 'zh');
  }
  function refresh(){
    var n = count(), total = cur.parts.length;
    if(n === total){ setStatus(lit ? 'status_lit' : 'status_done'); }
    else if(n === 0){ setStatus('status_start'); }
    else { setStatus('status_partial'); }
    $('btnLight').disabled = (n < total);
    $('stageWrap').classList.toggle('complete', n === total);
  }
  function clearSel(){
    selected = null;
    document.querySelectorAll('.part-btn.selected').forEach(function(t){ t.classList.remove('selected'); });
    document.querySelectorAll('.slot-hit.target').forEach(function(h){ h.classList.remove('target'); });
  }
  function select(id){
    clearSel(); selected = id;
    var t = document.querySelector('.part-btn[data-id="'+id+'"]'); if(t) t.classList.add('selected');
    var h = document.querySelector('.slot-hit[data-slot="'+id+'"]'); if(h) h.classList.add('target');
    setStatus('status_hint');
  }
  function place(id){
    if(placed[id]) return;
    if(selected === id) clearSel();
    placed[id] = true;
    var l = $('layer-'+id);
    l.querySelector('.part').innerHTML = cur.byId[id].svg;
    l.classList.add('filled','pop');
    setTimeout(function(){ l.classList.remove('pop'); }, 350);
    var tile = document.querySelector('.part-btn[data-id="'+id+'"]');
    if(tile){ tile.classList.add('done'); tile.disabled = true; }
    refresh();
  }
  function setLight(on){
    lit = on;
    $('stageWrap').classList.toggle('lit', on);
    $('lightOn').hidden = on; $('lightOff').hidden = !on;
    refresh();
  }

  /* ---------- 零件盤 ---------- */
  function buildTray(){
    var tray = $('tray'); tray.innerHTML = '';
    shuffle(cur.parts.slice()).forEach(function(p){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'part-btn'; b.setAttribute('data-id', p.id);
      b.innerHTML = thumb(p) + '<span class="cap"><span data-i18n="'+p.key+'"></span>'+(p.sfx||'')+'</span>';
      b.addEventListener('pointerdown', function(e){ startDrag(e, p.id, b); });
      b.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); place(p.id); } });
      tray.appendChild(b);
    });
  }
  function reset(){
    placed = {}; selected = null;
    buildStage(); buildTray(); setLight(false); refresh();
  }
  function autoAssemble(){
    /* 依照「由下往上」的順序一個一個放，看得出疊放次序 */
    var order = [];
    (function walk(list){ list.forEach(function(n){ order.push(n.id); if(n.children) walk(n.children); }); })(cur.tree);
    order.filter(function(id){ return !placed[id]; }).forEach(function(id, k){ setTimeout(function(){ if(cur.byId[id]) place(id); }, k*170); });
  }

  /* ---------- 角色選擇 ---------- */
  function buildPicker(){
    var box = $('charPicker'); box.innerHTML = '';
    CHARS.forEach(function(ch){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'char-btn'; b.setAttribute('data-char', ch.id);
      b.setAttribute('aria-pressed', ch === cur ? 'true' : 'false');
      b.innerHTML = thumb(ch.parts[0]) + '<span data-i18n="'+ch.nameKey+'"></span>';
      b.addEventListener('click', function(){ if(ch !== cur){ selectChar(ch); } });
      box.appendChild(b);
    });
  }
  function selectChar(ch){
    cur = ch; placed = {}; selected = null;
    document.querySelectorAll('.char-btn').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-char')===ch.id ? 'true':'false'); });
    buildStage(); buildTray(); setLight(false); refresh();
  }

  /* ---------- 拖曳 ---------- */
  function svgPoint(ev){
    var svg = $('stage'), pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  /* 判定放對位置：只要「拖曳中的零件」和目標框有明顯重疊就算（不必精準對到中心）。
     手機上舞台縮小，所以用螢幕像素再把目標框多放寬 18px。 */
  function overSlot(ev, id, gw, gh){
    var r = document.querySelector('.slot-hit[data-slot="'+id+'"]').getBoundingClientRect();
    var m = 18, L=r.left-m, T=r.top-m, R=r.right+m, B=r.bottom+m;
    if(ev.clientX>=L && ev.clientX<=R && ev.clientY>=T && ev.clientY<=B) return true;
    if(!gw) return false;
    var gl=ev.clientX-gw/2, gt=ev.clientY-gh/2, gr=gl+gw, gb=gt+gh;
    var w=Math.min(gr,R)-Math.max(gl,L), h=Math.min(gb,B)-Math.max(gt,T);
    if(w<=0||h<=0) return false;
    return w*h >= 0.2*Math.min(gw*gh,(R-L)*(B-T));
  }
  function overStage(ev){
    var r = $('stageWrap').getBoundingClientRect();
    return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom;
  }
  function flashHit(id, ms){
    var hit = document.querySelector('.slot-hit[data-slot="'+id+'"]');
    if(!hit) return;
    hit.classList.add('target'); setTimeout(function(){ hit.classList.remove('target'); }, ms);
  }
  function startDrag(e, id, tile){
    if(tile.disabled) return;
    if(e.button !== undefined && e.button > 0) return;
    e.preventDefault();
    var sx = e.clientX, sy = e.clientY, moved = false;
    var ghost = document.createElement('div');
    ghost.className = 'drag-ghost'; ghost.innerHTML = thumb(cur.byId[id]);
    /* 拖曳中的零件大小 = 它放到舞台上的實際大小，並且中心對準手指／滑鼠，操作點與圖片不會有偏差 */
    var sc = $('stage').getBoundingClientRect().width / cur.viewBox[0], sl = cur.byId[id].slot;
    var gw = (sl.w+8)*sc, gh = (sl.h+8)*sc;
    ghost.style.width = gw+'px'; ghost.style.height = gh+'px';
    var hit = document.querySelector('.slot-hit[data-slot="'+id+'"]');
    function end(){
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', end);
      ghost.remove(); hit.classList.remove('target'); tile.classList.remove('dragging');
      $('stageWrap').classList.remove('drop-ready');
    }
    function move(ev){
      if(!moved && Math.hypot(ev.clientX-sx, ev.clientY-sy) > 6){
        moved = true; document.body.appendChild(ghost); hit.classList.add('target'); tile.classList.add('dragging');
      }
      if(moved){
        ghost.style.left = (ev.clientX-gw/2)+'px';
        ghost.style.top = (ev.clientY-gh/2)+'px';
        $('stageWrap').classList.toggle('drop-ready', overSlot(ev, id, gw, gh));
      }
    }
    function up(ev){
      var ok = moved && overSlot(ev, id, gw, gh), wasMoved = moved, inStage = overStage(ev);
      end();
      if(!wasMoved){ select(id); }
      else if(ok){ place(id); }
      else {
        tile.classList.add('shake'); setTimeout(function(){ tile.classList.remove('shake'); }, 450);
        if(inStage){ flashHit(id, 1400); setStatus('status_wrong'); }
      }
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', end);
  }

  /* ---------- 下載圖片 ---------- */
  function savePng(){
    var W = cur.viewBox[0], H = cur.viewBox[1], K = 3;
    var svg = $('stage').cloneNode(true);
    svg.querySelectorAll('.ghost, .slot-hit').forEach(function(n){ n.remove(); });
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
    svg.setAttribute('width', W*K); svg.setAttribute('height', H*K);
    svg.insertAdjacentHTML('afterbegin',
      '<defs><radialGradient id="g" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".55" stop-color="#f6e4b8"/><stop offset="1" stop-color="#e0b77a"/></radialGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#g)"/>');
    var img = new Image();
    img.onload = function(){
      var c = document.createElement('canvas'); c.width = W*K; c.height = H*K;
      c.getContext('2d').drawImage(img, 0, 0, W*K, H*K);
      c.toBlob(function(b){
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b); a.download = 'my-shadow-puppet-'+cur.id+'.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  }

  function init(){
    buildPicker();
    buildStage(); buildTray();
    /* 點選零件後，直接點舞台上閃爍的框也能放進去（手機、LINE 內建瀏覽器拖曳不穩時用這個） */
    $('stageWrap').addEventListener('click', function(ev){
      if(!selected || placed[selected]) return;
      if(overSlot(ev, selected)){ place(selected); }
      else { setStatus('status_wrong'); }
    });
    $('btnAuto').addEventListener('click', autoAssemble);
    $('btnReset').addEventListener('click', reset);
    $('btnLight').addEventListener('click', function(){ setLight(!lit); });
    $('btnSave').addEventListener('click', function(){
      if(count() < cur.parts.length){ setStatus('status_partial'); return; }
      savePng();
    });
    setLight(false); refresh();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
