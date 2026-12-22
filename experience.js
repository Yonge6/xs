window.previewMode=true;
let businessView=0;
function cost(){return head('体验套餐','基础额度按月发放。切换仅改变当前演示状态。')+'<div class="grid three">'+plans.map((t,i)=>'<div class="box"><h3>'+t+'</h3><p class="big">'+quota[i]+' 积分</p>'+btn(B.plan===i?'当前方案':'体验此档','choose('+i+')','circle-check','outline')+'</div>').join('')+'</div>'}
function reserved() {
  return B.jobs
    .flatMap((j) => j.renders || [])
    .reduce((sum, r) => sum + (r.hold ? r.price : 0), 0);
}
function reserve(r) {
  if (r.hold || r.settled) return;
  const base = Math.min(B.base, r.price),
    paid = r.price - base;
  if (paid > B.paid) throw Error("余额不足，不能预留。");
  r.hold = { base, paid, month: B.month };
  B.base -= base;
  B.paid -= paid;
  B.logs.unshift([
    now(),
    r.provider + " 预留 · " + r.task,
    -r.price,
    B.base + B.paid,
  ]);
}
function settle(r) {
  if (r.settled || r.status === "生成中") return;
  if (r.status === "失败") {
    if (r.hold) {
      const back = r.hold.month === B.month ? r.hold.base : 0;
      B.base += back;
      B.paid += r.hold.paid;
      B.logs.unshift([
        now(),
        r.provider +
          " 失败返还" +
          (back < r.hold.base ? "（不返过期赠分）" : ""),
        back + r.hold.paid,
        B.base + B.paid,
      ]);
    }
  } else if (r.status === "完成") {
    if (r.hold)
      B.logs.unshift([
        now(),
        r.provider + " 已结算预留 " + r.price + " 分",
        0,
        B.base + B.paid,
      ]);
    else {
      const used = Math.min(B.base, r.price);
      if (r.price - used > B.paid) throw Error("余额不足");
      B.base -= used;
      B.paid -= r.price - used;
      B.logs.unshift([now(), r.provider + " 素材", -r.price, B.base + B.paid]);
    }
  } else return;
  delete r.hold;
  r.settled = true;
}
function spendingExamples() {
  const left = B.base + B.paid;
  const rows = [
    ["小红书文案", "1 篇 API 草稿", rates[0]],
    ["商品配图", "1 张 2K 图片", 12],
    ["商品卖点", "1 个 5 秒镜头", perSec[6] * 5],
    ["UGC 实拍混剪", "1 份脚本 + 1 个 5 秒镜头", rates[4] + perSec[4] * 5],
    ["UGC 全生成", "1 份脚本 + 3 个 5 秒镜头", rates[4] + perSec[4] * 15],
  ];
  return (
    "<h2>我的额度能做什么</h2>" +
    table(
      "参考任务|用量|预计积分|当前可做|做一次还差",
      rows.map(([label, unit, price]) => [
        label,
        unit,
        price,
        Math.floor(left / price) + " 次",
        Math.max(0, price - left) + " 分",
      ]),
    ) +
    '<p class="muted">按单项独占余额估算，不含重做、剪辑或投放。各渠道须另行核准。当前预留 ' +
    reserved() +
    " 分，未计入可用余额。</p>"
  );
}
