// All experiments are brand-local. They produce editable drafts, never remote publications.
let studioDraft = null,
  reviewFilter = "";
const today = () => now().slice(0, 10);
const pick = (...names) =>
  B.items.find((r) => usable(r) && names.includes(r.c));
function stamp(records) {
  return records.map((r) => ({
    uid: (r.uid ??= crypto.randomUUID()),
    version: (r.version ??= crypto.randomUUID()),
  }));
}
function outdated(job) {
  if(job.growthId&&Growth.changed(job))return true;
  if(Portfolio.changed(job))return true;
  return job.sources?.some(
    (s) =>
      !B.items.some(
        (r) => r.uid === s.uid && r.version === s.version && usable(r),
      ),
  );
}
function jobTag(j) {
  if (j.result) return tag("已发布");
  if (outdated(j)) return tag("资料需复核", "warn");
  return tag(states[j.s], ["gray", "warn", "", "warn"][j.s]);
}
function nextAction(j, i) {
  if(j.destinations?.length&&(j.result||j.s===2))return btn("分账号登记 "+(j.publications?.length||0)+"/"+j.destinations.length,"logResult("+i+")","list-checks");
  if (j.result) return btn("更新数据", "logResult(" + i + ")", "chart-column");
  if (outdated(j)) return btn("复核资料", "edit(" + i + ")", "file-warning");
  if (j.s === 2)
    return btn("登记发布", "logResult(" + i + ")", "calendar-check");
  return btn(
    ["继续编辑", "审核", "查看", "修改"][j.s],
    "edit(" + i + ")",
    "arrow-up-right",
  );
}
function reviewChecks(j) {
  if (outdated(j))
    return '<p class="warn notice">引用的资料有变动。这份稿件不能再通过审核或新建生成任务。请核实后重建。</p>';
  if (j.result)
    return '<p class="notice">已登记发布，原稿已锁定。可在发布复盘里更新数据。</p>';
  if (!j.campaign) return "";
  return (
    '<div class="notice">' +
    esc(j.platform + " · " + j.goal + " · " + j.variant) +
    "<br>" +
    esc(j.fact) +
    (j.s === 1
      ? '<label><input type="checkbox" name="checked"> 已核对出处、素材许可、行动引导和标识</label>'
      : "") +
    "</div>"
  );
}
function openFilter(s) {
  go(3);
  filter = s;
  render();
}
function home() {
  const groups = B.campaigns || [],
    product = pick("产品与服务"),
    pending = B.jobs.filter((j) => j.s === 1).length,
    ready = B.jobs.filter((j) => j.s === 2 && !j.result && !outdated(j)).length;
  const latest = groups[0];
  const top = latest
    ? latest.name
    : product
      ? product.t + "，从哪里讲起？"
      : "先选一款产品，做第一组内容";
  const desc = latest
    ? latest.platform + "　/　" + latest.goal + "　/　" + latest.audience
    : "围绕同一个卖点，试试不同的开场，看看哪种更能带来咨询。";
  return `<div class="hero"><canvas></canvas><small>${latest ? "最近企划" : "溪山文化　/　创作工作台"}</small>
 <h1>${esc(top)}</h1><p>${esc(desc)}</p><div class="flex">
 ${latest ? btn("继续企划", "showReview(0)", "arrow-right", "primary") + btn("新建企划", "startStudio()", "plus", "outline") : btn("新建内容企划", "startStudio()", "plus", "primary") + btn("单篇创作", "go(1)", "square-pen", "outline")}</div></div>
 <div class="workstrip">${[
   ["待审核", pending, "clipboard-check", "openFilter(1)"],
   ["可登记发布", ready, "calendar-days", "go(11)"],
   [
     "已发布",
     B.jobs.filter((j) => j.result).length,
     "chart-no-axes-combined",
     "go(11)",
   ],
   [
     "已确认资料",
     B.items.filter(usable).length,
     "library-big",
     "assetsOverview()",
   ],
 ]
   .map(([s, n, i, f]) => btn(s + "<strong>" + n + "</strong>", f, i))
   .join("")}</div>
 <div class="row"><h2>快捷创作</h2>${btn("全部视频类型", "go(2)", "arrow-right")}</div>${cards([0, 4, 5, 6])}
 <div class="row"><h2>最近内容</h2>${btn("查看全部", "go(3)", "arrow-right")}</div>${jobs(true)}`;
}
function assetsOverview() {
  modal(
    "已确认资料",
    [0, 1, 2]
      .map(
        (g) =>
          '<div class="row"><h3>' +
          nav[4 + g] +
          "</h3>" +
          btn("管理", "dlg.close();go(" + (4 + g) + ")", "arrow-right") +
          '</div><p class="muted">' +
          (B.items
            .filter((r) => r.g === g && usable(r))
            .map((r) => esc(r.t))
            .join("　·　") || "尚未确认") +
          "</p>",
      )
      .join(""),
  );
}
const channelsList = [
  "小红书",
  "抖音",
  "视频号",
  "微信朋友圈",
  "微信公众号",
  "Instagram", "Pinterest", "TikTok", "YouTube", "官网",
  "其他",
];
const goals = [
  "有效咨询",
  "商品下单",
  "到店预约",
  "免费试听",
  "应用下载",
  "付费订阅", "游戏试玩", "官网阅读", "官网探索",
];
const angles = ["场景提问", "产品细节", "动作演示"];
const formats = ["UGC 带货", "商品卖点", "小红书笔记", "朋友圈图文"];
function startStudio(idx = -1) {
  const old = B.campaigns?.[idx],
    r = old
      ? B.items.find((x) => x.uid === old.productUid && usable(x))
      : pick("产品与服务");
  const demo = r?.source === "虚构示例" && r.t === "春山白茶";
  const audience =
    pick("目标客群")?.v || (demo ? "办公室里想喝茶的上班族" : "");
  studioDraft = {
    product: r?.t || "",
    claim: r?.v || "",
    proof: r?.source || "",
    audience,
    scene: demo ? "工位上想喝茶，只有一只杯子" : "",
    action: demo ? "拆开一袋白茶，倒进透明杯，注水，拍茶叶舒展的过程" : "",
    platform: "小红书",
    goal: goals[0],
    kind: old?.kind || "实物商品",
    cta: demo ? "私信「白茶」，领取办公室冲泡指南" : "",
    format: formats[0],
    selected: r ? B.items.indexOf(r) : -1,
    voice: B.items.indexOf(pick("表达底色", "文案与调性")),
    quote: B.items.indexOf(pick("创始人访谈", "口述与直播")),
    uid: crypto.randomUUID(),
  };
  if(!old)Portfolio.defaults(studioDraft);
  if (old) {
    const { platform, goal, cta, scene, action, audience, format } = old;
    Object.assign(studioDraft, {
      platform,
      goal,
      cta,
      scene,
      action,
      audience,
      format,
    });
  }
  go(10);
}
function studio() {
  if (studioDraft) return buildBrief();
  const groups = B.campaigns || [];
  return (
    '<div class="row"><div>' +
    head("内容企划", "每轮只改变开场，保持产品、受众和行动引导一致。") +
    "</div>" +
    btn("新建企划", "startStudio()", "plus", "primary") +
    "</div>" +
    (groups.length
      ? '<div class="grid two">' +
        groups
          .map((c, i) => {
            const a = B.jobs.filter((j) => j.campaign === c.uid);
            return (
              '<div class="box">' +
              tag(c.platform) +
              "　" +
              esc(c.date) +
              "<h2>" +
              esc(c.name) +
              "</h2><p>" +
              esc(c.audience) +
              " · " +
              esc(c.goal) +
              '</p><p class="muted">' +
              a.length +
              " 份稿件　" +
              a.filter((j) => j.result).length +
              ' 条已发布</p><div class="flex">' +
              btn(
                "查看进度",
                "showReview(" + i + ")",
                "chart-column",
                "outline",
              ) +
              btn("复制企划", "startStudio(" + i + ")", "copy") +
              "</div></div>"
            );
          })
          .join("") +
        "</div>"
      : '<div class="box empty">' +
        badge("layers") +
        "<h2>从一款产品开始</h2><p>选定卖点与出处，预览三种开场，选出值得试的版本。</p>" +
        btn("创建第一组内容", "startStudio()", "arrow-right", "primary") +
        "</div>")
  );
}
function sourcePick(name, title, classes, value, empty) {
  return (
    "<label>" +
    title +
    '<select name="' +
    name +
    '"><option value="-1">' +
    empty +
    "</option>" +
    B.items
      .map((r, i) =>
        usable(r) && classes.includes(r.c)
          ? '<option value="' +
            i +
            '" ' +
            (i === value ? "selected" : "") +
            ">" +
            esc(r.t) +
            "</option>"
          : "",
      )
      .join("") +
    "</select></label>"
  );
}
function buildBrief() {
  const d = studioDraft;
  return `<div class="row"><div>${head("新建内容企划", "先比较三种开场，再决定哪些值得制作。")}</div>${btn("返回企划列表", "studioDraft=null;render()", "arrow-left")}</div>
 <form id="brief" class="studio">
 <div class="box briefFields">
 <h3><em>01</em> 本轮目标</h3>
 <div class="grid two">${field("platform", "发布渠道", d.platform, channelsList) + field("goal", "观察指标", d.goal, goals)}</div>
 ${field("kind", "演示对象", d.kind, ["实物商品", "应用演示", "线下服务"]) + field("audience", "写给谁", d.audience, "text", true)}
 ${Portfolio.selector()}
 <h3><em>02</em> 产品与证据</h3>
 ${sourcePick("selected", "从品牌资料库选择", ["产品与服务"], d.selected, "＋ 手动录入一款产品")}
 ${field("product", "产品名称", d.product, "text", true) + field("claim", "本轮只讲一个事实", d.claim, "text", true) + field("proof", "事实出处或凭据", d.proof, "text", true)}
 <div class="grid two">${
   sourcePick(
     "voice",
     "表达风格",
     ["表达底色", "文案与调性"],
     d.voice,
     "不指定",
   ) +
   sourcePick(
     "quote",
     "创始人原话",
     ["创始人访谈", "口述与直播"],
     d.quote,
     "不引用",
   )
 }</div>
 ${sourcePick("evidence", "补充证据或权益限制", ["卖点与证据", "合规与授权", "客户问答"], -1, "不补充")}
 <div id="context"></div>
 <h3><em>03</em> 内容与行动</h3>
 ${field("scene", "用户遇到的具体情境", d.scene, "text", true) + field("action", "实际演示动作", d.action, "text", true) + field("cta", "希望用户下一步做什么", d.cta, "text", true)}
 </div>
 <div class="box previews"><div class="row"><h3>开场对照</h3>${tag("本地构稿 · 0 积分")}</div>
 ${field("format", "内容形式", d.format, formats)}
 <small>选择要保留的版本。点进文案可以直接修改。</small>
 ${angles.map((name, i) => `<div class="angle"><label><input type="checkbox" name="angle${i}" ${i < 2 ? "checked" : ""}> <b>${"ABC"[i]}</b>　${name}</label><textarea aria-label="${name}" name="hook${i}" rows="2"></textarea></div>`).join("")}
 <div id="budget"></div>
 <label><input type="checkbox" name="verified" required> 已核实卖点与引用权限。新产品同时存入资料库，仅供内部使用。</label>
 <div class="flex"><button class="primary" id="make">创建草稿</button>${btn("重置开场", "resetHooks()", "refresh-cw")}</div><p class="muted" id="briefError" role="alert"></p>
 </div></form>`;
}
function resetHooks() {
  for (const t of document.querySelectorAll("#brief textarea"))
    delete t.dataset.custom;
  updatePreview();
}
function updatePreview() {
  const f = $("#brief"),
    d = Object.fromEntries(new FormData(f)),
    v = B.items[d.voice],
    q = B.items[d.quote];
  const hooks =
    d.kind === "应用演示"
      ? [
          d.scene + "，要付费吗？",
          d.claim || "免费版能做到哪一步？",
          d.action.split(/[，。；]/)[0] + "，看一遍操作。",
        ]
      : [
          d.scene
            ? d.scene.replace(/[？?]+$/, "") + "，怎么办？"
            : "从一个真实的使用困扰开始",
          d.claim
            ? "为什么是" +
              (d.claim
                .split(/[，。；]/)
                .filter(Boolean)
                .at(-1) || d.product) +
              "？"
            : "把有证据的产品细节放在最前面",
          d.action
            ? "先" + d.action.split(/[，。；]/)[0] + "，看这一步。"
            : "用一个真实动作直接展示产品",
        ];
  hooks.forEach((x, i) => {
    const t = f.elements["hook" + i];
    if (!t.dataset.custom) t.value = x;
  });
  $("#context").innerHTML = [v, q, B.items[d.evidence]]
    .filter(Boolean)
    .map(
      (r) =>
        '<p class="muted">' + esc(r.c) + "　" + esc(r.v.slice(0, 140)) + "</p>",
    )
    .join("");
  const n = angles.filter((_, i) => d["angle" + i]).length,
    vid = formats.indexOf(d.format) < 2,
    k = types.indexOf(d.format),
    sec = perSec[k],
    credit = B.base + B.paid;
  const script = rates[k];
  const options =
    d.kind === "应用演示"
      ? [["本地录屏与截图 · 不调用 API", 0]]
      : vid
        ? [
            ["实拍为主 · 1 个 AI 环境镜头", script + 5 * sec],
            ["全生成 · 3 个 AI 镜头", script + 15 * sec],
          ]
        : [["API 文稿 + 1 张配图", script + 12]];
  $("#budget").innerHTML =
    '<div class="notice"><b>后续制作预算 · 每版</b>' +
    options
      .map(
        ([name, c]) =>
          '<div class="row"><span>' + name + "</span><b>" + c + " 分</b></div>",
      )
      .join("") +
    "<small>含 1 份 API " +
    (vid ? "脚本" : "文稿") +
    " " +
    script +
    " 分，使用本地稿可减去该项。" +
    (vid ? "每个镜头按 5 秒计。" : "") +
    "不含重做。当前余额 " +
    credit +
    " 分。</small></div>";
  if (d.kind === "应用演示")
    $("#budget").innerHTML =
      '<div class="notice">本地模板与自录素材 · 0 积分<br>保留界面操作和权益说明。请在稿件中上传本地制作的图片或 MP4，人工工时单独记录。</div>';
  $("#make").textContent = "创建 " + n + " 份草稿";
  $("#make").disabled = !n;
}
function bindStudio() {
  const f = $("#brief"),
    e = f.elements;
  e.selected.onchange = () => {
    const r = B.items[e.selected.value];
    e.product.value = r?.t || "";
    e.claim.value = r?.v || "";
    e.proof.value = r?.source || "";
    e.scene.value = "";
    e.action.value = "";
    e.cta.value = "";
    resetHooks();
  };
  e.platform.onchange = () => {
    if (!compatible(e.platform.value, e.format.value))
      e.format.value = formats[0];
    updatePreview();
  };
  e.format.onchange = () => {
    if (!compatible(e.platform.value, e.format.value))
      e.platform.value =
        e.format.value === "朋友圈图文" ? "微信朋友圈" : "小红书";
    updatePreview();
  };
  f.oninput = (ev) => {
    if (ev.target.name.startsWith("hook")) ev.target.dataset.custom = "1";
    updatePreview();
  };
  const hints = {
    product: "例如 春山白茶",
    claim: "例如 每袋 3 克，独立包装",
    proof: "例如 包装背标，第 3 版",
    audience: "例如 办公室里想喝茶的上班族",
    scene: "例如 在工位想喝茶，手边只有一只杯子",
    action: "例如 拆袋、投茶、注水，近拍茶叶舒展",
    cta: "例如 私信「白茶」，领取冲泡指南",
  };
  for (const [k, v] of Object.entries(hints)) e[k].placeholder = v;
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    if (busy) return;
    busy = true;
    $("#make").disabled = true;
    try {
      await saveCampaign(Object.fromEntries(new FormData(f)));
    } catch (err) {
      $("#briefError").textContent = err.message;
      $("#make").disabled = false;
    } finally {
      busy = false;
    }
  };
  updatePreview();
}
function compatible(platform, fmt) {
  return fmt === "小红书笔记"
    ? platform === "小红书"
    : fmt === "朋友圈图文"
      ? platform === "微信朋友圈"
      : true;
}
function variantBody(k, d, hook, q) {
  const claim = d.claim.replace(/[。]+$/, ""),
    act = d.action.replace(/[。]+$/, "");
  const line = d.product + " · " + claim;
  const quote = q && q.v.length <= 80 ? "「" + q.v + "」" : "";
  if (d.kind === "应用演示") {
    return (
      k < 4
        ? [
            hook,
            d.product + "｜" + claim,
            act,
            d.cta,
            "配图建议｜真实界面、操作步骤、免费与付费边界",
          ]
        : [
            "UGC 风格 · 界面操作演示 · 非用户证言",
            "0–3s　需求与开场\n" + hook,
            "3–7s　界面录屏\n" + line,
            "7–12s　实测操作\n" + act,
            "12–15s　下一步\n" + d.cta,
          ]
    ).join("\n\n");
  }
  if (k < 4)
    return [
      hook,
      line,
      act,
      quote,
      d.cta,
      "配图建议｜现场全景、实物细节、使用过程",
    ]
      .filter(Boolean)
      .join("\n\n");
  return [
    (k === 4 ? "AI 情景演绎 · 非真实买家评价" : "商品演示") + "　｜　15 秒",
    "0–3s　环境镜头 · 开场字幕\n" + hook,
    (d.kind === "线下服务"
      ? "3–7s　实拍 · 服务场景\n"
      : "3–7s　实拍 · 包装特写\n") + line,
    "7–12s　实拍 · 操作画面\n" + act,
    "12–15s　片尾引导\n" + d.cta,
  ].join("\n\n");
}
async function saveCampaign(d) {
  const selected = angles.map((_, i) => i).filter((i) => d["angle" + i]);
  const k = types.indexOf(d.format);
  if (
    !selected.length ||
    !d.verified ||
    [
      "product",
      "claim",
      "proof",
      "scene",
      "action",
      "audience",
      "cta",
      ...selected.map((i) => "hook" + i),
    ].some((key) => !d[key]?.trim())
  )
    throw Error("请填写完整的卖点、出处、场景和开场。");
  if (
    new Set(selected.map((i) => d["hook" + i].trim())).size !== selected.length
  )
    throw Error("开场相同，请保留一版或修改开场。");
  const r = B.items[d.selected],
    q = B.items[d.quote],
    v = B.items[d.voice],
    evidence = B.items[d.evidence];
  if ([r, q, v, evidence].some((x) => x && !usable(x)))
    throw Error("有资料已过期，请重新选择。");
  let product = r;
  if (!r || d.product !== r.t || d.claim !== r.v || d.proof !== r.source) {
    product = {
      g: 1,
      c: "产品与服务",
      t: d.product,
      v: d.claim,
      source: d.proof,
      status: "已确认",
      scope: "仅内部",
      time: now(),
      exp: r?.exp,
    };
    B.items.unshift(product);
  }
  const refs = [product, v, q, evidence].filter(Boolean),
    sources = stamp(refs);
  const { platform, goal, audience, cta, scene, action, format } = d;
  const campaign = {
    uid: studioDraft.uid,
    kind: d.kind,
    name: d.product + " · " + d.format,
    productUid: product.uid,
    date: today(),
    platform,
    goal,
    audience,
    cta,
    scene,
    action,
    format,
  };
  (B.campaigns ??= []).unshift(campaign);
  B.jobs.unshift(
    ...selected.map((i) => ({
      title: d.product + " · " + d.format + " · " + "ABC"[i] + " " + angles[i],
      ...Portfolio.stampAsset(d),
      campaign: campaign.uid,
      variant: "ABC"[i] + " " + angles[i],
      platform,
      goal,
      k,
      s: 0,
      time: now(),
      text: variantBody(k, d, d["hook" + i], q),
      spec: [
        platform,
        audience,
        goal,
        scene,
        action,
        cta,
        v && "表达要求：" + v.v,
        q && "创始人原话供参考：" + q.v,
        evidence && "权益与证据：" + evidence.v,
      ]
        .filter(Boolean)
        .join("\n"),
      fact: d.claim + "　出处：" + d.proof,
      model: "本地企划模板",
      sources,
      refs: refs.map((x) => x.c + " / " + x.t + " · " + x.source).join("\n"),
    })),
  );
  await sync();
  showReview(0);
}
function showReview(i) {
  reviewFilter = B.campaigns[i].uid;
  go(11);
}
function logResult(i, target=-1) {
  const j=B.jobs[i], destinations=j.destinations||[]
  if(destinations.length && target===-1)return Ops.selectReceipt(i)
  const dest=destinations[target], r=dest?(Ops.result(j,dest)||{}):j.result||{};
  if (!j.result && (j.s !== 2 || outdated(j)))
    return alert("请先核对资料并通过审核。");
  modal(
    "登记发布与效果",
    "<p>" +
      esc(j.title) +
      '</p><p class="notice">仅记录实际发布情况，不会代发。数据按同一发布时间窗口累计填写，重复保存将更新原记录。</p>' +
      (dest ? '<div class="notice">'+esc(TimePlan.platforms[dest.platform]+' @'+dest.account)+'</div>'+field('goal','观察指标',r.goal||Portfolio.purpose(),goals) : j.campaign || j.growthId
        ? "<h3>" + esc(j.platform + " · " + j.goal) + "</h3>"
        : '<div class="grid two">' +
          field("platform", "平台", r.platform||B.networks?.[0], channelsList) +
          field("goal", "观察指标", r.goal||j.goal||Portfolio.purpose(), goals) +
          "</div>") +
      '<div class="grid two">' +
      field("day", "发布日期", r.day || today(), "date", true) +
      field("period", "观察窗口", r.period, [
        "待回填",
        "24 小时",
        "72 小时",
        "7 天",
        "30 天",
      ]) +
      "</div>" +
      field("traffic", "流量来源", r.traffic, ["自然", "付费投放", "混合"]) +
      field("link", "作品链接或平台记录编号", r.link, "text", true) +
      '<div class="grid two" id="numbers">' +
      field("views", "曝光或播放量", r.views, "number") +
      field("clicks", "链接点击量", r.clicks, "number") +
      field("leads", "有效咨询数", r.leads, "number") +
      field("orders", "成交订单数", r.orders, "number") +
      field("visits", "到店预约数", r.visits, "number") +
      field("listens", "免费试听数", r.listens, "number") +
      field("installs", "应用下载数", r.installs, "number") +
      field("subscriptions", "付费订阅数", r.subscriptions, "number") +
      field("trials", "游戏试玩数", r.trials, "number") +
      field("reads", "官网阅读数", r.reads, "number") +
      field("explores", "官网探索数", r.explores, "number") +
      field("minutes", "人工制作分钟", r.minutes, "number") +
      field("spend", "制作与投放成本（元）", r.spend, "number") +
      "</div>" +
      field("lesson", "观察与下一轮调整", r.lesson) +
      (r.link && !r.verified ? btn("撤销登记", "undoLog(" + i + "," + target + ")", "undo-2") : ""),
    async (d) => {
      if(Object.keys(d).some(k=>['views','clicks','leads','orders','visits','listens','installs','subscriptions','trials','reads','explores','minutes','spend'].includes(k)&&d[k]!==''&&(!Number.isFinite(+d[k])||+d[k]<0||+d[k]>1e12)))throw Error('请核对数据范围。')
      if (d.day > today()) throw Error("不能登记未来的发布。");
      if (
        !d.link.trim() ||
        B.jobs.some(x=>(x.publications||[x.result]).some(v=>v && v!==r && v.link===d.link.trim()))
      )
        throw Error("请使用不同的作品链接或记录编号。");
      delete d.moreMetrics
      const goal = j.goal || d.goal;
      if (d.period !== "待回填" && (!d.views || !d[metricKey(goal)]))
        throw Error("请填写曝光量和对应的观察指标，确实为零时填 0。");
      const entry = {
        ...d,
        link: d.link.trim(),
        goal,
        platform: dest?TimePlan.platforms[dest.platform]:j.platform||d.platform,
        ...(dest?{platformCode:dest.platform,account:dest.account,verified:!!r.verified}:{})
      };
      if(r.verified&&r.link!==entry.link)throw Error('自动核验的发布链接不能更换。')
      const apply=()=>{
        if(dest)j.publications=[...(j.publications||[]).filter(v=>v!==r),entry]
        j.result=dest?j.publications[0]:entry
        j.time=now()
      }
      await Portfolio.change(apply)
      if(typeof FirstRun!=='undefined'&&target===-1){
        Ops.viewResults(entry)
        page=20
      }
    },
    "保存记录",
  );
  if(typeof FirstRun!=='undefined')FirstRun.resultForm(j,r)
  if(r.verified)dlg.querySelector('[name=link]').readOnly=true
  dlg.querySelector("[name=day]").max = today();
  dlg.querySelectorAll("input[type=number]").forEach((x) => {
    x.min = 0;
    x.step = x.name === "spend" ? 0.01 : 1;
  });
}
async function undoLog(i,target=-1) {
  if(target!==-1){
    const j=B.jobs[i],r=Ops.result(j,j.destinations[target])
    if(!r||r.verified||!confirm('仅撤销该账号的手工登记，不会重发。继续？'))return
    await Portfolio.change(()=>{j.publications=j.publications.filter(x=>x!==r);j.result=j.publications[0]})
    dlg.close();go(page);return
  }
  if (!confirm("仅移除工作区发布记录和效果数据，不改变平台上的作品。继续？"))
    return;
  delete B.jobs[i].result;
  await sync();
  dlg.close();
  render();
}
const metricKey = (g) =>
  ["leads", "orders", "visits", "listens", "installs", "subscriptions","trials","reads","explores"][
    goals.indexOf(g)
  ];
function stats(a) {
  const out = a.filter((j) => j.result),
    withData = out.filter((j) => j.result.period !== "待回填");
  const counts = [
    ["版本", a.length],
    ["已通过", a.filter((j) => j.s === 2 && !outdated(j)).length],
    ["已登记发布", out.length],
    ["已回填效果", withData.length],
  ];
  return (
    '<div class="workstrip">' +
    counts
      .map(([t, v]) => "<div>" + t + "<strong>" + v + "</strong></div>")
      .join("") +
    "</div>"
  );
}
function compare(a) {
  const data = a.filter(
    (j) => j.result?.period && j.result.period !== "待回填",
  );
  if (!data.length) return "";
  const t = table(
    "作品|平台与窗口|曝光|观察指标|每千次曝光|制作耗时|成本 / 次目标",
    data.map((j) => {
      const r = j.result,
        n = +r[metricKey(r.goal)];
      return [
        esc(j.title),
        esc(r.platform + " · " + (r.traffic || "未标注") + " · " + r.period),
        +r.views,
        esc(r.goal) + " " + n,
        +r.views ? ((1000 * n) / r.views).toFixed(2) : "—",
        r.minutes ? r.minutes + " 分钟" : "—",
        r.spend && n ? "¥" + (r.spend / n).toFixed(2) : "—",
      ];
    }),
  );
  return (
    "<h2>发布表现</h2>" +
    t +
    '<p class="muted">每千次曝光 = 指标数 ÷ 曝光 × 1,000。只比较同平台、同窗口、同目标的版本。自然流量与投放应分别看，数据不证明因果。</p>' +
    data
      .filter((j) => j.result.lesson)
      .map(
        (j) =>
          '<div class="noteLine"><div><b>' +
          esc(j.title) +
          "</b><br>" +
          esc(j.result.lesson) +
          "</div>" +
          btn(
            "存入语料",
            "record(2,-1,lesson(" + B.jobs.indexOf(j) + "))",
            "bookmark-plus",
            "outline",
          ) +
          "</div>",
      )
      .join("")
  );
}
function lesson(i) {
  const j = B.jobs[i];
  return {
    c: "修改记录",
    t: j.title + " · 复盘",
    v: j.result.lesson,
    source: j.result.link + " · " + j.result.period,
  };
}
function reviewPage() {
  const groups = B.campaigns || [],
    c = groups.find((x) => x.uid === reviewFilter);
  const a = B.jobs.filter((j) => !c || j.campaign === c.uid);
  return (
    '<div class="row"><div>' +
    head("发布复盘", "按账号核对发布记录，分别补充点击、转化与成本。") +
    (typeof Schedules!=="undefined" ? btn("查看每日自动化","go(13)","calendar-clock","outline") : "") +
    "</div>" +
    btn("新建企划", "startStudio()", "plus", "primary") +
    "</div>" +
    '<div class="flex"><select class="reviewSelect" aria-label="筛选企划" onchange="reviewFilter=this.value;render()"><option value="">全部内容</option>' +
    groups
      .map(
        (x, i) =>
          '<option value="' +
          esc(x.uid) +
          '" ' +
          (c === x ? "selected" : "") +
          ">" +
          esc(x.name + "　" + x.date + " · " + (groups.length - i)) +
          "</option>",
      )
      .join("") +
    "</select>" +
    (c
      ? btn(
          "复制到下一轮",
          "startStudio(" + groups.indexOf(c) + ")",
          "copy",
          "outline",
        )
      : "") +
    (a.length ? btn("导出复盘", "exportReview()", "download", "outline") : "") +
    "</div>" +
    (c
      ? '<div class="notice">' +
        esc([c.platform, c.audience, c.goal, c.cta].join("　/　")) +
        "</div>"
      : "") +
    stats(a) +
    '<div class="row"><h2>稿件进度</h2><small>点标题查看稿件和出处</small></div>' +
    table(
      "内容标题|形式|状态|观察窗口|下一步",
      a.map((j) => {
        const i = B.jobs.indexOf(j);
        return [
          btn(esc(j.title), "edit(" + i + ")", "", "jobLink"),
          (j.growthId?'搜索落地页':j.creative?'创意短片':types[j.k]),
          jobTag(j),
          esc(j.result?.period || "—"),
          nextAction(j, i),
        ];
      }),
    ) +
    compare(publicationRows(a))
  );
}
function publicationRows(a){return a.flatMap(j=>j.publications?.length?j.publications.map(result=>({...j,result})):[j])}
function exportReview() {
  const a = B.jobs.filter((j) => !reviewFilter || j.campaign === reviewFilter);
  const out = [
    [
      "标题",
      "形式",
      "版本",
      "审核",
      "平台","账号","链接点击",
      "流量",
      "发布日",
      "记录编号",
      "窗口",
      "曝光",
      "咨询",
      "订单",
      "预约",
      "免费试听",
      "应用下载",
      "付费订阅","游戏试玩","官网阅读","官网探索",
      "制作分钟",
      "成本元",
      "观察指标",
      "下轮建议",
    ],
    ...publicationRows(a).map((j) => {
      const r = j.result || {};
      return [
        j.title,
        (j.growthId?'搜索落地页':j.creative?'创意短片':types[j.k]),
        j.variant,
        states[j.s],
        r.platform || j.platform,r.account,r.clicks,
        r.traffic,
        r.day,
        r.link,
        r.period,
        r.views,
        r.leads,
        r.orders,
        r.visits,
        r.listens,
        r.installs,
        r.subscriptions,r.trials,r.reads,r.explores,
        r.minutes,
        r.spend,
        r.goal || j.goal,
        r.lesson,
      ];
    }),
  ];
  const csv = out
    .map((row) =>
      row
        .map((x) => {
          let s = String(x ?? "");
          if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
          return '"' + s.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const el = document.createElement("a");
  el.download = B.name + "-发布复盘-" + today() + ".csv";
  el.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  el.click();
  setTimeout(() => URL.revokeObjectURL(el.href), 1000);
}

// Deliverables stay on the local volume. No remote publication.
const assetTypes = ["image/png", "image/jpeg", "image/webp", "video/mp4"];
let galleryPane = "daily";
let previewObserver;
const previewUrls = new Map();
function releasePreviews() {
  previewObserver?.disconnect();
  for (const u of previewUrls.values()) URL.revokeObjectURL(u);
  previewUrls.clear();
}
function assetLink(file) {
  if(/^g-[a-f0-9-]{36}$/.test(file.id))return btn(esc(file.name),"BrandExport.download('"+file.id+"')","download","bare");
  return (
    '<a href="' +
    XS.asset(file.id) +
    '" download="' +
    esc(file.name) +
    '">' +
    icon("download") +
    " " +
    esc(file.name) +
    "</a>"
  );
}
function filesPanel(j) {
  if(!XS.session.admin) return (j.files||[]).map(f=>"<p>"+assetLink(f)+"</p>").join("")+'<p class="muted">访客可保存文字草稿和带 Logo 的本机副本。上传私有附件需登录管理账号。</p>';
  return (
    '<details class="assetPanel"><summary>私有附件 · ' +
    (j.files?.length || 0) +
    ' 个</summary><p>可多选，单个文件 ≤ 64 MB。仅管理员可下载，不会自动公开。</p><input type="file" name="deliverables" accept="image/png,image/jpeg,image/webp,video/mp4" multiple>' +
    AutoLogo.uploadHint() +
    (j.files || []).map((f) => "<p>" + assetLink(f) + AutoLogo.label(f) + "</p>").join("") +
    "</details>" +
    (j.revisions?.length
      ? '<details class="assetPanel"><summary>历史稿件 · ' +
        j.revisions.length +
        " 版</summary>" +
        j.revisions
          .map(
            (x) =>
              "<h3>" +
              esc(x.title) +
              '</h3><p class="pre">' +
              esc(x.text) +
              "</p>"+(x.files||[]).map(f=>"<p>"+assetLink(f)+"</p>").join(""),
          )
          .join("") +
        "</details>"
      : "")
  );
}
function dailyShelf(days) {
  return `<div class="dailyGrid">${days.map(({file, day, title, alt}, i) =>
    `<article class="dailyCard">
      <button class="proofMedia dailyThumb" type="button" onclick="showDaily(${i})" aria-label="查看 ${esc(day)} · ${esc(title)}">
        <img alt="${esc(alt)}" data-id="${esc(file.id)}" data-type="${esc(file.type)}" decoding="async">
      </button>
      <div class="dailyMeta">
        <div><time>${esc(day)}</time><h3>${esc(title)}</h3></div>
        <a href="./asset/${esc(file.id)}" download="${esc(file.name)}" aria-label="下载 ${esc(day)} 原图" title="下载图片">${icon("download")}</a>
      </div>
    </article>`).join("")}</div>`;
}
function showDaily(i) {
  const days = B.dailyArtwork;
  if (!days[i]) return;
  const {file, title, day, caption, alt} = days[i];
  const prev = (i + days.length - 1) % days.length;
  const next = (i + 1) % days.length;
  modal(
    esc(day) + "　" + esc(title),
    `<div class="dailyDetail">
      <div class="proofMedia"><img alt="${esc(alt)}" data-id="${esc(file.id)}" data-type="${esc(file.type)}"></div>
      <div class="dailyInfo">
        <div class="dailyArrows">
          ${btn("上一张", "showDaily("+prev+")", "chevron-left")}
          <span>${i+1} / ${days.length}</span>
          ${btn("下一张", "showDaily("+next+")", "chevron-right")}
        </div>
        <h3>Instagram 原配文</h3>
        <p class="pre" lang="en">${esc(caption)}</p>
        <div class="dailyActions">
          <a class="primary" href="./asset/${esc(file.id)}" download="${esc(file.name)}">${icon("download")} 下载原图</a>
          ${btn("复制配文", "copyDaily(this,"+i+")", "copy")}
        </div>
      </div>
    </div>`,
  );
  dlg.className = "dailyDialog";
  dlg.dataset.dayIndex = i;
  dlg.querySelector(".row button").focus({preventScroll:true});
  const img = dlg.querySelector("img[data-id]");
  if (previewUrls.has(file.id)) img.src = previewUrls.get(file.id);
  else previewObserver.observe(img);
}
dlg.addEventListener("keydown", (event) => {
  if (!dlg.classList.contains("dailyDialog")) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const n = B.dailyArtwork.length;
  showDaily((Number(dlg.dataset.dayIndex) + (event.key === "ArrowLeft" ? -1 : 1) + n) % n);
});
async function copyDaily(button, i) {
  try {
    await navigator.clipboard.writeText(B.dailyArtwork[i].caption);
    button.textContent = "已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(dlg.querySelector(".dailyInfo .pre"));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    button.textContent = "已选中，请手动复制";
  }
}
let filmFilter = "";
let filmList = [];
function filmClock(seconds) {
  return Math.floor(seconds/60) + ":" + String(seconds%60).padStart(2,"0");
}
function filmShelf(entries) {
  filmList = [
    ...entries.filter(x=>x.f.type==="video/mp4").map(({j,f,i})=>({
      title:j.title, day:j.time.slice(0,10), group:f.bilingual?"英文新片":"视频稿件",caption:j.caption,captionSource:"新片文案",srt:j.srt,tags:j.tags,
      thumb:f.thumb, file:f, seconds:f.seconds, index:i, audio:true, transcript:f.bilingual ? j.text : "",
    })),
    ...(B.videoArchive || [])
  ];
  for (const item of filmList.filter(x=>x.transcript)) {
    const idx=filmList.findIndex(x=>x.index==null && x.title===item.title);
    if(idx>=0)item.alternate=filmList.splice(idx,1)[0].file;
  }
  const groups = [...new Set(filmList.map(x=>x.group))];
  if (!groups.includes(filmFilter)) filmFilter="";
  const nav = ["", ...groups].map((group,i) => {
    const count = group ? filmList.filter(x=>x.group===group).length : filmList.length;
    return btn(esc(group || "全部")+" "+count, "chooseFilms("+i+")", "", filmFilter===group?"on":"");
  }).join("");
  return '<div class="filmNav">'+nav+'</div>'+groups.filter(g=>!filmFilter||filmFilter===g).map(group=>{
    const recent=group==="英文新片";
    const kind=recent?"英文旁白 · 中文在上，英文在下":group==="视频稿件"?"工作稿件":"历史作品";
    const cards=filmList.map((v,i)=> {
      if (v.group!==group) return "";
      const media=v.thumb ? `<img data-id="${esc(v.thumb.id)}" data-type="image/jpeg" alt="" decoding="async">` : "";
      return `<article class="dailyCard filmCard">
       <button type="button" class="proofMedia dailyThumb filmThumb" onclick="openFilm(${i})" aria-label="播放 ${esc(v.title)}">
       ${media}<span class="playFilm">${icon("play")}</span>
       <span class="filmTime">${v.audio===false?"无声　":""}${v.seconds?filmClock(v.seconds):"播放"}</span></button>
       <div class="dailyMeta"><div><time>${esc(v.day)}</time><h3>${esc(v.title)}</h3></div>
       <a href="./asset/${esc(v.file.id)}" download="${esc(v.file.name)}" aria-label="下载 ${esc(v.title)}" title="下载视频">${icon("download")}</a></div>
       ${v.caption?`<button class="captionHint" type="button" onclick="openFilm(${i})">${esc(v.tags?.slice(0,2).join(" "))} · 文案</button>`:""}
      </article>`;
    }).join("");
    return `<div class="filmHeading"><h2>${esc(group)}</h2><small>${kind}</small></div><div class="dailyGrid filmGrid">${cards}</div>`;
  }).join("");
}
function chooseFilms(i) {
  filmFilter = ["", ...new Set(filmList.map(x=>x.group))][i] || "";
  render();
}
let playingUrl;
function stopFilm() {
  const player=dlg.querySelector("video");
  if(player)player.pause();
  if(playingUrl)URL.revokeObjectURL(playingUrl);
  playingUrl=undefined;
}
dlg.addEventListener("close",stopFilm);
async function copyFilm(button,i,tagsOnly) {
  const v=filmList[i];
  try {
    await navigator.clipboard.writeText(tagsOnly?v.tags.join(" "):v.caption);
    button.textContent="已复制";
  } catch {
    button.textContent="请选中文字复制";
  }
}
async function openFilm(i,original=false) {
  stopFilm();
  const v=filmList[i];
  const play=original?v.alternate:(v.preview || v.file);
  const related=filmList.map((r,n)=>({r,n})).filter(x=>!filmFilter||x.r.group===filmFilter);
  const pos=related.findIndex(x=>x.n===i);
  const n=related.length;
  const details=[v.day,v.group,v.seconds?filmClock(v.seconds):"",v.audio===false?"无声":"",v.width?v.width+" × "+v.height:""].filter(Boolean).join(" · ");
  const words=v.caption?.replace(/#[\p{L}\p{N}_]+/gu,"").trim();
  modal(esc(v.title), `<div class="filmPlayer">
    <video controls playsinline autoplay preload="auto" aria-label="${esc(v.title)}"></video>
    <div class="filmSide"><div class="dailyArrows">${btn("上一条","openFilm("+related[(pos+n-1)%n].n+")","chevron-left")}
    <span>${pos+1} / ${n}</span>${btn("下一条","openFilm("+related[(pos+1)%n].n+")","chevron-right")}</div>
    <p class="muted">${esc(details)}</p>
    ${v.alternate?btn(original?"切回英文版":"播放历史原片","openFilm("+i+","+(!original)+")","play","outline"):""}
    ${words?`<h3>配文 · ${esc(v.captionSource)}</h3><p class="pre">${esc(words)}</p>
      <p class="filmTags">${esc(v.tags.join(" "))}</p>
      <div class="dailyActions">${btn("复制文案和标签","copyFilm(this,"+i+",false)","copy","outline")}${btn("只复制标签","copyFilm(this,"+i+",true)","hash")}</div>`:""}
    ${v.transcript?'<details><summary>中英字幕</summary><p class="pre">'+esc(v.transcript)+'</p></details>':""}
    <div class="dailyActions"><a class="primary" href="./asset/${esc(v.file.id)}" download="${esc(v.file.name)}">${icon("download")} 下载视频</a>
    ${v.srt?assetLink(v.srt):""}
    ${v.alternate?assetLink(v.alternate):""}
    ${v.version?assetLink(v.version):""}
    ${v.index!=null?btn("查看稿件","stopFilm();dlg.close();edit("+v.index+")","file-text"):""}</div></div></div>`);
  dlg.className="filmDialog";
  dlg.querySelector(".row button").focus({preventScroll:true});
  const player=dlg.querySelector("video");
  if(v.thumb && previewUrls.has(v.thumb.id)) player.poster=previewUrls.get(v.thumb.id);
  if(window.previewMode) {
    player.src="./asset/"+play.id;
    return;
  }
  try{
    const res=await fetch("./asset/"+play.id);
    if(!res.ok)throw Error();
    const bytes=await res.arrayBuffer();
    if(!dlg.open||!player.isConnected)return;
    playingUrl=URL.createObjectURL(new Blob([bytes],{type:"video/mp4"}));
    player.src=playingUrl;
    player.play().catch(()=>{});
  }catch{
    player.replaceWith("暂时无法播放，可下载原片查看。");
  }
}

function gallery() {
  const a = B.jobs.flatMap((j, i) => (j.files || []).map((f) => ({ j, i, f })));
  const days = B.dailyArtwork || [];
  const historyCount = B.videoArchive?.length || 0;
  const duplicateVersions = a.filter(x=>x.f.bilingual && B.videoArchive?.some(v=>v.title===x.j.title)).length;
  let html = head(
    "成品库",
    galleryPane === "video" && historyCount ? "一休冥想　·　点击封面播放短片，查看配文与话题标签" :
    days.length && galleryPane === "daily" ? esc(days.at(-1).day) + " 至 " + esc(days[0].day) + "　·　点击每日图查看原图和配文" :
      "点击标题预览、审核或登记发布。",
  );
  if (days.length || historyCount) {
    const panes = [
      ["daily", "一休每日图", days.length, "images"],
      ["image", "图文稿", a.filter(x=>x.f.type.startsWith("image/")).length, "file-image"],
      ["video", "视频", historyCount - duplicateVersions + a.filter(x=>x.f.type.startsWith("video/")).length, "video"],
    ].filter(x => x[2]);
    if (!panes.some(x=>x[0] === galleryPane)) galleryPane = panes[0][0];
    html += '<div class="tabs dailyTabs">' + panes.map(([key,label,total,symbol]) =>
      btn(label+" · "+total, "go(12,'"+key+"')", symbol, galleryPane===key?"on":"")
    ).join("") + '</div>';
    if (galleryPane === "daily") return html + dailyShelf(days);
    if (galleryPane === "video" && historyCount) return html + filmShelf(a);
  }
  if(!days.length&&a.length&&typeof FirstRun!=='undefined'&&!Portfolio.daily()){
    const videos=a.filter(x=>x.f.type==='video/mp4').length
    if(videos&&videos<a.length){
     html+='<div class="tabs">'+[['daily','全部'],['image','图文 · '+(a.length-videos)],['video','视频 · '+videos]].map(([k,n])=>btn(n,"go(12,'"+k+"')",'',galleryPane===k?'on':'')).join('')+'</div>'
    }
  }
  if (!a.length)
    return (
      html + (typeof FirstRun!=='undefined'?'<div class="box empty"><h2>从第一份作品开始</h2><p>用 ChatGPT 出图，或用 Gemini 制作创意短片。</p>'+btn('做海报','FirstRun.open(false)','image','primary')+btn('做短片','FirstRun.open(true)','video','outline')+'</div>':
      '<div class="box empty"><h2>还没有上传成品</h2><p>在内容管理中打开稿件，添加成品附件后保存。推广中的素材请在推广物料中管理。</p>' +
      btn("选择稿件", "go(3)", "folder", "primary") +
      "</div>")
    );
  for (const vid of [false, true]) {
    if ((days.length||(!Portfolio.daily()&&['image','video'].includes(galleryPane)&&a.some(x=>x.f.type.startsWith(galleryPane+'/')))) && vid !== (galleryPane === "video")) continue;
    const entries = a.filter((x) => x.f.type.startsWith("video/") === vid);
    if (!entries.length) continue;
    html +=
      "<h2>" +
      (vid ? "视频" : "图文") +
      "　<small>" +
      entries.length +
      ' 份</small></h2><div class="proofGrid ' +
      (vid ? "films" : "") +
      '">' +
      entries
        .map(
          ({ j, i, f }) =>
            '<article class="box proof"><div class="proofMedia">' +
            (vid
              ? '<video controls playsinline preload="metadata" data-id="' +
                esc(f.id) +
                '" data-type="video/mp4"></video>'
              : '<img alt="' +
                esc(f.name) +
                '" data-id="' +
                esc(f.id) +
                '" data-type="' +
                esc(f.type) +
                '">') +
            '</div><div class="row">' +
            jobTag(j) +
            '<div class="beFile">'+assetLink(f)+'</div>' +
            (j.press?'':BrandExport.button(f,i,j.files.indexOf(f))) +
            "</div>" +
            (j.press?btn(esc(j.title), "edit(" + i + ")", "file-text")+nextAction(j,i):btn(esc(j.title), "edit(" + i + ")", "file-text")) +
            AutoLogo.label(f) +
            (f.provider?'<div class="muted" style="padding:0 4px">'+esc(f.provider)+'</div>':"")+
            "</article>",
        )
        .join("") +
      "</div>";
  }
  return html;
}
function loadPreviews() {
  const watch = previewObserver = new IntersectionObserver(
    (rows) =>
      rows.forEach(async (row) => {
        const el = row.target;
        if (!row.isIntersecting || !el.isConnected) return;
        watch.unobserve(el);
        if (!assetTypes.includes(el.dataset.type)) return;
        if (previewUrls.has(el.dataset.id)) {
          el.src = previewUrls.get(el.dataset.id);
          return;
        }
        try {
          if(el.dataset.id.startsWith('g-')){
            const blob=await Portfolio.read({id:el.dataset.id,type:el.dataset.type})
            if(!el.isConnected)return
            if(!previewUrls.has(el.dataset.id))previewUrls.set(el.dataset.id,URL.createObjectURL(blob))
            el.src=previewUrls.get(el.dataset.id)
            return
          }
          const res = await fetch(XS.asset(el.dataset.id));
          if (!res.ok) throw Error();
          const bytes = await res.arrayBuffer();
          if (!el.isConnected) return;
          const url = previewUrls.get(el.dataset.id) || URL.createObjectURL(
            new Blob([bytes], { type: el.dataset.type }),
          );
          previewUrls.set(el.dataset.id, url);
          el.src = url;
        } catch {
          el.replaceWith("无法读取，请核对本地文件");
        }
      }),
    { rootMargin: "400px" },
  );
  document
    .querySelectorAll("section .proofMedia [data-id]")
    .forEach((el) => watch.observe(el));
}

// Brand records own the shared identity, IP sources and wallet. Projects store only their own work.
const Portfolio=(()=>{
 const web=()=>typeof XS!=='undefined', guest=()=>web()&&!XS.session.admin
 const root=()=>S.brands[S.active], projects=(b=root())=>b.projects||[]
 const sub=()=>B!==root(), daily=()=>web()&&S.active===0&&!sub()
 const items=()=>B.materials||[], identity=()=>B.logo||root().logo
 const fullname=()=>root().name+(sub()?' / '+B.name:'')
 const scopeKey=()=>[S.active,sub()?B.uid:'root'].join('/')
 const act=(text,call,ico='',style='outline')=>btn(text,'Portfolio.'+call,ico,style)
 const categories=['品牌标识','产品图片','活动海报','视频素材','推广文案','落地页','参考资料']
 const networks=['小红书','抖音','视频号','微信朋友圈','微信公众号','Instagram','Pinterest','TikTok','YouTube','官网','其他']
 const kinds=['应用演示','实物商品','线下服务']
 const purpose=()=>B.growth?.goal||B.goal||(daily()?'免费试听':'有效咨询')
 const site=()=>B.growth?.site||B.site||root().growth?.site||root().site||(web()&&S.active===0?'https://yixiu.wonderelian.com':'')
 const fileTypes=['image/png','image/jpeg','image/webp','video/mp4','application/pdf']
 const idbName='xs-guest-assets-1'
 let filterKind='',term='',unseen=false,stagedURL='',switching=false
 const previews=new Map()
 let observer
 function setActive(){
  const a=root(),p=projects(a).find(x=>x.uid===a.currentProject&&!x.archived)
  if(p){
   for(const key of ['items','plan','base','paid','logs','month','cost']){
    if(key==="items"&&p.ownLibrary)continue
    Object.defineProperty(p,key,{configurable:true,enumerable:false,get:()=>a[key],set:v=>{a[key]=v}})
   }
  }
  B=p||a;studioDraft=null;reviewFilter='';filterKind='';term='';unseen=false
  if(typeof businessView!=='undefined')businessView=0
 }
 function index(){return projects().indexOf(B)}
 function get(i,p){const a=S.brands[i];return p<0?a:projects(a)[p]}
 function choose(i,p=-1){
  if(!get(i,p)||get(i,p).archived)throw Error('请先恢复已归档项目。')
  S.active=i;root().currentProject=p<0?'':get(i,p).uid;setActive()
 }
 async function change(fn){
  const snapshot=JSON.stringify(S)
  try{await fn();await sync()}
  catch(e){S=JSON.parse(snapshot);setActive();throw e}
 }
 async function enter(i,p=-1,dest=page){
  if(busy||switching){menu();return}
  if($('#brief')&&!confirm('切换后当前未保存的企划会关闭。继续吗？')){menu();return}
  switching=true
  try{
   if(get(i,p)!==B){
    await change(()=>choose(i,p)); await renew()
   }
   go(dest)
  }catch(e){menu();alert(e.message)}finally{switching=false}
 }
 function menu(){
  const row=$('header .flex');if(!row)return
  const list=S.brands.map((a,i)=>{
   const entry=(v,n)=>'<option value="'+i+','+n+'" '+(B===v?'selected':'')+'>'+esc(n===-1?v.name:'　↳ '+a.name+' / '+v.name)+'</option>'
   return entry(a,-1)+projects(a).map((v,p)=>v.archived?'':entry(v,p)).join('')
  }).join('')
  for(const child of [...row.children])if(!child.classList.contains('mobile'))child.remove()
  row.insertAdjacentHTML('beforeend','<button class="pfMarkBtn" aria-label="管理当前 Logo" title="上传或更换 Logo" onclick="Portfolio.profile()">'+mark(identity(),B.name)+'</button><select id="pfSwitch" title="切换品牌或项目" aria-label="切换品牌">'+list+'</select><button class="pfAdd" aria-label="品牌与项目" title="管理品牌与项目" onclick="go(15)">'+icon('layout-grid')+'</button>')
  if(typeof FirstRun!=='undefined')$('#pfSwitch').add(new Option('＋ 新建品牌','add'))
  $('#pfSwitch').onchange=e=>{
   if(e.target.value==='add'){
    e.target.value=S.active+','+index()
    if(!$('#brief')||confirm('新建品牌会离开当前企划，继续吗？'))newBrand()
    return
   }
   enter(...e.target.value.split(',').map(Number))
  }
  hydrate()
 }
 function handle(i,p=-1,dest=15){return 'enter('+i+','+p+','+dest+')'}
 function mark(f,title){
  return '<span class="pfMark">'+(f?thumb(f):esc(Array.from(title||'品')[0]))+'</span>'
 }
 const thumb=(f,v=false)=>'<'+(v?'video controls playsinline preload="metadata"':'img alt=""')+' data-pf-id="'+esc(f.id)+'" data-pf-type="'+esc(f.type)+'">'+(v?'</video>':'')
 function dispose(){
  observer?.disconnect()
  for(const url of previews.values())URL.revokeObjectURL(url)
  previews.clear()
 }
 function cache(op,key,value){
  return new Promise((resolve,reject)=>{
   const c=indexedDB.open(idbName,1)
   c.onupgradeneeded=()=>c.result.createObjectStore('files')
   c.onerror=()=>reject(Error('本浏览器未允许保存文件。'))
   c.onsuccess=()=>{
    const db=c.result
    const tx=db.transaction('files',op==='get'?'readonly':'readwrite')
    const table=tx.objectStore('files')
    const req=op==='put'?table.put(value,key):table.get(key)
    tx.oncomplete=()=>{db.close();resolve(req.result)}
    tx.onabort=()=>{db.close();reject(Error('本机存储空间不足。'))}
   }
  })
 }
 async function read(f){
  if(!f||!fileTypes.includes(f.type))throw Error('不支持此文件。')
  if(f.id==='xs-public-yixiu'&&web()){
   const response=await fetch('./yixiu.png')
   if(!response.ok)throw Error('标识暂未加载。')
   return new Blob([await response.arrayBuffer()],{type:'image/png'})
  }
  if(web()&&/^(?:art|film|story|work)-[a-zA-Z0-9-]+\.(?:jpg|jpeg|png|mp4|webp)$/.test(f.id)){
   const response=await fetch(XS.asset(f.id))
   if(!response.ok)throw Error('作品未加载，请刷新后再试。')
   return new Blob([await response.arrayBuffer()],{type:f.type})
  }
  if(guest()){
   if(!/^g-[a-f0-9-]{36}$/.test(f.id))throw Error('请登录原账号查看。')
   const blob=await cache('get',f.id)
   if(!blob)throw Error('当前浏览器中没有此文件。')
   return blob
  }
  if(!(web()?/^p-[a-f0-9-]{36}$/:/^[a-f0-9-]{36}$/).test(f.id))throw Error('找不到原文件。')
  const res=await fetch(web()?XS.asset(f.id):'./asset/'+f.id,{cache:'no-store'})
  if(!res.ok)throw Error('无法读取附件，请检查登录状态。')
  return new Blob([await res.arrayBuffer()],{type:f.type})
 }
 function hydrate(){
  if(!observer)observer=new IntersectionObserver(entries=>{
   for(const {target:el,isIntersecting} of entries)if(isIntersecting){
    observer.unobserve(el)
    const id=el.dataset.pfId,type=el.dataset.pfType
    if(!fileTypes.slice(0,4).includes(type))continue
    if(previews.has(id)){el.src=previews.get(id);continue}
    read({id,type}).then(file=>{
     if(!el.isConnected)return
     if(!previews.has(id))previews.set(id,URL.createObjectURL(file))
     el.src=previews.get(id)
    }).catch(()=>{if(el.isConnected)el.replaceWith('未加载')})
   }
  },{rootMargin:'90px'})
  for(const el of document.querySelectorAll('[data-pf-id]:not([src])'))observer.observe(el)
 }
 async function validate(file,logo=false){
  if(!file?.size||!fileTypes.slice(0,logo?3:5).includes(file.type)||file.size>(logo?8:64)*1024**2)
   throw Error(logo?'请选择 8 MB 内的 PNG、JPEG 或 WebP 标志。':'支持 64 MB 内的 PNG、JPEG、WebP、MP4 或 PDF。')
  const head=new Uint8Array(await file.slice(0,12).arrayBuffer())
  const starts=(s,p=0)=>String.fromCharCode(...head.slice(p,p+s.length))===s
  const mime=file.type
  if(!(mime==='image/png'?starts('\x89PNG\r\n\x1a\n'):mime==='image/jpeg'?starts('\xff\xd8\xff'):mime==='image/webp'?starts('RIFF')&&starts('WEBP',8):mime==='application/pdf'?starts('%PDF-'):starts('ftyp',4)))throw Error('文件内容与类型不一致，请重新导出后上传。')
  if(mime.startsWith('image/')){
   let image
   try{image=await createImageBitmap(file)}catch{throw Error('无法识别这张图，请检查文件是否完整。')}
   const tooLarge=image.width*image.height>50000000
   image.close()
   if(tooLarge)throw Error('请将图片缩小到 5000 万像素以内。')
  }
 }
 async function saveFile(file,logo=false){
  await validate(file,logo)
  let id
  if(guest()){id='g-'+crypto.randomUUID();await cache('put',id,file)}
  else id=(await api('asset',file)).id
  return {id,name:file.name,type:file.type,bytes:file.size}
 }
 async function download(f){
  try{
   const url=URL.createObjectURL(await read(f))
   const a=document.createElement('a');a.href=url;a.download=f.name;a.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  }catch(e){alert(e.message)}
 }
 function revoke(){if(stagedURL)URL.revokeObjectURL(stagedURL);stagedURL=''}
 dlg.addEventListener('close',revoke)
 function url(v,origin=false){
  if(!v?.trim())return ''
  let u;try{u=new URL(v)}catch{throw Error('请输入完整的 HTTPS 网址。')}
  if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('请输入公开 HTTPS 网址。')
  return origin?u.origin:u.href
 }
 function profile(i=S.active,p=index(),fresh=false){
  const isProject=p>=0,parent=S.brands[i]
  const a=fresh?{}:get(i,p),growth=a.growth
  const own=a.logo,logo=own||(isProject?parent.logo:null),y=web()&&!fresh&&i===0&&!isProject
  const address=growth?.site||a.site||(y?'https://yixiu.wonderelian.com':'')
  const target=growth?.goal||a.goal||(isProject&&fresh?(parent.growth?.goal||parent.goal||(web()&&i===0?'免费试听':'')):'')||(y?'免费试听':'有效咨询')
  const label=isProject?'项目':'品牌',quick=fresh&&!isProject&&typeof FirstRun!=='undefined'
  const channels=networks.map((n,k)=>'<label><input type="checkbox" name="network'+k+'" '+((a.networks||(isProject&&fresh?parent.networks:null))?.includes(n)?'checked':'')+'> '+esc(n)+'</label>').join('')
  modal((fresh?'新建':'编辑')+label,
   (isProject?'<p class="muted">所属品牌　'+esc(parent.name)+(a.ownLibrary?'　·　独立资料、语料、物料与数据，沿用品牌积分。':'　·　与品牌共享资料、语料和积分，独立管理推广物料、企划与数据。')+'</p>':'')+
   '<div class="pfUpload"><div id="pfPreview">'+mark(logo,a.name||(isProject?parent?.name:'+')||'+')+'</div><div><label class="pfUploadBtn">'+icon('upload')+(own?'更换 Logo':'上传 Logo')+'<input id="pfLogo" type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label><p id="pfFileNote">'+(own?esc(own.name):isProject?'留空则沿用品牌 Logo':'PNG、JPEG、WebP · 最大 8 MB')+'</p>'+
   (own?'<label class="pfClear"><input name="clear" type="checkbox"> '+(isProject?'恢复品牌 Logo':'移除当前 Logo')+'</label>':'')+'</div></div>'+
   '<small>用于图文和视频合成。建议上传透明 PNG，保留标识原有比例。</small>'+
   field('name',label+'名称',a.name,'text',true)+(quick?FirstRun.brandFields():field('intent','推广重点（选填）',a.intent))+
   '<div class="grid two">'+field('goal','核心目标',target,goals)+field('kind','推广对象',a.kind||(isProject&&fresh?parent.kind:null)||'应用演示',kinds)+'</div>'+
   (quick?'<details class="firstMore"><summary>官网和常用平台（选填）</summary>':'')+field('site','官网域名（选填，使用 HTTPS）',address,'url')+
   '<div class="pfChannels"><strong>常用推广渠道</strong><div>'+channels+'</div></div>'+(quick?'</details>':'')+
   '<p class="muted">'+(guest()?'当前为访客体验，Logo 与物料仅保存在本机浏览器。':web()?'仅管理员可查看，保存后不会对外发布。':'仅保存在本机工作区。')+' 选择渠道不会自动开通账号或发布任务。</p>',
   async d=>{
    const name=d.name.trim(),website=url(d.site,true),list=isProject?projects(parent):S.brands
    if(!name||name.length>48||list.some(b=>b!==a&&b.name.trim().toLowerCase()===name.toLowerCase()))throw Error('请使用不重复的名称，最多 48 个字。')
    if(y&&website!==address)throw Error('一休官网已关联统计，请为其他官网新建品牌。')
    if(growth?.site&&website!==address&&(growth.links?.length||growth.topics?.length))throw Error('已有选题或渠道链接，请为新域名创建另一个项目。')
    if(fresh&&list.length>=100)throw Error('每个层级最多支持 100 项。')
    const newLogo=d.logo?.size?await saveFile(d.logo,true):d.clear?null:own
    await change(()=>{
     let dest=a
     if(fresh){
      dest=isProject?{uid:crypto.randomUUID(),jobs:[]} :brand(name)
      if(isProject)(parent.projects??=[]).push(dest);else S.brands.push(dest)
     }
     Object.assign(dest,{name,logo:newLogo,site:website,goal:d.goal,kind:d.kind,intent:d.intent.trim().slice(0,300),networks:networks.filter((_,k)=>d['network'+k])})
     if(quick)FirstRun.newProfile(d,dest)
     if(growth)Object.assign(growth,{site:website,goal:d.goal})
     if(fresh)choose(isProject?i:S.brands.length-1,isProject?projects(parent).length-1:-1)
    })
    if(fresh)page=quick?0:15
   },quick?'保存，开始推广':fresh?'创建并切换':'保存修改')
  if(quick)FirstRun.prepareBrand()
  hydrate()
  const input=$('#pfLogo'),clear=oneInside('clear')
  if(y)oneInside('site').readOnly=true
  oneInside('name').maxLength=48;oneInside('intent').maxLength=300
  function oneInside(k){return dlg.querySelector('[name="'+k+'"]')}
  function showPreview(){
   revoke()
   const f=input.files[0]
   if(f){
    stagedURL=URL.createObjectURL(f)
    $('#pfPreview').innerHTML='<span class="pfMark"><img alt="Logo 预览"></span>'
    $('#pfPreview img').src=stagedURL;$('#pfFileNote').textContent=f.name
   }else{
    $('#pfPreview').innerHTML=mark(clear?.checked?isProject?parent.logo:null:logo,a.name||'+')
    $('#pfFileNote').textContent=clear?.checked?'保存后生效':own?.name||'PNG、JPEG、WebP · 最大 8 MB';hydrate()
   }
  }
  input.onchange=async()=>{
   const f=input.files[0];if(!f)return
   try{await validate(f,true);if(clear)clear.checked=false;showPreview()}catch(e){input.value='';showPreview();alert(e.message)}
  }
  if(clear)clear.onchange=()=>{input.value='';showPreview()}
 }
 function newBrand(){profile(S.active,-1,true)}
 function newProject(){profile(S.active,0,true)}
 async function archive(p){
  const v=projects()[p]
  if(!v||!confirm(v.archived?'恢复此项目？':'归档后从切换菜单收起，所有资料仍保留，可随时恢复。'))return
  await change(()=>{v.archived=!v.archived;if(v===B)choose(S.active)})
  go(15)
 }

 function bar(){
  return '<div class="pfBar">'+mark(identity(),B.name)+'<div class="pfTitle"><strong>'+esc(fullname())+'</strong><small>'+esc([purpose(),...(B.networks||[])].join('　·　'))+'</small></div><div class="pfActions">'+act(identity()?'更换 Logo':'上传 Logo','profile()','image-plus')+btn('图 / 视频加 Logo','BrandExport.open()','stamp','primary')+btn('推广物料','go(16)','images','outline')+'</div></div>'
 }
 function center(){
  const i=S.active,b=root(),ps=projects(),archived=ps.filter(x=>x.archived).length
  const cover=(a,n,p=-1)=>{
   const projectCount=projects(a).filter(v=>!v.archived).length
   const focus=a===B,goal=a.growth?.goal||a.goal
   const summary=[p>=0?'项目':projectCount?projectCount+' 个项目':goal||'品牌',p>=0?goal:(a.materials?.length||0)+' 份物料'].filter(Boolean)
   return '<button class="pfCard '+(focus?'pfCurrent':'')+'" onclick="Portfolio.'+handle(n,p)+'" aria-pressed="'+focus+'">'+mark(a.logo,a.name)+'<span class="pfTitle"><strong>'+esc(a.name)+'</strong><small>'+esc(summary.join(' · '))+'</small></span>'+icon(focus?'circle-check':'chevron-right')+'</button>'
  }
  const row=(v,n)=>{
   const active=v===B,arch=v.archived
   return '<div class="pfProject '+(active?'pfSelected':'')+'">'+mark(v.logo||b.logo,v.name)+'<div class="pfTitle"><strong>'+esc(n<0?v.name+' · 日常推广':v.name)+(active?' <em>当前</em>':arch?' <em>已归档</em>':'')+'</strong><small>'+esc([v.growth?.goal||v.goal||(web()&&i===0&&n===-1?'免费试听':'有效咨询'),v.intent,...v.networks||[]].filter(Boolean).join(' · '))+'</small></div><div class="pfStat"><b>'+v.jobs.length+'</b> 稿件　 <b>'+(v.materials?.length||0)+'</b> 物料</div><div class="pfActions">'+
    (!arch?act('进入',handle(i,n,0),'arrow-right',active?'primary':'outline')+act('编辑','profile('+i+','+n+')','','bare'):'')+
    (n>=0?act(arch?'恢复':'归档','archive('+n+')','','bare'):'')+'</div></div>'
  }
  return '<div class="pfPanel"><div class="pfTop"><div><h1>品牌与项目</h1><p>'+S.brands.length+' 个品牌　/　'+S.brands.reduce((n,x)=>n+projects(x).filter(v=>!v.archived).length,0)+' 个进行中的项目</p></div><div class="pfActions">'+(guest()&&XS.session.online?btn('登录管理品牌','loginInline()','lock-keyhole','outline'):'')+act('新建品牌','newBrand()','plus','primary')+'</div></div>'+
   '<div class="pfCards">'+S.brands.map((a,n)=>cover(a,n)).join('')+S.brands.map((a,n)=>projects(a).map((v,p)=>v.ownLibrary&&!v.archived?cover(v,n,p):'').join('')).join('')+'</div>'+
   '<div class="pfSpot"><div class="pfIdentity"><button class="pfMarkBtn" onclick="Portfolio.profile('+i+',-1)" aria-label="编辑品牌 Logo">'+mark(b.logo,b.name)+'</button><div class="pfTitle"><h2>'+esc(b.name)+'</h2><small>'+esc(b.intent||'选择品牌日常，或为一次推广单独建项目。')+'</small></div><div class="pfActions">'+act(b.logo?'编辑品牌':'上传 Logo','profile('+i+',-1)',b.logo?'pencil':'image-plus','outline')+act('新建项目','newProject()','plus','primary')+'</div></div>'+
   '<div class="pfResources">'+[['创始人 IP','user-round'],['品牌资料','library-big'],['语料库','messages-square']].map(([t,ic],g)=>btn(t+' <small>'+B.items.filter(x=>x.g===g).length+'</small>','go('+(g+4)+')',ic)).join('')+btn('积分 <small>'+(b.base+b.paid)+'</small>','go(7)','coins')+'</div></div>'+
   '<div class="pfSub"><h2>推广项目</h2>'+(archived?act(unseen?'收起归档':'已归档 '+archived,'toggle()','archive','bare'):'<small>各项目独立保存企划、物料与效果</small>')+'</div>'+
   '<div class="pfRows">'+row(b,-1)+ps.map((v,n)=>v.archived&&!unseen?'':row(v,n)).join('')+'</div>'+
   '<div class="pfSub"><h2>当前工作区</h2>'+btn('进入工作台','go(0)','arrow-right','bare')+'</div>'+bar()+AutoLogo.card()+
   '<p class="pfFoot">'+(guest()?'访客新建的内容只保存在当前浏览器。登录后可查看自己的云端品牌。':'品牌和项目用于同一账号下的分类管理。请勿向不同客户共享管理账号。')+'</p></div>'
 }
 function fields(file){
  return (file?'当前文件　'+esc(file.name)+' · 可上传替换':'PNG、JPEG、WebP、MP4、PDF · 最大 64 MB')
 }
 function material(i=-1){
  const m=items()[i]||{}
  modal(i<0?'添加推广物料':'编辑推广物料',
   '<p class="muted">保存到　'+esc(fullname())+'</p><label>上传文件（选填）<input type="file" name="upload" accept="'+fileTypes.join(',')+'"><small>'+fields(m.file)+'</small></label>'+
   '<div class="grid two">'+field('name','物料名称',m.name,'text',true)+field('kind','类型',m.kind||categories[1],categories)+'</div>'+
   field('text','文案 / 画面要求 / 使用说明',m.text,'area')+field('link','目标链接或素材来源（选填）',m.link,'url')+field('tags','标签（用空格分隔）',m.tags)+
   '<p class="muted">请使用已获授权的物料。'+(guest()?'仅在本机浏览器保存。':'文件保存在工作区。')+'不会自动发布。</p>',async d=>{
    const link=url(d.link),name=d.name.trim(),text=d.text.trim(),tags=d.tags.trim()
    if(!name||name.length>120||text.length>12000||tags.length>500)throw Error('请核对标题、正文和标签长度。')
    if(!d.upload.size&&!m.file&&!text&&!link)throw Error('请至少添加一个文件、一段文案或一个链接。')
    const file=d.upload.size?await saveFile(d.upload):m.file
    const next={uid:m.uid||crypto.randomUUID(),version:crypto.randomUUID(),name,text,tags,kind:d.kind,file,time:now(),link}
    await change(()=>{if(i<0)(B.materials??=[]).unshift(next);else B.materials[i]=next})
    filterKind='';term=''
   },i<0?'保存物料':'保存修改')
  const form=dlg.querySelector('form').elements
  form.upload.onchange=()=>{
   const f=form.upload.files[0];if(!f)return
   if(!form.name.value.trim())form.name.value=f.name.replace(/\.[a-z0-9]+$/i,'')
   if(f.type==='video/mp4')form.kind.value='视频素材'
   if(f.type==='application/pdf')form.kind.value='参考资料'
  }
 }
 const art=(m,large=false)=>m.file?.type?.startsWith('image/')?thumb(m.file):large&&m.file?.type==='video/mp4'?thumb(m.file,true):icon(m.file?.type==='video/mp4'?'clapperboard':m.link?'link':'file-text')
 function details(i){
  const m=items()[i];if(!m)return
  let link=''
  if(m.link)link='<p><a class="pfUrl" target="_blank" rel="noreferrer noopener" href="'+esc(url(m.link))+'">'+esc(m.link)+'</a></p>'
  modal('物料详情','<small>'+esc(fullname()+'　/　'+m.kind)+'</small><div class="pfLarge">'+art(m,true)+'</div><h2>'+esc(m.name)+'</h2><p class="pre">'+esc(m.text)+'</p><small>'+esc(m.tags)+'</small>'+link+
   '<div class="flex">'+(m.file?act('下载原件','file('+i+')','download'):'')+(m.kind!=='品牌标识'&&assetTypes.includes(m.file?.type)?btn('加 Logo','BrandExport.material('+i+')','stamp','outline'):'')+act('编辑','material('+i+')','pencil')+act('用于图文','use('+i+',0)','square-pen','primary')+act('用于视频','use('+i+',4)','video','primary')+act('移出物料库','remove('+i+')','','bare')+'</div>')
  hydrate()
 }
 function use(i,k){
  const m=items()[i]
  dlg.close();go(k?2:1);create(k)
  const form=dlg.querySelector('form').elements
  form.title.value=m.name
  form.brief.value=[m.text,m.tags].filter(Boolean).join('\n')
  if(m.link)form.cta.value=m.link
  form.promo.value=m.uid
 }
 async function remove(i){
  if(!confirm('从当前物料库移除？已关联的稿件会保留原附件，未发布的稿件需重新核对引用。'))return
  await change(()=>B.materials.splice(i,1));dlg.close();go(16)
 }
 function take(){
  const shared=root().materials||[]
  modal('从品牌日常选用','<p class="muted">复制一份到当前项目，后续编辑互不影响。</p>'+shared.map((m,i)=>'<label><input name="m'+i+'" type="checkbox"> '+esc(m.name+' · '+m.kind)+'</label>').join(''),async data=>{
   const rows=shared.filter((m,i)=>data['m'+i]&&!items().some(v=>v.imported===m.version))
   if(!rows.length)throw Error('请选择尚未选用的物料版本。')
   await change(()=>{(B.materials??=[]).unshift(...rows.map(m=>({...m,uid:crypto.randomUUID(),version:crypto.randomUUID(),imported:m.version,time:now()})))})
   term='';filterKind=''
  },'复制到项目')
 }
 function list(){
  const rows=items().map((m,i)=>({m,i})).filter(({m})=>(!filterKind||m.kind===filterKind)&&(!term||[m.name,m.text,m.tags,m.link,m.file?.name].join(' ').toLowerCase().includes(term.toLowerCase())))
  return rows.length?rows.map(({m,i})=>'<button class="pfTile" onclick="Portfolio.details('+i+')"><div>'+art(m)+'</div><span>'+esc(m.kind)+'　·　'+esc(m.time.slice(0,10))+'</span><strong>'+esc(m.name)+'</strong><small>'+esc(m.tags||m.text||m.file?.name||m.link)+'</small></button>').join(''):'<div class="pfEmpty">'+icon('images')+'<h2>'+(items().length?'没有符合条件的物料':'先放入第一份推广物料')+'</h2><p>'+(items().length?'换一个关键词或类型试试。':'上传海报、视频、产品图，或保存可复用的文案与链接。')+'</p></div>'
 }
 function shelf(){
  return '<div class="pfPanel"><div class="pfTop"><div><h1>推广物料</h1><p>'+esc(fullname())+'　/　'+items().length+' 份物料</p></div><div class="pfActions">'+(sub()&&root().materials?.length?act('从品牌选用','take()','folders'):'')+act('添加物料','material()','plus','primary')+'</div></div>'+
   '<div class="pfBar">'+mark(identity(),B.name)+'<div class="pfTitle"><strong>'+esc((sub()&&!B.logo?'沿用品牌':'当前')+' Logo')+'</strong><small>'+esc(identity()?.name||'上传主标识，供当前工作区使用')+'</small></div><div class="pfActions">'+(identity()?act('下载原件','logo()','download','bare'):'')+act(identity()?'更换 Logo':'上传 Logo','profile()','image-plus')+btn('图 / 视频加 Logo','BrandExport.open()','stamp','primary')+'</div></div>'+
   AutoLogo.card()+'<div class="pfFilter"><input type="search" aria-label="搜索物料" placeholder="搜索名称、标签、文案" value="'+esc(term)+'" oninput="Portfolio.search(this.value)"><select aria-label="物料类型" onchange="Portfolio.select(this.value)"><option value="">全部类型</option>'+opt(categories,filterKind)+'</select></div><div id="pfList">'+list()+'</div></div>'
 }
 function refreshList(){$('#pfList').innerHTML=list();hydrate();lucide.createIcons()}
 function selector(){
  return items().length?'<label>关联推广物料（选填）<select name="promo"><option value="">不关联</option>'+items().map(m=>'<option value="'+esc(m.uid)+'">'+esc(m.kind+' · '+m.name)+'</option>').join('')+'</select><small>保留文件与版本供审核，不向模型发送附件。</small></label>':''
 }
 function stampAsset(d){
  const m=items().find(x=>x.uid===d.promo)
  return {promo:m&&{uid:m.uid,version:m.version,name:m.name,file:m.file},brandLogo:identity()}
 }
 function references(job,i){
  const actions=(job.files||[]).map((f,n)=>BrandExport.button(f,i,n,job.files.length>1?'附件 '+(n+1)+' 加 Logo':'加 Logo')).join('')
  const compose=!actions&&!job.growthId?btn('选素材加 Logo','BrandExport.draft('+i+')','stamp','outline'):''
  if(!job.promo&&!job.brandLogo&&!actions&&!compose)return ''
  return '<div class="pfRefs">'+actions+compose+(job.brandLogo?act('创作时的 Logo','jobFile('+i+',true)','download','bare'):'')+(job.promo?job.promo.file?act(esc(job.promo.name),'jobFile('+i+',false)','paperclip','bare'):'<small>物料 · '+esc(job.promo.name)+'</small>':'')+'</div>'
 }
 function panel(){
  if(page===0){
   const hero=$('.hero')
   if(!B.campaigns?.length&&!daily()&&hero){
    hero.querySelector('h1').textContent=B.name+' · 内容工作台'
    hero.querySelector('p').textContent=B.intent||'先补充推广物料，再策划本期图文与视频。'
   }
   hero?.insertAdjacentHTML('afterend',bar())
  }
  if(page===5||page===9||page===12&&!daily())$('section').insertAdjacentHTML('afterbegin',bar())
  if(sub()&&[4,5,6,7].includes(page))$('section').insertAdjacentHTML('afterbegin','<p class="pfFoot">'+esc(root().name)+'　/　此处为品牌共享资料与积分，各项目的推广物料和稿件独立保存。</p>')
  hydrate()
 }
 function defaults(d){
  d.goal=purpose()
  if(B.kind)d.kind=B.kind
  if(B.networks?.length)d.platform=B.networks[0]
  if(B.intent)d.scene=B.intent
  if(sub()){d.product=B.name;d.selected=-1;d.claim='';d.proof=''}
 }
 return {read,saveFile,validate,download,identity,change,guest,root,items,menu,setActive,enter,profile,newBrand,newProject,panel,center,scopeKey,fullname,sub,daily,site,purpose,shelf,dispose,defaults,
  archive,toggle(){unseen=!unseen;go(15)},select(k){filterKind=k;refreshList()},search(t){term=t.trim();refreshList()},material,details,take,use,remove,
  file:i=>download(items()[i].file),logo:()=>download(identity()),jobFile:(i,l)=>download(l?B.jobs[i].brandLogo:B.jobs[i].promo.file),selector,stampAsset,references,
  changed:j=>j.promo&&!items().some(m=>m.uid===j.promo.uid&&m.version===j.promo.version),
  resetLocal:()=>indexedDB.deleteDatabase(idbName)}
})()

// Bake the selected brand artwork into a copy, keeping source files and audio intact.
const BrandExport=(()=>{
 const P=Portfolio
 const places=['左上','上居中','右上','左下','下居中','右下']
 const can=f=>assetTypes.includes(f?.type)
 function marks(){
  const rows=[],seen=new Set()
  function add(file,name){
   if(!file?.type.startsWith('image/')||seen.has(file.id))return
   seen.add(file.id);rows.push({file,name})
  }
  add(P.identity(),P.sub()&&B.logo?'项目 Logo':'品牌 Logo')
  add(P.root().logo,'品牌 Logo')
  for(const m of P.items().concat(P.sub()?P.root().materials||[]:[]))if(m.kind==='品牌标识')add(m.file,m.name)
  return rows
 }
 function position(w,h,img,s,t,duration){
  const {width,height,x,y}=LogoRules.box(w,h,img.naturalWidth,img.naturalHeight,s)
  const fade=s.tail?Math.min(1,Math.max(0,(t-Math.max(0,duration-3))/.25)):1
  return {width,height,x,y,opacity:s.opacity*fade/100}
 }
 function painter(w,h,img,s,duration){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{alpha:!duration})
  if(!ctx)throw Error('设备无法创建画布，请缩小素材后再试。')
  ctx.imageSmoothingQuality='high'
  return {canvas,ctx,stamp(t){
   const r=position(w,h,img,s,t,duration)
   if(!r.opacity)return
   ctx.save()
   ctx.globalAlpha=r.opacity
   ctx.drawImage(img,r.x,r.y,r.width,r.height)
   ctx.restore()
  }}
 }
 async function encode(file,paint,signal,progress){
  if(!window.VideoEncoder||!window.VideoDecoder)throw Error('视频导出需要支持视频编码的浏览器，请在电脑端新版 Chrome 中打开。')
  const M=await import('./mediabunny.js')
  const input=new M.Input({source:new M.BlobSource(file),formats:[M.MP4]})
  const output=new M.Output({target:new M.BufferTarget(),format:new M.Mp4OutputFormat()})
  try{
   const {canvas,ctx,stamp}=paint
   const conversion=await M.Conversion.init({input,output,video:{
    codec:'avc',bitrate:M.QUALITY_HIGH,allowTransformationMetadata:false,forceTranscode:true,
    processedWidth:canvas.width,processedHeight:canvas.height,
    process(sample){
     sample.draw(ctx,0,0,canvas.width,canvas.height)
     stamp(sample.timestamp)
     return canvas
    }
   }})
   if(!conversion.isValid||conversion.discardedTracks.length||!(await input.getPrimaryVideoTrack()))
    throw Error('无法完整保留音视频轨道，请使用 H.264 / AAC 编码的 MP4，在电脑端 Chrome 中导出。')
   conversion.onProgress=p=>progress(Math.min(99,Math.round(p*100)))
   signal.throwIfAborted()
   signal.addEventListener('abort',()=>conversion.cancel().catch(()=>{}),{once:true})
   await conversion.execute()
   return new Blob([output.target.buffer],{type:'video/mp4'})
  }finally{input.dispose()}
 }
 function slider(key,label,value,min,max){
  return '<label><span>'+label+'<output id="be'+key+'Value"></output></span><input type="range" id="be'+key+'" min="'+min+'" max="'+max+'" value="'+value+'"></label>'
 }
 function open(original,meta={}){
  if(document.querySelector('.brandExport'))return
  const scope=B,logos=marks(),box=document.createElement('dialog')
  box.className='brandExport'
  box.setAttribute('aria-label','图 / 视频加 Logo')
  box.innerHTML='<div class="row"><div><small>'+esc(P.fullname())+'</small><h2>图 / 视频加 Logo</h2></div><button id="beClose" aria-label="关闭合成工具">'+icon('x')+'</button></div>'+
   '<div class="beGrid"><div class="bePreview"><div class="beStage"><button id="bePick">'+icon('image-plus')+'选择图片或视频<small>PNG、JPEG、WebP 或 MP4 · 64 MB 内</small></button><div id="beFrame" hidden><img id="beOverlay" alt=""></div></div>'+
   '<div id="beTimeline" hidden><button id="bePlay" aria-label="预览片段">播放</button><input id="beSeek" type="range" min="0" step=".01" value="0" aria-label="视频进度"><small id="beClock"></small></div>'+
   '<div class="beInfo"><small id="beInfo">保留原件，另存副本</small><button id="beReplace" hidden>换素材</button></div>'+
   '<input type="file" hidden id="beSource" accept="image/png,image/jpeg,image/webp,video/mp4"></div>'+
   '<div class="beControls"><fieldset><label>使用标识<select id="beLogo">'+logos.map(({name},i)=>'<option value="'+i+'">'+esc(name)+'</option>').join('')+'<option value="once">本次上传</option></select></label>'+
   '<label id="beUpload" hidden>选择 Logo，建议透明 PNG<input type="file" id="beCustom" accept="image/png,image/jpeg,image/webp"></label>'+
   '<div class="bePlaces" role="group" aria-label="标识位置">'+places.map((name,i)=>'<button data-place="'+i+'">'+name+'</button>').join('')+'</div>'+
   slider('Width','标识宽度',14,5,70)+slider('Opacity','不透明度',100,10,100)+slider('Edge','边距',4,0,15)+
   '<label id="beWhen" hidden>显示时段<select id="beMode"><option value="all">全程显示</option><option value="tail">仅片尾 3 秒 · 淡入</option></select></label><button id="beRemember" type="button" hidden></button></fieldset>'+
   '<small id="beHint"></small><div id="beStatus" role="status" aria-live="polite"></div><progress hidden max="100" value="0" aria-label="合成进度"></progress>'+
   '<button id="beBuild" class="primary" disabled>生成带 Logo 的副本</button><div id="beDone" hidden><a class="outline" id="beDownload">下载</a><button class="primary" id="beSave">存入成品库</button></div></div></div>'
  document.body.append(box);lucide.createIcons({root:box})
  box.showModal()
  const q=id=>box.querySelector('#be'+id),frame=q('Frame'),controls=box.querySelector('fieldset'),progress=box.querySelector('progress')
  const urls=new Set(), link=blob=>{const url=URL.createObjectURL(blob);urls.add(url);return url}
  function drop(url){if(urls.delete(url))URL.revokeObjectURL(url)}
  let source,sourceFile,media,logo,logoFile,markRef,video=false,place=2,w,h,duration=0,result,task,writing=false
  let version=0,logoVersion=0,ready=false
  const status=(msg='',bad=false)=>{q('Status').textContent=msg;q('Status').classList.toggle('beError',bad)}
  const prefs=()=>({place,width:+q('Width').value,opacity:+q('Opacity').value,edge:+q('Edge').value,tail:video&&q('Mode').value==='tail'})
  const valid=()=>!!(ready&&logo&&sourceFile&&media)
  function reset(){
   if(result){drop(q('Download').href);q('Download').removeAttribute('href');result=null}
   if(!valid())q('Remember').hidden=true
   q('Done').hidden=true;q('Build').hidden=false;q('Build').disabled=!valid()||!!task
  }
  function paint(){
   if(!box.open||!ready)return
   if(video){
    q('Seek').value=media.currentTime
    q('Clock').textContent=media.currentTime.toFixed(1)+' / '+duration.toFixed(1)+' 秒'
   }
   if(!logo)return
   const r=position(w,h,logo,prefs(),media.currentTime||0,duration)
   Object.assign(q('Overlay').style,{left:r.x/w*100+'%',top:r.y/h*100+'%',width:r.width/w*100+'%',height:r.height/h*100+'%',opacity:r.opacity})
  }
  function refresh(){
   reset()
   for(const b of controls.querySelectorAll('[data-place]'))b.setAttribute('aria-pressed',String(+b.dataset.place===place))
   for(const k of ['Width','Opacity','Edge'])q(k+'Value').value=q(k).value+'%'
   q('Remember').hidden=!valid()
   if(valid()){rememberLabel();status()}
   paint()
  }
  function cancel(e){if(writing){e.preventDefault();return}box.close()}
  q('Close').onclick=cancel;box.oncancel=cancel
  box.onclose=()=>{
   task?.abort()
   if(video)media?.pause()
   urls.forEach(drop);box.remove()
  }
  function playback(){
   if(!box.open||!video||!ready)return
   paint()
   if(!media.paused)requestAnimationFrame(playback)
  }
  q('Play').onclick=()=>{if(ready&&video)media.paused?media.play().catch(()=>status('暂时无法播放，请拖动进度条预览。',true)):media.pause()}
  q('Seek').oninput=()=>{if(ready&&video){media.currentTime=+q('Seek').value;paint()}}
  const tailView=()=>{if(ready&&video){media.pause();media.currentTime=prefs().tail?Math.max(0,duration-1):0}}
  q('Mode').onchange=()=>{tailView();refresh()}
  controls.querySelectorAll('input[type=range]').forEach(el=>el.oninput=refresh)
  controls.querySelectorAll('[data-place]').forEach(el=>el.onclick=()=>{place=+el.dataset.place;refresh()})
  const format=()=>video?'video':'image'
  const rememberLabel=()=>q('Remember').textContent='记住'+(P.sub()?'本项目':'本品牌')+(video?'视频':'图片')+'样式'
  q('Remember').onclick=async()=>{
   if(busy||writing||task||!valid()||B!==scope)return
   writing=true;busy=true;lock(true);q('Close').disabled=true
   try{
    const style={...prefs(),mark:q('Logo').value==='0'?'':markRef?.id||''}
    await P.change(()=>{(scope.logoStyles??={})[format()]=style
     if(P.sub()&&scope.autoLogo?.[format()]!=='off')(scope.autoLogo??={})[format()]='on'
    })
    AutoLogo.update()
    status('样式已保存。下次为'+(video?'视频':'图片')+'加 Logo 时自动套用。'+(markRef?'':'本次上传的标识不保存。'))
   }catch(e){status(e.message,true)}
   finally{busy=false;writing=false;lock(false);q('Close').disabled=false}
  }
  function restore(style){
   if(!style)return
   if(places[style.place])place=style.place
   q('Width').value=style.width;q('Opacity').value=style.opacity;q('Edge').value=style.edge
   if(video)q('Mode').value=style.tail?'tail':'all'
  }
  async function pickLogo(){
   const n=++logoVersion
   const selected=logos[+q('Logo').value]
   q('Upload').hidden=!!selected
   if(logo)drop(logo.src)
   logo=null;q('Overlay').hidden=true;reset()
   try{
    const blob=selected?await P.read(selected.file):q('Custom').files[0]
    if(!blob)return
    await P.validate(blob,true)
    if(!box.open||logoVersion!==n)return
    const img=new Image();img.src=link(blob);await img.decode()
    if(!box.open||logoVersion!==n)return
    logo=img;logoFile=blob;markRef=selected?.file
    q('Overlay').src=logo.src;q('Overlay').hidden=false
    const wide=img.naturalWidth>img.naturalHeight*2
    q('Width').value=wide?42:14;place=wide?4:2
    if(ready){
     const style=scope.logoStyles?.[format()]
     if(selected&&style&&(style.mark?style.mark===markRef.id:selected===logos[0]))restore(style)
    }
    refresh()
   }catch(e){if(logoVersion===n)status('Logo 加载失败。'+e.message,true)}
  }
  q('Logo').onchange=pickLogo;q('Custom').onchange=pickLogo
  async function pickSource(f){
   if(!f)return
   const n=++version
   if(video)media?.pause()
   if(media){drop(media.src);media.remove();media=null}
   ready=false;reset();frame.hidden=q('Timeline').hidden=q('When').hidden=true;q('Pick').hidden=false
   status('正在读取素材…')
   try{
    if(!can(f))throw Error('请选择图片或 MP4。')
    const blob=f.id?await P.read(f):f
    await P.validate(blob)
    if(version!==n||!box.open)return
    const newVideo=f.type==='video/mp4'
    if(source&&newVideo!==video){
     const wide=logo&&logo.naturalWidth>logo.naturalHeight*2
     place=wide?4:2;q('Width').value=wide?42:14;q('Edge').value=4;q('Opacity').value=100;q('Mode').value='all'
     if(q('Logo').value!=='once'&&q('Logo').value!=='0'){q('Logo').value='0';await pickLogo()}
     if(version!==n||!box.open)return
    }
    source=f;sourceFile=blob;video=newVideo
    const el=media=document.createElement(video?'video':'img')
    if(video){
     el.muted=true;el.playsInline=true;el.preload='auto'
     await new Promise((resolve,reject)=>{
      el.onloadeddata=resolve;el.onerror=()=>reject(Error('无法解码，请换用 H.264 格式的 MP4。'))
      el.src=link(blob)
     })
    }else{el.src=link(blob);await el.decode()}
    if(version!==n||!box.open)return
    duration=video?el.duration:0;w=video?el.videoWidth:el.naturalWidth;h=video?el.videoHeight:el.naturalHeight
    if(!w||!h||video&&(!Number.isFinite(duration)||duration<=0))throw Error('无法读取尺寸或时长。')
    if(video){
     const scale=Math.min(1,1920/Math.max(w,h),1080/Math.min(w,h))
     w=Math.max(2,Math.round(w*scale/2)*2);h=Math.max(2,Math.round(h*scale/2)*2)
     q('Seek').max=duration
     el.onseeked=paint;el.ontimeupdate=paint
     el.onplay=()=>{q('Play').textContent='暂停';playback()}
     el.onpause=()=>q('Play').textContent='播放'
    }
    frame.style.aspectRatio=w+'/'+h;frame.style.setProperty('--ar',w/h)
    frame.prepend(el);frame.hidden=false;q('Pick').hidden=true;q('Replace').hidden=false
    q('Timeline').hidden=q('When').hidden=!video
    q('Info').textContent=(video?'MP4':'PNG')+'　'+w+' × '+h+(video?'　静音预览 · 导出保留原声':'　原始尺寸')
    q('Hint').textContent=(f.id?'请检查原件是否已有标识。':'')+(P.guest()?'访客成品只保存在本机浏览器。':'存入成品库后为待审核，原件不变。')
    ready=true
    const style=scope.logoStyles?.[format()]
    if(style&&q('Logo').value!=='once'){
     const index=Math.max(0,logos.findIndex(m=>m.file.id===style.mark))
     if(index!==+q('Logo').value){q('Logo').value=String(index);await pickLogo()}
     if(version!==n||!box.open)return
     restore(style)
    }
    if(!q('Status').classList.contains('beError'))status()
    tailView();refresh()
   }catch(e){if(n===version)status(e.message,true)}
  }
  q('Pick').onclick=q('Replace').onclick=()=>q('Source').click()
  q('Source').onchange=()=>{const f=q('Source').files[0];q('Source').value='';pickSource(f)}
  function lock(value){
   controls.disabled=q('Replace').disabled=q('Build').disabled=q('Save').disabled=value
  }
  const title=()=>String((source===original||!original&&meta.k!=null)&&meta.title||source.name.replace(/\.[^.]*$/,'')).slice(0,96)+' · '+scope.name
  q('Build').onclick=async()=>{
   if(!valid()||task)return
   if(video)media.pause()
   if(source===original&&(meta.stamp||meta.key||source.logoState&&['applied','manual','existing','confirmed','review'].includes(source.logoState))&&!confirm('原件可能已有 Logo。仍要手动叠加一个新标识吗？'))return
   const operation=task=new AbortController()
   lock(true);status('正在合成…')
   try{
    const paint=painter(w,h,logo,prefs(),duration)
    let blob
    if(video){
     progress.value=0;progress.hidden=false
     blob=await encode(sourceFile,paint,operation.signal,n=>{progress.value=n;status('正在合成视频　'+n+'%')})
    }else{
     paint.ctx.drawImage(media,0,0,w,h);paint.stamp(0)
     blob=await new Promise(resolve=>paint.canvas.toBlob(resolve,'image/png'))
    }
    if(!box.open)return
    if(!blob?.size)throw Error('合成失败，请换用较小的文件。')
    const ext=video?'mp4':'png'
    result=new File([blob],title().replace(/[\\/:*?"<>|]/g,'-')+'.'+ext,{type:blob.type})
    const a=q('Download');a.href=link(result);a.download=result.name;a.textContent='下载 '+ext.toUpperCase()
    q('Build').hidden=true;q('Done').hidden=false
    q('Save').hidden=result.size>64*1024**2
    status(q('Save').hidden?'副本超过 64 MB，请直接下载。':'已合成　'+(result.size/1024**2).toFixed(2)+' MB · 调整参数可重新生成')
   }catch(e){if(box.open)status('未生成副本。'+e.message,true)}
   finally{task=null;progress.hidden=true;lock(false)}
  }
  q('Save').onclick=async()=>{
   if(!result||writing||busy||B!==scope)return
   if(dlg.open&&dlg.querySelector('[name=title]')&&!confirm('保存副本后将关闭编辑窗口，未保存的文字修改会丢失。继续吗？'))return
   writing=true;busy=true;lock(true);q('Close').disabled=true;status('正在保存…')
   try{
    const info=source===original||!original&&meta.k!=null?meta:{},s=prefs()
    const file=await P.saveFile(result),brandLogo=markRef||await P.saveFile(logoFile,true)
    file.logoState='manual';file.sha256=await AutoLogo.digest(result)
    if(B!==scope||!box.open)throw Error('工作区已切换，请重新打开。')
    const desc=places[s.place]+' · 宽度 '+s.width+'% · 不透明度 '+s.opacity+'% · 边距 '+s.edge+'%'+(video?(s.tail?' · 片尾 3 秒':' · 全程'):'')
    await P.change(()=>scope.jobs.unshift({
     title:title(),k:info.k!=null&&(info.k>=4)===video?info.k:(video?7:2),creative:video&&!!(info.creative||info.key),s:1,time:now(),
     model:'Logo 合成',files:[file],brandLogo,stamp:s,text:info.caption||info.text||info.title||title(),
     tags:info.tags,caption:info.caption,spec:desc,refs:[P.fullname(),source.name,brandLogo.name].join(' / '),
     promo:info.promo,sources:info.sources
    }))
    box.close();if(dlg.open)dlg.close();go(12,P.daily()?'private':video?'video':'image')
   }catch(e){status('未存入成品库。'+e.message,true)}
   finally{writing=false;busy=false;lock(false);q('Close').disabled=false}
  }
  refresh();pickLogo();if(original)pickSource(original)
 }
 return {open,painter,encode,
  button:(f,i,n,label='加 Logo')=>can(f)?btn(label,'BrandExport.job('+i+','+n+')','stamp','outline'):'',
  job(i,n){const j=B.jobs[i];open(j.files[n],j)},
  draft(i){const j=B.jobs[i];open(can(j.promo?.file)&&j.promo.file.id!==j.brandLogo?.id?j.promo.file:null,j)},
  day(i){const row=XS.session.lib.dailyArtwork[i];open(row.file,row)},
  material(i){const m=P.items()[i];open(m.file,{...m,title:m.name,promo:P.stampAsset({promo:m.uid}).promo})},
  download(id){const f=B.jobs.flatMap(j=>j.files||[]).find(f=>f.id===id);if(f)P.download(f)}
 }
})()
