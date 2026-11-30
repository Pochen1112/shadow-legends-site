/* ===========================================================
   影子傳奇劇團 — 聯絡表單處理
   不經任何後台或第三方伺服器收集資料，直接開啟使用者的 email 軟體。
   =========================================================== */

function sendMail(e){
  e.preventDefault();
  var name = document.getElementById('f-name').value;
  var email = document.getElementById('f-email').value;
  var msg = document.getElementById('f-message').value;
  var subject = encodeURIComponent('網站聯絡表單訊息 - ' + name);
  var body = encodeURIComponent('姓名：' + name + '\n信箱：' + email + '\n\n內容：\n' + msg);

  /* 收信信箱：要更換時，只要改下面 mailto: 後面的信箱 */
  window.location.href = 'mailto:nai_cheng@msn.com?subject=' + subject + '&body=' + body;
  return false;
}
