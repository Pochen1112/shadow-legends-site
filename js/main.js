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

  /* TODO：請把下面 YOUR-EMAIL@example.com 換成劇團實際收信信箱 */
  window.location.href = 'mailto:YOUR-EMAIL@example.com?subject=' + subject + '&body=' + body;
  return false;
}
