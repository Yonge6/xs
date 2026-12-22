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
  "其他",
];
const goals = [
  "有效咨询",
  "商品下单",
  "到店预约",
  "免费试听",
  "应用下载",
  "付费订阅",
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
function logResult(i) {
  const j = B.jobs[i],
    r = j.result || {};
  if (!j.result && (j.s !== 2 || outdated(j)))
    return alert("请先核对资料并通过审核。");
  modal(
    "登记发布与效果",
    "<p>" +
      esc(j.title) +
      '</p><p class="notice">仅记录实际发布情况，不会代发。数据按同一发布时间窗口累计填写，重复保存将更新原记录。</p>' +
      (j.campaign||j.growthId
        ? "<h3>" + esc(j.platform + " · " + j.goal) + "</h3>"
        : '<div class="grid two">' +
          field("platform", "平台", r.platform, channelsList) +
          field("goal", "观察指标", r.goal, goals) +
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
      field("leads", "有效咨询数", r.leads, "number") +
      field("orders", "成交订单数", r.orders, "number") +
      field("visits", "到店预约数", r.visits, "number") +
      field("listens", "免费试听数", r.listens, "number") +
      field("installs", "应用下载数", r.installs, "number") +
      field("subscriptions", "付费订阅数", r.subscriptions, "number") +
      field("minutes", "人工制作分钟", r.minutes, "number") +
      field("spend", "制作与投放成本（元）", r.spend, "number") +
      "</div>" +
      field("lesson", "观察与下一轮调整", r.lesson) +
      (j.result ? btn("撤销登记", "undoLog(" + i + ")", "undo-2") : ""),
    async (d) => {
      if (d.day > today()) throw Error("不能登记未来的发布。");
      if (
        !d.link.trim() ||
        B.jobs.some((x) => x !== j && x.result?.link === d.link.trim())
      )
        throw Error("请使用不同的作品链接或记录编号。");
      const goal = j.goal || d.goal;
      if (d.period !== "待回填" && (!d.views || !d[metricKey(goal)]))
        throw Error("请填写曝光量和对应的观察指标，确实为零时填 0。");
      j.result = {
        ...d,
        link: d.link.trim(),
        goal,
        platform: j.platform || d.platform,
      };
      j.time = now();
      await sync();
    },
    "保存记录",
  );
  dlg.querySelector("[name=day]").max = today();
  dlg.querySelectorAll("input[type=number]").forEach((x) => {
    x.min = 0;
    x.step = x.name === "spend" ? 0.01 : 1;
  });
}
async function undoLog(i) {
  if (!confirm("仅移除工作区发布记录和效果数据，不改变平台上的作品。继续？"))
    return;
  delete B.jobs[i].result;
  await sync();
  dlg.close();
  render();
}
const metricKey = (g) =>
  ["leads", "orders", "visits", "listens", "installs", "subscriptions"][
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
    head("发布复盘", "先审核稿件，再手动登记发布与效果。") +
    (window.previewMode && S.active===0 ? btn("查看每日自动化","go(13)","calendar-clock","outline") : "") +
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
    compare(a)
  );
}
function exportReview() {
  const a = B.jobs.filter((j) => !reviewFilter || j.campaign === reviewFilter);
  const out = [
    [
      "标题",
      "形式",
      "版本",
      "审核",
      "平台",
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
      "付费订阅",
      "制作分钟",
      "成本元",
      "观察指标",
      "下轮建议",
    ],
    ...a.map((j) => {
      const r = j.result || {};
      return [
        j.title,
        (j.growthId?'搜索落地页':j.creative?'创意短片':types[j.k]),
        j.variant,
        states[j.s],
        r.platform || j.platform,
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
        r.subscriptions,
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
  if(!XS.session.admin) return (j.files||[]).map(f=>"<p>"+assetLink(f)+"</p>").join("")+'<p class="muted">访客可保存文字草稿。附件需登录管理账号上传。</p>';
  return (
    '<details class="assetPanel"><summary>私有附件 · ' +
    (j.files?.length || 0) +
    ' 个</summary><p>可多选，单个文件 ≤ 64 MB。仅管理员可下载，不会自动公开。</p><input type="file" name="deliverables" accept="image/png,image/jpeg,image/webp,video/mp4" multiple>' +
    (j.files || []).map((f) => "<p>" + assetLink(f) + "</p>").join("") +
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
      "预览本地成品，点击稿件可查看正文、创作依据与历史版本。上传或保存不会发布。",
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
  if (!a.length)
    return (
      html +
      '<div class="box empty"><h2>还没有上传成品</h2><p>打开一份稿件，展开「上传或下载成品」，添加 PNG、JPEG、WebP 或 MP4 后保存。</p>' +
      btn("选择稿件", "go(3)", "folder", "primary") +
      "</div>"
    );
  for (const vid of [false, true]) {
    if (days.length && vid !== (galleryPane === "video")) continue;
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
            assetLink(f) +
            "</div>" +
            btn(esc(j.title), "edit(" + i + ")", "file-text") +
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
