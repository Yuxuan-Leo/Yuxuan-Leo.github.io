# 解读π0.6演示架构图

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`d222ee58-a188-4ae6-8977-95d2c64d0938`  
> 导出时间：2026-12-27 19:06:10（北京时间）  
> 最后更新：2026-12-27 18:55:27（北京时间）  
> 37 轮提问、44 次回答、30 个交互图、25 个附件

---

## 第 1 轮 · 提问 · 2026-12-25 09:32:12

这个是π0.6的演示架构图 你解读一下哈

- 附件：[pi06_recap_flow.html](attachments/pi06_recap_flow.html)

### 回答 · glm-5.3-flash · 2026-12-25 09:32:12 → 2026-12-25 09:43:06

我先快速核实两个细节（裁判 V 的档位设计、重训时是否冻结大脑），然后给你完整解读。

好的，这张图把 π*0.6 的核心方法 **RECAP**（RL with Experience and Corrections via Advantage-conditioned Policies）画成了一个六步闭环。先给你一张我梳理后的总览图，再逐块拆解：

<show_widget>
<title>pi06_recap_six_steps</title>
<loading_messages>["正在画六步闭环图"]</loading_messages>
<widget_code>
<svg width="100%" viewBox="0 0 680 441" role="img">
  <title>π*0.6 与 RECAP 六步闭环全景</title>
  <desc>从示范打底、真机存录像、倒推教裁判V、求和算优势、离线重训小脑到锁定I=1部署的闭环流程图</desc>
  <text class="th" x="340" y="24" text-anchor="middle" dominant-baseline="central">π*0.6 · RECAP 六步闭环全景</text>

  <g class="c-teal">
    <rect class="box" x="40" y="44" width="180" height="130" rx="8"/>
    <text class="th" x="54" y="68" dominant-baseline="central">1 · 模型与示范打底</text>
    <text class="ts" x="54" y="96" dominant-baseline="central">大脑 Gemma 3 4B 规划</text>
    <text class="ts" x="54" y="116" dominant-baseline="central">小脑 860M · 50Hz 控臂</text>
    <text class="ts" x="54" y="136" dominant-baseline="central">人类示范微调打底</text>
    <text class="ts" x="54" y="158" dominant-baseline="central">短板：遇意外越错越远</text>
  </g>

  <g class="c-teal">
    <rect class="box" x="250" y="44" width="180" height="130" rx="8"/>
    <text class="th" x="264" y="68" dominant-baseline="central">2 · 真机跑完存录像</text>
    <text class="ts" x="264" y="96" dominant-baseline="central">小脑自主跑完整批任务</text>
    <text class="ts" x="264" y="116" dominant-baseline="central">按帧记 r，1000 帧 1000 个</text>
    <text class="ts" x="264" y="136" dominant-baseline="central">人只判结局，偶尔救场</text>
    <text class="ts" x="264" y="158" dominant-baseline="central">未结束帧记小负数(耗时)</text>
  </g>

  <g class="c-amber">
    <rect class="box" x="460" y="44" width="180" height="130" rx="8"/>
    <text class="th" x="474" y="68" dominant-baseline="central">3 · 倒推教裁判 V</text>
    <text class="ts" x="474" y="96" dominant-baseline="central">670M 裁判只看单帧画面</text>
    <text class="ts" x="474" y="116" dominant-baseline="central">倒推每帧剩余步数作答案</text>
    <text class="ts" x="474" y="136" dominant-baseline="central">201 档选 1 监督训准</text>
    <text class="ts" x="474" y="158" dominant-baseline="central">201 是档数，不是帧数</text>
  </g>

  <g class="c-amber">
    <rect class="box" x="460" y="263" width="180" height="130" rx="8"/>
    <text class="th" x="474" y="287" dominant-baseline="central">4 · 求和算优势 A</text>
    <text class="ts" x="474" y="315" dominant-baseline="central">帧：1000 帧 = 1000 个 r</text>
    <text class="ts" x="474" y="335" dominant-baseline="central">档：每帧投 1 张分数票</text>
    <text class="ts" x="474" y="355" dominant-baseline="central">A = 50 个 r 求和 + 后前</text>
    <text class="ts" x="474" y="377" dominant-baseline="central">A&gt;0 好样本，A&lt;0 错题</text>
  </g>

  <g class="c-red">
    <rect class="box" x="250" y="263" width="180" height="130" rx="8"/>
    <text class="th" x="264" y="287" dominant-baseline="central">5 · 离线重训小脑</text>
    <text class="ts" x="264" y="315" dominant-baseline="central">红叉阻断流向大脑梯度</text>
    <text class="ts" x="264" y="335" dominant-baseline="central">只更新 860M 小脑参数</text>
    <text class="ts" x="264" y="355" dominant-baseline="central">I=1 与 I=0 数据都用</text>
    <text class="ts" x="264" y="377" dominant-baseline="central">真机停机，后台离线训练</text>
  </g>

  <g class="c-teal">
    <rect class="box" x="40" y="263" width="180" height="130" rx="8"/>
    <text class="th" x="54" y="287" dominant-baseline="central">6 · 锁定 I=1 部署</text>
    <text class="ts" x="54" y="315" dominant-baseline="central">拨片锁死在 A&gt;0 一档</text>
    <text class="ts" x="54" y="335" dominant-baseline="central">小脑 50Hz 直接控真机</text>
    <text class="ts" x="54" y="355" dominant-baseline="central">裁判 V 下班，零额外开销</text>
    <text class="ts" x="54" y="377" dominant-baseline="central">吞吐 2.2x，失败率减半</text>
  </g>

  <line class="arr" x1="220" y1="109" x2="246" y2="109" marker-end="url(#arrow)"/>
  <line class="arr" x1="430" y1="109" x2="456" y2="109" marker-end="url(#arrow)"/>
  <line class="arr" x1="550" y1="174" x2="550" y2="259" marker-end="url(#arrow)"/>
  <line class="arr" x1="460" y1="328" x2="434" y2="328" marker-end="url(#arrow)"/>
  <line class="arr" x1="250" y1="328" x2="224" y2="328" marker-end="url(#arrow)"/>
  <g class="c-teal">
    <line class="arr" x1="130" y1="263" x2="130" y2="178" marker-end="url(#arrow)" stroke-dasharray="4 4"/>
    <text class="ts" x="140" y="222" dominant-baseline="central">每轮真机经验反哺下一轮</text>
  </g>

  <rect x="40" y="405" width="12" height="12" rx="2" fill="var(--c-teal)"/>
  <text class="ts" x="58" y="411" dominant-baseline="central">前向与部署</text>
  <rect x="150" y="405" width="12" height="12" rx="2" fill="var(--c-amber)"/>
  <text class="ts" x="168" y="411" dominant-baseline="central">上帝视角打标</text>
  <rect x="290" y="405" width="12" height="12" rx="2" fill="var(--c-red)"/>
  <text class="ts" x="308" y="411" dominant-baseline="central">离线训练</text>
</svg>
</widget_code>
</show_widget>

## 模型本体：一个大脑、一个小脑、一个编外裁判

- **大脑**：Gemma 3 **4B** 的 VLM，负责看懂 3 路相机画面 + 指令（“做咖啡”），规划子任务——这对应 π0.6 相比 π0.5 换用 4B Gemma 3 骨干、动作专家从 300M 扩到 **860M** 的升级 [π*0.6 · DOCSAID](https://docsaid.org/en/blog/papers/robot-learning/pi-06)。
- **小脑**：860M 动作专家（flow matching），以 **50Hz** 直接输出机械臂动作。真机前向运行时**没有反向梯度**，图里那条橙红线就是“小脑输出直控真机”。
- **裁判 V**：单独训练的 **670M** 小模型（同样从 Gemma 3 初始化），只看单帧画面（不含动作），任务是“预测离成功还剩多少步”，训练后 on-the-fly 推理代价很低 [π*0.6 论文解读](https://juejin.cn/post/7652338675977011234)、[Modern Robotics 讲义](https://modernrobotics.ru/en/lessons/3-8-obobshchenie-i-rassuzhdenie.html)。

## 六步闭环在干嘛

1. **示范打底**：多平台预训练 + 人类示范微调，图示初始成功率约 45%；纯模仿的短板是真机一遇意外就容易“越错越远”，且速度上限被人类遥操作锁死。
2. **真机攒经验**：小脑自己跑完整批任务并存录像池，按帧记账。人只干两件轻量活：局末判一次成败、快砸时用手柄救场（硬件直接记录）。
3. **倒推教裁判（图里标的核心）**：拿跑完的录像“上帝视角”回放，倒推每一帧的真实剩余步数作为标准答案，再遮住答案只给 V 看那一帧，让它做“**201 选 1**”的监督题。注意图里特意强调：**201 是分数档位数，不是帧数**——1000 帧就是 1000 个样本、1000 次打分。
4. **算优势 A**：图里反复强调“三个数字各管一件事”，这是全图最容易看晕的地方：

| 概念 | 含义 | 数量关系 |
|---|---|---|
| 帧数 | 每帧记一个奖励 r | 1000 帧 = 1000 个 r |
| 201 档 | 裁判 V 对每帧投一张分数票 | 每帧 1 张票 |
| 优势 A | 把 **50 个 r 求和（不是平均）** 再加“后前”项 | 每个决策块一个 A |

   “后前”就是 advantage-conditioned 的关键：用“之后的价值减去之前的价值”，A>0 说明这一段动作比预期好（👍），A<0 说明比预期差（👎）。官方对 RECAP 的表述正是：**好坏动作数据全部保留，只告诉模型哪些是好哪些是坏** [A VLA that Learns from Experience](https://www.pi.website/blog/pistar06)。
5. **离线重训**：真机停机、纯后台训练，此时才“激活红叉”——阻断从小脑回传到 4B 大脑的梯度，**只更新 860M 小脑**。这样既能记住“好动作 vs 错题”的差距，又不会损伤大脑的泛化理解力。冻结骨干、只训动作专家是 π 系列微调的常见做法 [Hugging Face 模型卡示例](https://huggingface.co/nevertmr/pi05_so101_cup_to_bluecircle_v1_expertonly)。
6. **锁定 I=1 部署**：拨片锁死在“好”档，只走高分路线，裁判 V 下班、零额外推理开销。官方口径是吞吐**翻倍以上、失败率约减半**（图里写 2.2x / 90%+），最难的家用任务上尤其明显 [Papers with Code](https://paperswithcode.co/paper/2511.14759)、[Agientry 综述](https://agientry.com/en/articles/chef-vla-bimanual-survey)。

## 第二块图：为什么非要留一个 I=0

下半部分那个"I=1 / I=0 同屏对比"是 RECAP 和普通模仿学习的本质区别：

- **普通模仿**：好轨迹和翻车轨迹混在一个桶里拉平均 → 策略不快不稳；
- **直接删掉坏数据**：模型没见过“错在哪”，真机一歪照样撞；
- **RECAP 的做法**：I=0 当“回收桶/对照组”，专收磨蹭和翻车样本。部署时永远锁 I=1，并通过 CFG（classifier-free guidance 式的引导）让输出**远离** I=0 那套套路；训练时 I=0 则帮小脑明确“差距在哪”。

同一个模型、同一帧画面，开关拨到 I=1 走“学霸路线”、拨到 I=0 走“错题本路线”——这就是 advantage conditioning 的直观效果 [A VLA that Learns from Experience](https://www.pi.website/blog/pistar06)。

## 一句话总结

这张图讲的事情是：**π*0.6 = 一个“大脑规划 + 小脑控臂”的 VLA，靠 RECAP 把真机跑出来的录像变成裁判 V 的教材和自己的错题本，离线重训时只调小脑、保住大脑，部署时锁死好动作档位**——所以它能在连续干活（图示 13 小时做咖啡、2 小时叠新衣服）中实现吞吐翻倍、失败率减半。图里的具体数字（45% 初始成功率、2.2x、90%+）来自这份演示稿的呈现，方向与论文口径一致，精确数值建议以 [PI 官方博客](https://www.pi.website/blog/pistar06)和原文（arXiv:2511.14759）为准。

## 第 2 轮 · 提问 · 2026-12-25 10:31:50

解读后渲染出来

### 回答 · glm-5.3-flash · 2026-12-25 10:31:50 → 2026-12-25 10:50:17

好的，我把这份 HTML 演示稿的内容完整复刻成两个可交互的图：上面是「六步闭环」逐步动画（可上一步/下一步/暂停/重播，第 4 步还能切换四种场景算 A），下面是补充的「I=1 vs I=0」对比。

<show_widget>
<title>pi06_recap_six_step_demo</title>
<loading_messages>["正在生成六步演示", "正在排版交互面板"]</loading_messages>
<widget_code>
<h2 class="sr-only">π*0.6 RECAP 六步闭环交互演示</h2>
<style>
.rw{font-family:var(--font-sans);color:var(--text-primary);}
.rw .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);}
.rw .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:2px 0 8px;}
.rw button{font-family:var(--font-sans);font-size:12px;padding:5px 10px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface-2);color:var(--text-primary);cursor:pointer;}
.rw button:hover{border-color:var(--accent);}
.rw button.on{background:var(--bg-accent);border-color:var(--accent);color:var(--accent);}
.rw button:disabled{opacity:.45;cursor:default;}
.rw .dots{display:flex;gap:6px;margin-left:auto;}
.rw .dot{width:26px;height:26px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;}
.rw .dot.done{color:var(--success);}
.rw #stage{border:1px solid var(--border);border-radius:12px;background:var(--surface-1);padding:8px 8px 4px;}
.rw svg{display:block;width:100%;height:auto;}
.rw svg text{font-family:var(--font-sans);}
.rw .th{font-size:14px;font-weight:500;fill:var(--text-primary);}
.rw .t{font-size:13px;fill:var(--text-primary);}
.rw .ts{font-size:12px;fill:var(--text-secondary);}
.rw .tm{font-size:11px;fill:var(--text-muted);}
.rw .bx{fill:var(--surface-2);stroke:var(--border-strong);}
.rw .ln{stroke:var(--border);}
.rw .row{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0;align-items:center;}
.rw .cap{font-size:12px;color:var(--text-secondary);margin-top:6px;}
</style>
<div class="rw" id="rw1">
 <div class="bar">
  <button id="bPrev">上一步</button><button id="bPlay">暂停</button><button id="bNext">下一步</button><button id="bReplay">重播本步</button>
  <span class="ts" id="stepLabel"></span>
  <div class="dots" id="dots"></div>
 </div>
 <div id="stage"></div>
 <div class="cap" id="cap"></div>
</div>
<script>
(function(){
const D={1:6,2:6.5,3:6.5,4:0,5:4.5,6:6};
const S={step:1,playing:true,acc:0,scen:'fast',sub:'resc'};
const q=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>1-Math.pow(1-t,2);
function pp(pts,u){const L=[];let tot=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);L.push(d);tot+=d;}let tg=u*tot;for(let i=0;i<L.length;i++){if(tg<=L[i]||i===L.length-1){const f=L[i]?tg/L[i]:0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f];}tg-=L[i];}return pts[pts.length-1];}
const DEFS='<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--text-muted)"/></marker><marker id="aha" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--danger)"/></marker><marker id="ahg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--success)"/></marker></defs>';
function arm(bx,by){return '<g><rect class="bx" x="'+bx+'" y="'+by+'" width="40" height="26" rx="6"/><line x1="'+(bx+20)+'" y1="'+by+'" x2="'+(bx+34)+'" y2="'+(by-34)+'" stroke="var(--text-secondary)" stroke-width="5" stroke-linecap="round"/><line x1="'+(bx+34)+'" y1="'+(by-34)+'" x2="'+(bx+64)+'" y2="'+(by-20)+'" stroke="var(--text-secondary)" stroke-width="5" stroke-linecap="round"/><circle cx="'+(bx+20)+'" cy="'+by+'" r="4" fill="var(--text-secondary)"/><circle cx="'+(bx+34)+'" cy="'+(by-34)+'" r="4" fill="var(--text-secondary)"/><circle cx="'+(bx+64)+'" cy="'+(by-20)+'" r="4" fill="var(--text-secondary)"/></g>';}
function cup(x,y,c,rot){return '<g transform="translate('+x+','+y+')'+(rot?' rotate('+rot+')':'')+'"><rect x="0" y="0" width="22" height="26" rx="3" fill="var(--surface-0)" stroke="var(--c-'+c+')" stroke-width="2"/><path d="M22 7 q9 3 0 12" fill="none" stroke="var(--c-'+c+')" stroke-width="2"/></g>';}

const T={};
T[1]=()=>'<svg viewBox="0 0 680 348" role="img"><title>第1步 模型与示范</title><desc>大脑规划、小脑50Hz控制机械臂，人类示范打底</desc>'+DEFS+
'<rect class="bx" x="36" y="64" width="150" height="76" rx="10"/><text class="th" x="111" y="88" text-anchor="middle" dominant-baseline="central">现场输入</text><text class="ts" x="111" y="108" text-anchor="middle" dominant-baseline="central">3 路相机 + 关节 q</text><text class="ts" x="111" y="126" text-anchor="middle" dominant-baseline="central">指令：做咖啡</text>'+
'<line class="ln" x1="186" y1="102" x2="220" y2="102" marker-end="url(#ah)"/><text class="tm" x="204" y="90" text-anchor="middle">前向</text>'+
'<rect class="bx" x="226" y="56" width="170" height="92" rx="10"/><text class="th" x="311" y="78" text-anchor="middle" dominant-baseline="central">大脑 VLM</text><text class="ts" x="311" y="98" text-anchor="middle" dominant-baseline="central">Gemma 3 · 4B</text><text class="ts" x="311" y="116" text-anchor="middle" dominant-baseline="central">看懂现场 + 规划子任务</text>'+
'<line class="ln" x1="396" y1="102" x2="430" y2="102" marker-end="url(#ah)"/><text class="tm" x="413" y="90" text-anchor="middle">特征</text>'+
'<rect class="bx" x="436" y="56" width="170" height="92" rx="10"/><text class="th" x="521" y="78" text-anchor="middle" dominant-baseline="central">小脑 动作专家</text><text class="ts" x="521" y="98" text-anchor="middle" dominant-baseline="central">860M · flow matching</text><text class="ts" x="521" y="116" text-anchor="middle" dominant-baseline="central">好坏拨片 I：默认 I=1</text>'+
'<line x1="521" y1="148" x2="521" y2="190" stroke="var(--accent)" stroke-width="2" marker-end="url(#aha)"/><text class="ts" x="533" y="170" fill="var(--accent)">50Hz 动作</text>'+
'<line class="ln" x1="408" y1="302" x2="660" y2="302"/>'+arm(466,276)+'<g id="cupG">'+cup(0,0,'teal')+'</g>'+
'<text class="tm" x="432" y="318" text-anchor="middle">取杯处</text><text class="tm" x="604" y="318" text-anchor="middle">目标位</text>'+
'<text id="s1done" class="t" x="604" y="246" text-anchor="middle" opacity="0">完成 1 杯</text>'+
'<g id="demoG" opacity="0.7"><rect x="36" y="196" width="210" height="60" rx="10" fill="none" stroke="var(--border-strong)" stroke-dasharray="4 4"/><text class="t" x="141" y="218" text-anchor="middle" dominant-baseline="central">人类示范打底</text><text class="ts" x="141" y="238" text-anchor="middle" dominant-baseline="central">预训练 + 遥操作示范微调</text><path d="M141 196 L141 154" stroke="var(--accent)" stroke-dasharray="4 4" marker-end="url(#aha)"/></g>'+
'<text class="ts" x="36" y="286">纯示范短板：真机遇意外歪斜，容易越错越远</text><text class="ts" x="36" y="306">速度上限被人类遥控锁死 · 初始成功率约 45%</text>'+
'<circle id="d1" r="4" fill="var(--accent)" opacity="0"/><circle id="d2" r="4" fill="var(--accent)" opacity="0"/><circle id="d3" r="4" fill="var(--accent)" opacity="0"/></svg>';

T[2]=()=>{let cells='';for(let i=0;i<36;i++){const r=Math.floor(i/18),c=i%18;cells+='<rect id="c2'+i+'" x="'+(220+c*15)+'" y="'+(152+r*24)+'" width="12" height="16" rx="2" fill="var(--surface-2)" stroke="var(--border)"/>';}
return '<svg viewBox="0 0 680 348" role="img"><title>第2步 真机跑完存录像</title><desc>小脑自主跑批，按帧记录奖励存入录像池，人类只判结局和救场</desc>'+DEFS+
'<rect x="36" y="24" width="128" height="22" rx="11" fill="var(--bg-success)"/><text x="100" y="35" text-anchor="middle" dominant-baseline="central" font-size="12" fill="var(--success)">好片段 I=1</text>'+
'<rect x="176" y="24" width="128" height="22" rx="11" fill="var(--bg-danger)"/><text x="240" y="35" text-anchor="middle" dominant-baseline="central" font-size="12" fill="var(--danger)">差片段 I=0</text>'+
'<text class="tm" x="322" y="35">同一条录像里，两类片段都会入库</text>'+
'<line class="ln" x1="36" y1="300" x2="190" y2="300"/>'+arm(66,274)+cup(120,274,'teal')+
'<text class="tm" x="110" y="320" text-anchor="middle">小脑自主跑批</text>'+
'<line class="ln" x1="152" y1="250" x2="202" y2="250" marker-end="url(#ah)"/>'+
'<rect class="bx" x="208" y="96" width="286" height="196" rx="12"/><text class="t" x="351" y="118" text-anchor="middle" dominant-baseline="central">录像池 · 按帧记 r</text><text class="tm" x="351" y="138" text-anchor="middle" dominant-baseline="central">1000 帧 = 1000 个 r</text>'+cells+
'<text id="s2cnt" class="t" x="351" y="216" text-anchor="middle" dominant-baseline="central">第 0 / 1000 帧</text>'+
'<text class="ts" x="351" y="238" text-anchor="middle" dominant-baseline="central">r = -0.016（每帧耗时账）</text>'+
'<text id="s2st" class="tm" x="351" y="260" text-anchor="middle" dominant-baseline="central">录制中…</text>'+
'<rect class="bx" x="524" y="96" width="124" height="196" rx="12"/><text class="ts" x="586" y="122" text-anchor="middle" dominant-baseline="central">人类只做两件事</text><text class="ts" x="586" y="150" text-anchor="middle" dominant-baseline="central">① 局末判结局</text><text class="ts" x="586" y="170" text-anchor="middle" dominant-baseline="central">② 手柄救场</text><text class="tm" x="586" y="190" text-anchor="middle" dominant-baseline="central">（硬件直接记录）</text><text class="tm" x="586" y="216" text-anchor="middle" dominant-baseline="central">其余时间不用盯</text>'+
'<rect class="bx" x="36" y="312" width="200" height="24" rx="12"/><text class="ts" x="136" y="324" text-anchor="middle" dominant-baseline="central">未结束帧：r = -0.016（耗时）</text>'+
'<rect class="bx" x="248" y="312" width="130" height="24" rx="12"/><text class="ts" x="313" y="324" text-anchor="middle" dominant-baseline="central">成功终点：r = 0</text>'+
'<rect class="bx" x="390" y="312" width="258" height="24" rx="12"/><text class="ts" x="519" y="324" text-anchor="middle" dominant-baseline="central">失败终点：r = -η（大罚金，人工设定）</text></svg>';};

T[3]=()=>{let bins='';for(let i=0;i<30;i++){bins+='<rect x="'+(66+i*18.07).toFixed(1)+'" y="244" width="14" height="20" rx="2" fill="var(--surface-2)" stroke="var(--border)"/>';}
let cells='';for(let i=0;i<27;i++){cells+='<rect x="'+(64+i*20)+'" y="48" width="18" height="22" rx="2" fill="var(--surface-2)" stroke="var(--border)"/>';}
return '<svg viewBox="0 0 680 348" role="img"><title>第3步 倒推教裁判V</title><desc>从结局倒推每帧剩余步数，让裁判V做201选1监督题</desc>'+DEFS+
'<text class="t" x="340" y="28" text-anchor="middle" dominant-baseline="central">上帝视角：拿跑完的录像，倒推每帧还剩几步</text>'+
'<rect class="bx" x="60" y="44" width="560" height="30" rx="6"/>'+cells+
'<line id="ph" x1="618" y1="38" x2="618" y2="80" stroke="var(--c-amber)" stroke-width="2"/><polygon id="pht" points="613,38 623,38 618,46" fill="var(--c-amber)"/>'+
'<text class="tm" x="64" y="92">第 1 帧</text><text class="tm" x="408" y="92" text-anchor="middle">第 620 帧</text><text class="tm" x="616" y="92" text-anchor="end">第 1000 帧（结局）</text>'+
'<rect class="bx" x="60" y="112" width="300" height="88" rx="12"/><text class="ts" x="210" y="134" text-anchor="middle" dominant-baseline="central">第 620 帧标准答案</text><text id="s3ans" class="t" x="210" y="158" text-anchor="middle" dominant-baseline="central" opacity="0">= -380 / 1000 = -0.38</text><text id="s3sub" class="ts" x="210" y="182" text-anchor="middle" dominant-baseline="central" opacity="0">成功还剩 380 步 · 失败接近 -1</text>'+
'<rect class="bx" x="390" y="112" width="200" height="88" rx="12"/><text class="th" x="490" y="132" text-anchor="middle" dominant-baseline="central">裁判 V</text><text class="ts" x="490" y="154" text-anchor="middle" dominant-baseline="central">670M · 只看单帧画面</text><text class="ts" x="490" y="174" text-anchor="middle" dominant-baseline="central">（不给动作，不给未来）</text>'+
'<line class="ln" x1="490" y1="200" x2="490" y2="214" marker-end="url(#ah)"/><text class="tm" x="502" y="208">投 1 张票</text>'+
bins+
'<rect id="s3tgt" x="390" y="240" width="18" height="28" rx="3" fill="var(--bg-warning)" opacity="0"/>'+
'<circle id="s3vote" r="5" fill="var(--c-amber)" opacity="0" cx="490" cy="204"/>'+
'<text class="tm" x="73" y="280" text-anchor="middle">-1</text><text class="tm" x="336" y="280" text-anchor="middle">-0.5</text><text class="tm" x="599" y="280" text-anchor="middle">0</text>'+
'<text id="s3lb" class="ts" x="399" y="298" text-anchor="middle" fill="var(--c-amber)" opacity="0">答案 -0.38 落在这格</text><text class="tm" x="606" y="234" text-anchor="end">（示意 30 / 201 档）</text>'+
'<text class="tm" x="60" y="318">201 是档数，不是帧数：1000 帧 → 1000 个 r、1000 次打分</text><text class="tm" x="60" y="336">每帧都出一次题：V 猜中那格，才算学会打分</text></svg>';};

T[4]=()=>{let bars='';for(let i=0;i<15;i++){bars+='<rect id="s4b'+i+'" x="'+(258+i*11.2).toFixed(1)+'" y="186" width="8" height="0" rx="2" fill="var(--c-teal)" opacity="0.9"/>';}
return '<svg viewBox="0 0 680 224" role="img"><title>第4步 算优势A</title><desc>帧记r、201档投票、50个r求和加后前差算优势</desc>'+DEFS+
'<rect class="bx" x="36" y="20" width="200" height="40" rx="10"/><text class="t" x="136" y="40" text-anchor="middle" dominant-baseline="central">帧 → 1000 个 r</text>'+
'<rect class="bx" x="246" y="20" width="200" height="40" rx="10"/><text class="t" x="346" y="40" text-anchor="middle" dominant-baseline="central">201 档 → 每帧 1 张票</text>'+
'<rect class="bx" x="456" y="20" width="188" height="40" rx="10"/><text class="t" x="550" y="40" text-anchor="middle" dominant-baseline="central">A = Σ50 个 r + 后-前</text>'+
'<rect class="bx" x="36" y="78" width="200" height="128" rx="10"/><text class="ts" x="136" y="98" text-anchor="middle" dominant-baseline="central">50 帧窗口内的 r</text><line class="ln" x1="46" y1="186" x2="226" y2="186"/><polyline id="s4r" points="" fill="none" stroke="var(--c-teal)" stroke-width="2"/>'+
'<rect class="bx" x="246" y="78" width="200" height="128" rx="10"/><text class="ts" x="346" y="98" text-anchor="middle" dominant-baseline="central">裁判 V · 201 档票型</text><line class="ln" x1="258" y1="186" x2="430" y2="186"/>'+bars+'<text class="tm" x="262" y="200">-1</text><text class="tm" x="426" y="200" text-anchor="end">0</text>'+
'<rect class="bx" x="456" y="78" width="188" height="128" rx="10"/><text class="t" x="550" y="98" text-anchor="middle" dominant-baseline="central">优势 A</text><text id="s4s1" class="ts" x="550" y="120" text-anchor="middle" dominant-baseline="central"></text><text id="s4s2" class="ts" x="550" y="140" text-anchor="middle" dominant-baseline="central"></text><text id="s4A" class="th" x="550" y="164" text-anchor="middle" dominant-baseline="central"></text><rect id="s4v" x="495" y="176" width="110" height="22" rx="11" fill="var(--bg-success)"/><text id="s4vt" x="550" y="188" text-anchor="middle" dominant-baseline="central" font-size="12" fill="var(--success)"></text></svg>';};

T[5]=()=>'<svg viewBox="0 0 680 312" role="img"><title>第5步 离线重训</title><desc>好坏样本都参与重训，红叉阻断流向大脑的梯度，只更新小脑</desc>'+DEFS+
'<rect x="36" y="56" width="180" height="64" rx="10" fill="var(--bg-success)"/><text class="t" x="126" y="80" text-anchor="middle" dominant-baseline="central">好样本 I=1</text><text class="ts" x="126" y="100" text-anchor="middle" dominant-baseline="central">快稳推进 + 救场录像</text>'+
'<rect x="36" y="140" width="180" height="64" rx="10" fill="var(--bg-danger)"/><text class="t" x="126" y="164" text-anchor="middle" dominant-baseline="central">差样本 I=0</text><text class="ts" x="126" y="184" text-anchor="middle" dominant-baseline="central">磨蹭 + 失误（错题）</text>'+
'<path class="ln" d="M216 88 L232 88 L232 118 L246 118" marker-end="url(#ah)" fill="none"/><path class="ln" d="M216 172 L232 172 L232 146 L246 146" marker-end="url(#ah)" fill="none"/>'+
'<rect class="bx" x="250" y="88" width="150" height="88" rx="10"/><text class="th" x="325" y="112" text-anchor="middle" dominant-baseline="central">离线重训</text><text class="ts" x="325" y="134" text-anchor="middle" dominant-baseline="central">贴 A&gt;0 / A&lt;0 标签</text><text class="ts" x="325" y="154" text-anchor="middle" dominant-baseline="central">真机停机 · 后台跑</text>'+
'<path id="s5grad" d="M400 132 L436 132 L436 192 L462 192" stroke="var(--accent)" stroke-width="2" fill="none" stroke-dasharray="6 6" marker-end="url(#aha)"/><text class="tm" x="426" y="120" text-anchor="middle">改错梯度</text>'+
'<rect x="470" y="56" width="170" height="64" rx="10" class="bx"/><text class="th" x="555" y="80" text-anchor="middle" dominant-baseline="central">大脑 VLM · 4B</text><text class="ts" x="555" y="100" text-anchor="middle" dominant-baseline="central">冻结：理解力不动</text>'+
'<line x1="486" y1="120" x2="486" y2="156" stroke="var(--border-strong)" stroke-dasharray="3 4" marker-end="url(#ah)" opacity="0.7"/><text class="tm" x="498" y="140">前向照常</text>'+
'<rect x="470" y="160" width="170" height="64" rx="10" fill="var(--surface-2)" stroke="var(--accent)"/><text class="th" x="555" y="184" text-anchor="middle" dominant-baseline="central">小脑 860M</text><text class="ts" x="555" y="204" text-anchor="middle" dominant-baseline="central">只更新这一块</text>'+
'<line id="s5blk" x1="555" y1="160" x2="555" y2="124" stroke="var(--danger)" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#ahr)"/><g id="s5x"><line x1="548" y1="133" x2="562" y2="147" stroke="var(--danger)" stroke-width="2.5"/><line x1="562" y1="133" x2="548" y2="147" stroke="var(--danger)" stroke-width="2.5"/></g>'+
'<text class="ts" x="555" y="244" text-anchor="middle" fill="var(--danger)">红叉阻断梯度：只改小脑</text>'+
'<text class="ts" x="36" y="264">红叉挡住回传：不伤 4B 大脑的泛化理解</text><text class="ts" x="36" y="286">I=0 也在场：告诉小脑「错在哪」，差距才学得出来</text><text class="tm" x="36" y="306">好动作与错题的差距 = 小脑要记住的东西</text></svg>';

T[6]=()=>'<svg viewBox="0 0 680 324" role="img"><title>第6步 锁定I=1起飞</title><desc>拨片锁死I=1，裁判下班，小脑高速部署，成功率与吞吐提升</desc>'+DEFS+
'<rect class="bx" x="36" y="48" width="190" height="124" rx="12"/><text class="t" x="131" y="70" text-anchor="middle" dominant-baseline="central">好坏拨片 I</text>'+
'<rect x="66" y="88" width="130" height="26" rx="13" fill="var(--surface-0)" stroke="var(--border-strong)"/><circle cx="182" cy="101" r="10" fill="var(--c-green)"/><text class="tm" x="86" y="101" text-anchor="middle" dominant-baseline="central">I=0</text><text class="tm" x="150" y="101" text-anchor="middle" dominant-baseline="central">I=1</text>'+
'<text class="ts" x="131" y="138" text-anchor="middle" fill="var(--success)">锁死在 I=1</text><text class="tm" x="131" y="156" text-anchor="middle">部署时永不拨回</text>'+
'<rect class="bx" x="250" y="48" width="130" height="64" rx="10" opacity="0.6"/><text class="th" x="315" y="70" text-anchor="middle" dominant-baseline="central">裁判 V</text><text class="ts" x="315" y="90" text-anchor="middle" dominant-baseline="central">下班</text><line x1="258" y1="106" x2="372" y2="54" stroke="var(--text-muted)" stroke-width="1.5" opacity="0.7"/>'+
'<rect class="bx" x="250" y="136" width="130" height="56" rx="10"/><text class="th" x="315" y="158" text-anchor="middle" dominant-baseline="central">大脑 VLM</text><text class="ts" x="315" y="178" text-anchor="middle" dominant-baseline="central">规划照常</text>'+
'<line class="ln" x1="315" y1="192" x2="315" y2="214" marker-end="url(#ah)"/>'+
'<rect x="250" y="218" width="130" height="56" rx="10" fill="var(--surface-2)" stroke="var(--accent)"/><text class="th" x="315" y="240" text-anchor="middle" dominant-baseline="central">小脑 860M</text><text class="ts" x="315" y="260" text-anchor="middle" dominant-baseline="central">50Hz 直控</text>'+
'<path d="M380 246 L426 246" stroke="var(--accent)" stroke-width="2" fill="none" marker-end="url(#aha)"/><text class="ts" x="436" y="230" fill="var(--accent)">高分快路线</text>'+
'<line class="ln" x1="430" y1="300" x2="660" y2="300"/>'+arm(470,274)+'<g id="cupG2">'+cup(560,274,'green')+'</g>'+
'<text id="s6n" class="th" x="560" y="120" text-anchor="middle" fill="var(--success)" style="font-size:22px">0 杯</text><text class="ts" x="560" y="144" text-anchor="middle">连续产出</text>'+
'<text class="ts" x="46" y="206">任务成功率</text><rect x="46" y="214" width="160" height="12" rx="6" fill="var(--surface-2)"/><rect id="s6b1" x="46" y="214" width="0" height="12" rx="6" fill="var(--c-green)"/><text id="s6v1" class="t" x="216" y="224" opacity="0">90%+</text>'+
'<text class="ts" x="46" y="248">干活吞吐</text><rect x="46" y="256" width="160" height="12" rx="6" fill="var(--surface-2)"/><rect id="s6b2" x="46" y="256" width="0" height="12" rx="6" fill="var(--c-teal)"/><text id="s6v2" class="t" x="216" y="266" opacity="0">2.2x+</text>'+
'<text class="tm" x="36" y="300">实测：连续 13h 做咖啡 · 2h 折叠新衣物 · 失败率约减半</text></svg>';

const CAP={1:'第 1 步 · 模型与示范：大脑看懂现场并规划子任务，小脑 860M 以 50Hz 直接控臂；人类示范打底，短板是遇意外容易越错越远。',
2:'第 2 步 · 真机攒经验：按帧记 r（1000 帧 = 1000 个 r），人只做「判结局 + 偶尔救场」两件轻量的事；好/差片段都入库。',
3:'第 3 步 · 倒推教裁判：从结局倒推每帧剩余步数当标准答案，让 V 做「201 选 1」监督题——201 是档数，不是帧数。',
4:'第 4 步 · 三个数字各管一件事：帧 → r 的个数；201 档 → 每帧 1 张票；A = Σ(50 个 r) + 后 - 前。点上方场景按钮看 A 怎么变。',
5:'第 5 步 · 离线重训：好/差样本都参与，红叉阻断流向大脑的梯度，只更新 860M 小脑；真机停机，全在后台完成。',
6:'第 6 步 · 锁定 I=1 起飞：裁判 V 下班，小脑只走高分快路线——成功率 90%+、吞吐 2.2x+，实测 13h 做咖啡、2h 折叠新衣物。'};

const SCEN={fast:{s:'Σ(50 个 r) = -0.80',g:'后 - 前 = +1.60',a:'A = +0.80',good:1,cap:'【快且稳】麻利推进：这一段比预期好，A 为正 → 归入 I=1 好样本。',votes:[1,1,2,2,3,4,6,9,14,20,28,24,15,8,4]},
stall:{s:'Σ(50 个 r) = -0.80',g:'后 - 前 = +0.05',a:'A = -0.75',good:0,cap:'【原地磨蹭】没撞坏东西但进度约等于 0：白耗时被淘汰，A 为负。',votes:[6,10,16,24,30,26,18,10,6,4,3,2,2,1,1]},
bimodal:{},crash:{s:'Σ(50 个 r) = -3.78（含终点罚金 -3.00）',g:'后 - 前 = -0.90',a:'A = -4.68',good:0,cap:'【碰倒失败】终点 r 换成大罚金 -η：严重负样本，进错题本。',votes:[30,26,16,9,4,2,1,1,1,1,1,1,1,1,1]}};
const SUB={resc:{s:'Σ(50 个 r) = -0.80',g:'后 - 前 = +1.10',a:'A = +0.30',good:1,cap:'【双峰悬 · 救回】杯子有点歪，但下一秒扶正：A 仍为正。双峰票型说明局面随机。',votes:[20,13,5,2,1,2,2,4,8,16,22,15,6,2,1]},
crash2:{s:'Σ(50 个 r) = -0.80',g:'后 - 前 = -0.90',a:'A = -1.70',good:0,cap:'【双峰悬 · 翻车】下一秒严重翻车：A 明显为负，记错题本。',votes:[22,15,6,2,1,2,3,6,12,18,20,12,5,2,1]}};

function rArr(kind){const a=[];for(let i=0;i<25;i++){if(kind==='crash'&&i>=21){a.push([-0.25,-0.9,-1.9,-3.0][i-21]);}else{a.push(-0.016+0.004*Math.sin(i*0.9));}}return a;}

function applyScen(){const d=(S.scen==='bimodal')?SUB[S.sub]:SCEN[S.scen];if(!d)return;
const pl=q('s4r');if(pl){pl.setAttribute('points',rArr(S.scen==='crash'?'crash':'flat').map((r,i)=>(46+i*7.5)+','+(208+r*26.67).toFixed(1)).join(' '));}
for(let i=0;i<15;i++){const el=q('s4b'+i);if(!el)continue;const h=d.votes[i]*2.6;el.setAttribute('y',(186-h).toFixed(1));el.setAttribute('height',h.toFixed(1));}
const a=q('s4A');if(a){a.textContent=d.a;a.setAttribute('fill',d.good?'var(--success)':'var(--danger)');}
const s1=q('s4s1'),s2=q('s4s2');if(s1)s1.textContent=d.s;if(s2)s2.textContent=d.g;
const v=q('s4v'),vt=q('s4vt');if(v)v.setAttribute('fill',d.good?'var(--bg-success)':'var(--bg-danger)');if(vt){vt.textContent=d.good?'好样本 I=1':'差样本 I=0';vt.setAttribute('fill',d.good?'var(--success)':'var(--danger)');}
const c=q('s4cap');if(c)c.textContent=d.cap;}

const stage=q('stage'),cap=q('cap'),rw=q('rw1'),bPlay=q('bPlay');
const dotsBox=q('dots');for(let i=1;i<=6;i++){const b=document.createElement('button');b.className='dot';b.dataset.step=i;b.textContent=i;dotsBox.appendChild(b);}
const scenBtns='<button data-scen="fast" class="on">快且稳</button><button data-scen="stall">原地磨蹭</button><button data-scen="bimodal">双峰悬</button><button data-scen="crash">碰倒败</button>';
const subBtns='<span class="ts">下一秒：</span><button data-sub="resc" class="on">救回</button><button data-sub="crash2">翻车</button>';

function render(){let html='';if(S.step===4){html+='<div class="row">'+scenBtns+'<span id="subWrap" class="row" style="display:none;margin:0">'+subBtns+'</span></div>';}
html+=T[S.step]();if(S.step===4)html+='<div class="cap" id="s4cap"></div>';
stage.innerHTML=html;if(S.step===4)applyScen();cap.textContent=CAP[S.step];}

function chrome(){q('stepLabel').textContent='第 '+S.step+' / 6 步';bPlay.textContent=S.playing?'暂停':'播放';bPlay.disabled=(S.step===4);
[...dotsBox.children].forEach((d,i)=>{d.classList.toggle('on',i+1===S.step);d.classList.toggle('done',i+1<S.step);});}

function setStep(n){S.step=clamp(n,1,6);S.acc=0;S.playing=(S.step!==4);render();chrome();}

function pulse(id,pts,ph){const el=q(id);if(!el)return;const u=((S.acc*0.7+ph)%1);const p=pp(pts,u);el.setAttribute('cx',p[0].toFixed(1));el.setAttribute('cy',p[1].toFixed(1));el.setAttribute('opacity',(u<0.04||u>0.96)?0:1);}

const DRAW={1:()=>{pulse('d1',[[188,102],[220,102]],0);pulse('d2',[[398,102],[430,102]],0.33);pulse('d3',[[521,150],[521,190]],0.66);
const cg=q('cupG');if(cg){const p=clamp(S.acc/5,0,1);const e=ease(p);const bob=p<1?Math.sin(S.acc*30)*1.5:0;cg.setAttribute('transform','translate('+(432+172*e).toFixed(1)+','+(274+bob).toFixed(1)+')');}
const dl=q('s1done');if(dl)dl.setAttribute('opacity',S.acc>=5?1:0);
const dg=q('demoG');if(dg)dg.setAttribute('opacity',(0.5+0.35*Math.abs(Math.sin(S.acc*1.5))).toFixed(2));},
2:()=>{const p=clamp(S.acc/6,0,1);const fr=Math.floor(p*1000);const filled=Math.floor(p*36);
for(let i=0;i<36;i++){const el=q('c2'+i);if(!el)continue;const fri=Math.round((i+0.5)*(1000/36));let f='var(--surface-2)';if(i<filled){f=(fri>=600&&fri<=640)?'var(--c-amber)':'var(--c-teal)';}el.setAttribute('fill',f);}
const c=q('s2cnt');if(c)c.textContent='第 '+fr+' / 1000 帧';const st=q('s2st');if(st)st.textContent=p<1?'录制中…':'本条轨迹录制完成 → 入库';},
3:()=>{const p1=clamp(S.acc/2.8,0,1);const px=618-(618-408)*ease(p1);
const ph=q('ph');if(ph){ph.setAttribute('x1',px.toFixed(1));ph.setAttribute('x2',px.toFixed(1));}
const pt=q('pht');if(pt)pt.setAttribute('points',(px-5).toFixed(1)+',38 '+(px+5).toFixed(1)+',38 '+px.toFixed(1)+',46');
const p2=clamp((S.acc-2.8)/0.8,0,1);['s3ans','s3sub','s3tgt','s3lb'].forEach(id=>{const el=q(id);if(el)el.setAttribute('opacity',p2.toFixed(2));});
const p3=clamp((S.acc-4.2)/1.6,0,1);const vo=q('s3vote');if(vo){vo.setAttribute('cx',(490-91*ease(p3)).toFixed(1));vo.setAttribute('cy',(204+32*ease(p3)).toFixed(1));vo.setAttribute('opacity',Math.min(1,p3*3).toFixed(2));}},
4:()=>{},
5:()=>{const g=q('s5grad');if(g)g.setAttribute('stroke-dashoffset',(-((S.acc*40)%12)).toFixed(1));
const x=q('s5x');if(x)x.setAttribute('opacity',(0.55+0.45*Math.abs(Math.sin(S.acc*2.5))).toFixed(2));},
6:()=>{const k=clamp(S.acc/2.5,0,1);const b1=q('s6b1'),b2=q('s6b2');
if(b1)b1.setAttribute('width',(160*0.92*k).toFixed(1));if(b2)b2.setAttribute('width',(160*k).toFixed(1));
const v1=q('s6v1'),v2=q('s6v2');if(v1)v1.setAttribute('opacity',k.toFixed(2));if(v2)v2.setAttribute('opacity',k.toFixed(2));
const n=q('s6n');if(n)n.textContent=Math.floor(Math.max(0,S.acc-0.4)*2.2)+' 杯';
const cg=q('cupG2');if(cg)cg.setAttribute('transform','translate(560,'+(274+Math.sin(S.acc*30)*1.5).toFixed(1)+')');}};

let last=performance.now();
function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;
if(S.playing)S.acc+=dt;
if(S.playing&&D[S.step]>0&&S.acc>=D[S.step]){S.acc=D[S.step];S.playing=false;chrome();}
DRAW[S.step]();requestAnimationFrame(loop);}

rw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.id==='bPrev')setStep(S.step-1);
else if(b.id==='bNext')setStep(S.step+1);
else if(b.id==='bReplay'){S.acc=0;if(S.step!==4){S.playing=true;}chrome();}
else if(b.id==='bPlay'){if(S.step===4)return;if(S.playing){S.playing=false;}else{if(S.acc>=D[S.step])S.acc=0;S.playing=true;}chrome();}
else if(b.dataset.scen){S.scen=b.dataset.scen;rw.querySelectorAll('[data-scen]').forEach(x=>x.classList.toggle('on',x===b));const sw=q('subWrap');if(sw)sw.style.display=S.scen==='bimodal'?'inline-flex':'none';applyScen();}
else if(b.dataset.sub){S.sub=b.dataset.sub;rw.querySelectorAll('[data-sub]').forEach(x=>x.classList.toggle('on',x===b));applyScen();}
else if(b.dataset.step){setStep(+b.dataset.step);}});

setStep(1);requestAnimationFrame(loop);})();
</script>
</div>
</show_widget>

操作提示：用底部圆点或「上一步/下一步」切步，「重播本步」重看动画；**第 4 步记得点「快且稳 / 原地磨蹭 / 双峰悬 / 碰倒败」四个按钮**，A 的正负会跟着变（双峰悬还能切换“下一秒救回 / 翻车”）。

接着是原图下半部分的补充说明——同一个模型、同一帧画面，I 拨片决定走哪套套路：

<show_widget>
<title>pi06_i1_vs_i0_compare</title>
<loading_messages>["正在画 I=1 / I=0 对比"]</loading_messages>
<widget_code>
<h2 class="sr-only">I=1 与 I=0 推理与训练对比</h2>
<style>
.rw{font-family:var(--font-sans);color:var(--text-primary);}
.rw .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:2px 0 8px;}
.rw button{font-family:var(--font-sans);font-size:12px;padding:5px 10px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface-2);color:var(--text-primary);cursor:pointer;}
.rw button.on{background:var(--bg-accent);border-color:var(--accent);color:var(--accent);}
.rw svg{display:block;width:100%;height:auto;}
.rw svg text{font-family:var(--font-sans);}
.rw .t{font-size:13px;fill:var(--text-primary);}
.rw .ts{font-size:12px;fill:var(--text-secondary);}
.rw .tm{font-size:11px;fill:var(--text-muted);}
.rw .bx{fill:var(--surface-2);stroke:var(--border-strong);}
.rw .ln{stroke:var(--border);}
.rw .cap{font-size:12px;color:var(--text-secondary);margin-top:6px;}
</style>
<div class="rw" id="rw2">
 <div class="bar">
  <button data-view="dep" class="on">部署视角</button><button data-view="tr">训练视角</button>
  <span class="ts" id="v2cap">同一画面，开关决定走哪套套路——上机只开 I=1</span>
 </div>
 <div id="st2"></div>
 <div class="cap" id="v2sub">部署时：I=1 果断扶正避坑，连贯完成；I=0 原地磨蹭、容易碰歪。CFG 引导输出远离 I=0 的套路。</div>
</div>
<script>
(function(){
const q=id=>document.getElementById(id);
const DEFS='<defs><marker id="bah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--text-muted)"/></marker><marker id="bahg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--success)"/></marker></defs>';
function cup(x,y,c,rot){return '<g transform="translate('+x+','+y+')'+(rot?' rotate('+rot+')':'')+'"><rect x="0" y="0" width="22" height="26" rx="3" fill="var(--surface-0)" stroke="var(--c-'+c+')" stroke-width="2"/><path d="M22 7 q9 3 0 12" fill="none" stroke="var(--c-'+c+')" stroke-width="2"/></g>';}
const gDep='<g id="gDep">'+
'<rect x="36" y="44" width="110" height="22" rx="11" fill="var(--bg-success)"/><text x="91" y="55" text-anchor="middle" dominant-baseline="central" font-size="12" fill="var(--success)">I=1 部署</text>'+
'<path d="M46 120 C120 120 150 104 210 104 C260 104 280 96 320 96 C380 96 420 90 470 90" fill="none" stroke="var(--c-green)" stroke-width="2" marker-end="url(#bahg)"/>'+cup(478,64,'green')+
'<text class="ts" x="514" y="84" fill="var(--success)">果断扶正，连贯完成</text>'+
'<rect x="36" y="168" width="128" height="22" rx="11" fill="var(--bg-danger)"/><text x="100" y="179" text-anchor="middle" dominant-baseline="central" font-size="12" fill="var(--danger)">I=0 对照</text>'+
'<path d="M46 236 C90 226 110 248 150 242 C190 236 200 254 240 250 C270 247 280 262 300 262 C320 262 330 252 350 252" fill="none" stroke="var(--c-red)" stroke-width="2"/><circle cx="262" cy="258" r="9" fill="none" stroke="var(--c-red)" stroke-width="1.5"/>'+cup(356,238,'red',75)+
'<text class="ts" x="430" y="246" fill="var(--danger)">原地磨蹭 → 碰歪失败</text>'+
'<text class="tm" x="46" y="286">部署永远只开 I=1；CFG 引导输出远离 I=0 的套路</text></g>';
const gTr='<g id="gTr" style="display:none">'+
'<rect class="bx" x="46" y="52" width="270" height="120" rx="12" stroke="var(--success)"/><text class="t" x="181" y="80" text-anchor="middle" dominant-baseline="central">I=1 纯净栏</text><text class="ts" x="181" y="104" text-anchor="middle" dominant-baseline="central">只收快稳推进 + 救场</text><text class="ts" x="181" y="126" text-anchor="middle" dominant-baseline="central">贴 A&gt;0 标签</text><text class="tm" x="181" y="152" text-anchor="middle">上机只开它</text>'+
'<rect class="bx" x="364" y="52" width="270" height="120" rx="12" stroke="var(--danger)"/><text class="t" x="499" y="80" text-anchor="middle" dominant-baseline="central">I=0 回收桶</text><text class="ts" x="499" y="104" text-anchor="middle" dominant-baseline="central">收容磨蹭与翻车片段</text><text class="ts" x="499" y="126" text-anchor="middle" dominant-baseline="central">贴 A&lt;0 标签</text><text class="tm" x="499" y="152" text-anchor="middle">对照实验才切过去</text>'+
'<line class="ln" x1="181" y1="172" x2="181" y2="194" marker-end="url(#bah)"/><line class="ln" x1="499" y1="172" x2="499" y2="194" marker-end="url(#bah)"/>'+
'<rect class="bx" x="180" y="200" width="320" height="56" rx="10"/><text class="t" x="340" y="222" text-anchor="middle" dominant-baseline="central">两栏都进训练 · 拉开好坏差距</text><text class="ts" x="340" y="244" text-anchor="middle" dominant-baseline="central">长记性，又不污染高分输出</text>'+
'<text class="tm" x="60" y="284">普通模仿：好坏混一桶拉平均 · 直接删坏数据：没见过「错在哪」</text></g>';
q('st2').innerHTML='<svg viewBox="0 0 680 300" role="img"><title>I=1 与 I=0 对比</title><desc>同一模型同一现场，部署只开I=1，训练时I=0当回收桶</desc>'+DEFS+
'<text class="t" x="340" y="22" text-anchor="middle" dominant-baseline="central">同一个 π*0.6 · 同一现场：杯子略歪 · 指令：送杯</text>'+gDep+gTr+'</svg>';
const rw=q('rw2');
rw.addEventListener('click',e=>{const b=e.target.closest('button[data-view]');if(!b)return;
rw.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('on',x===b));
const dep=b.dataset.view==='dep';
q('gDep').style.display=dep?'':'none';q('gTr').style.display=dep?'none':'';
q('v2cap').textContent=dep?'同一画面，开关决定走哪套套路——上机只开 I=1':'训练时好坏都收：I=0 是回收桶，不是垃圾';
q('v2sub').textContent=dep?'部署时：I=1 果断扶正避坑，连贯完成；I=0 原地磨蹭、容易碰歪。CFG 引导输出远离 I=0 的套路。':'训练时：I=0 专门收容磨蹭与翻车，告诉小脑「错在哪」；好坏都参与训练，部署再锁死 I=1。';});
})();
</script>
</div>
</show_widget>

两个图合起来，就是原 HTML 那份演示稿的完整逻辑：

- **六步闭环**（第一个图）：示范打底 → 真机存录像（1000 帧 = 1000 个 r）→ 上帝视角倒推教裁判 V（201 选 1，201 是档数不是帧数）→ Σ(50 个 r) + 后 − 前算优势 A → 红叉挡梯度、只重训 860M 小脑 → 锁死 I=1 高速部署（成功率 90%+、吞吐 2.2x+）。
- **I=1 / I=0 机制**（第二个图）：部署视角看“同一画面、两套套路”；训练视角看 RECAP 的关键取舍——不混桶、不删数据，而是把坏轨迹收进 I=0 回收桶贴上 A<0 标签，让小脑既长记性又不污染高分输出。这与论文口径一致：好坏数据全用，只告诉模型哪些是好哪些是坏（[PI 官方博客](https://www.pi.website/blog/pistar06)、论文 arXiv:2511.14759）。

原图里具体数字（45%、2.2x、90%+）沿用了演示稿的呈现，方向与论文一致，精确值以官方博客为准。

## 第 3 轮 · 提问 · 2026-12-25 10:50:29

![msg04_1_e9ec3390.png](attachments/msg04_1_e9ec3390.png)

### 回答 · kimi-k3.1-pro · 2026-12-25 10:50:29 → 2026-12-25 10:55:09

截图里确实是把组件源码当成普通文本显示了，不是你操作的问题。我重新用可交互方式渲染，并保留六步切换和四种优势场景。

下面是修正后的六步交互版，可以直接点步骤或自动播放；第 4 步可切换场景。

下面把原稿的 **I=1 / I=0 对比**也补上，可切换“部署视角”和“训练视角”。

现在两个图都已正常渲染在上方：

- **六步闭环版**：可逐步切换、自动播放；第 **4 步**能切换「快且稳 / 原地磨蹭 / 双峰悬 / 碰倒失败」，观察优势 \(A\) 和 I 标签的变化。
- **I=1 / I=0 对比版**：可切换「部署视角」与「训练视角」。

截图里上一条消息的源码可忽略，以这次新渲染的交互卡片为准。

本轮生成的交互图：

- [pi06_recap_interactive_steps](widgets/01_pi06_recap_interactive_steps.html)
- [pi06_advantage_conditioning_compare](widgets/02_pi06_advantage_conditioning_compare.html)

## 第 4 轮 · 提问 · 2026-12-26 13:55:54

重构一下这个画动图   这里把 **第 4 步（算优势 $A_t$ 并打好坏标签 $I_t$）** 彻底展开成**零跳步、全 $\LaTeX$ 符号、配合上面两张详细交互图**的完整版本。建议从头到尾按数字例子顺一遍，保证每个符号都能对上号。

---

### 先搞清楚：所有符号各自是谁？（一个不漏）

假设机器人正在做任务（比如做双份浓缩咖啡），这个任务最多允许做 $T_{\max} = 1000$ 帧（按 $50\,\text{Hz}$ 控制，即 $1$ 秒 $= 50$ 帧，最多 $20$ 秒）。第 2 步真机跑完录下来了一整段视频，我们现在抽查第 $t = 500$ 帧，想问：**“机械臂从第 $500$ 帧到第 $550$ 帧这 $1$ 秒钟，干得好不好？”**

在动手算之前，先认全这 $8$ 个符号：

| 符号 | 英文/论文原意 | 大白话翻译 |
| :--- | :--- | :--- |
| $\mathbf{X}_t^1, \mathbf{X}_t^2, \mathbf{X}_t^3$ | 3路相机图像 | 第 $t$ 帧拍到的 $3$ 张照片（机身主视角 + 左右手腕视角） |
| $\mathbf{q}_t$ | 关节与夹爪状态 | 第 $t$ 帧机械臂的**身体读数**（各关节弯到几度、夹爪捏没捏紧） |
| $\mathbf{o}_t$ | 观测快照 $\big[\mathbf{X}_t^1, \mathbf{X}_t^2, \mathbf{X}_t^3, \mathbf{q}_t\big]$ | 把上面 $3$ 张照片和身体读数 $\mathbf{q}_t$ 打包，代表“第 $t$ 帧的现场” |
| $\ell$ | 语言指令 | 任务的文字命令（比如 `"make me an espresso"`） |
| $b$ | 格子编号（$b \in \{0, 1, \dots, 200\}$） | 把进度条 $[-1, 0]$ 切成 $201$ 份后的**第几格的序号**（不是分数！） |
| $v(b)$ | 第 $b$ 格的刻度分值 | 写在格子上的**真实进度分**：$v(b) = \dfrac{b}{200} - 1 \in [-1, 0]$。<br>当 $T_{\max}=1000$ 时，刻度 $-0.50$ 的物理含义就是**“按正常速度大约还差 $500$ 步做完”** |
| $p_\varphi(V = b \mid \mathbf{o}_t, \ell)$ | 裁判给第 $b$ 格投的概率票 | $670\text{M}$ 裁判模型（参数为 $\varphi$）看完 $\mathbf{o}_t$ 后，认为“当前进度落在第 $b$ 格”的概率 |
| $r_k$ | 第 $k$ 帧的即时奖励（记账） | 跑真机时每走 $1$ 帧按死规则记的一笔账（未完每帧扣时间，砸杯当场重罚） |

---

### 第 4.1 步：把裁判输出的 201 根柱子，算成一个连续进度分 $V$

（对应上面**第一张图**）

#### 1. 为什么一定要做 4.1 这一步？
第 3 步训练好的裁判模型 $V$，看完第 $t$ 帧画面 $\mathbf{o}_t$ 后，不会直接吐出一个数字，而是吐出 **$201$ 个格子的概率分布**（总和为 $1$）。  
可是下面算优势 $A_t$ 时要做减法和加法，两堆柱状图没法直接相减，必须先浓缩成一个代表“整体进度”的实数 $V^{\pi_{\text{ref}}}(\mathbf{o}_t, \ell)$。

#### 2. 怎么算？（加权平均 / 找重心）
把每一格的刻度分值 $v(b)$ 乘以裁判投给那一格的概率 $p_\varphi(V = b \mid \mathbf{o}_t, \ell)$，全部加起来：

$$V^{\pi_{\text{ref}}}(\mathbf{o}_t, \ell) = \sum_{b=0}^{200} p_\varphi(V = b \mid \mathbf{o}_t, \ell) \cdot v(b), \qquad v(b) = \frac{b}{200} - 1$$

举个具体数字例子（上面第一张图「情景 2：杯子略歪」）：
- 裁判看画面觉得杯子有点歪：有 $30\%$ 的可能要砸杯（集中在 $b=20$ 格，分值 $v(20) = -0.90$），有 $70\%$ 的可能能救回来顺利完成（集中在 $b=140$ 格，分值 $v(140) = -0.30$）。
- **如果偷懒只挑最高那根柱子（$\arg\max$）**：眼里只有最高峰 $-0.30$，彻底无视了 $30\%$ 砸杯风险；而且万一砸杯风险从 $49\%$ 涨到 $51\%$，估值会瞬间从 $-0.30$ 断崖掉到 $-0.90$。
- **论文做法（加权平均）**：
  $$V(\mathbf{o}_t, \ell) \approx 0.30 \times (-0.90) + 0.70 \times (-0.30) = -0.480$$
  物理意义非常清晰：**把翻车风险折算进去之后，当前局面的综合进度分大约相当于“还差 $480$ 步”**。

用这套算法，分别给**起点第 $500$ 帧**和**$1$ 秒后的第 $550$ 帧**各算一个进度分：
- 起点：$V^{\pi_{\text{ref}}}(\mathbf{o}_{500}, \ell) = -0.500$（还差 $500$ 步）
- $1$ 秒后：$V^{\pi_{\text{ref}}}(\mathbf{o}_{550}, \ell) = -0.320$（只差 $320$ 步）
- 两数相减，得到这 $1$ 秒里**离成功往前推进的净进展**：
  $$\Delta V = V^{\pi_{\text{ref}}}(\mathbf{o}_{550}, \ell) - V^{\pi_{\text{ref}}}(\mathbf{o}_{500}, \ell) = (-0.320) - (-0.500) = +0.180\quad(\text{相当于赚了 } 180 \text{ 步})$$

---

### 第 4.2 步：把中间 $50$ 帧花掉的成本 $r_k$ 直接求和

（对应上面**第二张图上半部分**）

在真机跑第 $500$ 帧到第 $549$ 帧这 $50$ 帧（$1$ 秒钟）时，程序用一套死规则逐帧记账（除以最大步长 $T_{\max}=1000$ 归一化到同一把尺子上）：

$$r_k = \begin{cases} 0, & k = T \text{ 且任务成功（停表，后面不扣了）} \\ -C_{\text{fail}}, & k = T \text{ 且任务失败（比如重罚 } -0.950\text{）} \\ -\dfrac{1}{T_{\max}} = -0.001, & \text{任务还没结束的普通帧（时间成本）} \end{cases}$$

然后把这 $50$ 个 $r_k$ **直接加起来**（注意：千万不能求平均！）：

$$\sum_{k=500}^{549} r_k$$

- **为什么不能求平均？** 如果求平均，不管你磨蹭了 $50$ 帧还是只花了 $5$ 帧，平均值都是 $-0.001$，根本体现不出“花了整整 $1$ 秒钟”。直接相加才是实打实花掉的总成本：
  - **正常跑满 $50$ 帧**：$50 \times (-0.001) = -0.050$（花掉了 $50$ 步的时间成本）。
  - **如果在第 $535$ 帧把杯子碰倒砸了**：前 $35$ 帧耗时 $-0.035$，第 $535$ 帧记入大罚金 $-0.950$，总成本暴跌至 $-0.985$。

---

### 第 4.3 步：收支对账算优势 $A_t$，并打好坏开关标签 $I_t$

（对应上面**第二张图下半部分**）

把 **4.1 算出的“赚了多少进度”** 加上 **4.2 算出的“花了多少成本”**，就是论文第 III 节的 $N$-step 优势公式（在后训练微调阶段 $N = 50$）：

$$A^{\pi_{\text{ref}}}(\mathbf{o}_t, \mathbf{a}_t, \ell) = \underbrace{\sum_{k=t}^{t+49} r_k}_{\text{花掉的时间/失败成本}} + \underbrace{V^{\pi_{\text{ref}}}(\mathbf{o}_{t+50}, \ell) - V^{\pi_{\text{ref}}}(\mathbf{o}_t, \ell)}_{\text{1秒后离成功近了多少}}$$

你可以点上面第二张图里的 4 个按钮，看它怎么像会计对账一样精准区分好动作与坏动作：

1. **快稳推进（$A_{500} = +0.130 > 0$）**：
   - 赚了 $+0.180$（推进 $180$ 步），花掉 $-0.050$（耗了 $50$ 步时间），**净赚 $+0.130$**。
2. **慢慢磨蹭（$A_{500} = -0.030 \le 0$）——最体现 RECAP 威力的情况**：
   - 没砸东西，甚至还往前挪了 $20$ 步（$\Delta V = +0.020$）；但花了整整 $50$ 步时间（$-0.050$）！**入不敷出，净亏 $-0.030$**！
   - 普通的模仿学习分不清“慢但做成了”和“又快又稳”，而优势公式能把磨蹭的片段精准挑出来判负，这就是 $\pi^*_{0.6}$ 吞吐量翻倍的核心原因。
3. **原地卡壳（$A_{500} = -0.050 \le 0$）**：
   - 进度 $\Delta V = 0$，白白耗掉 $50$ 步时间，净亏 $-0.050$。
4. **碰倒失败（$A_{500} = -1.435 \ll 0$）**：
   - 进度倒退到 $-0.950$（$\Delta V = -0.450$），再加上重罚成本 $-0.985$，优势是一个极大的负数。

#### 最后一步：对比任务门槛 $\epsilon_\ell$，贴上二值开关标签 $I_t$
算出整条录像每一帧的 $A_t$ 后，和该任务的门槛阈值 $\epsilon_\ell$（论文第 V-D 节取该任务数据集里所有样本的前 $30\%$ 分位边界；人工遥操作救场纠正的片段则强制标为好）比较，贴上开关标签 $I_t \in \{0, 1\}$：

$$I_t = \mathbb{1}\!\left(A^{\pi_{\text{ref}}}(\mathbf{o}_t, \mathbf{a}_t, \ell) > \epsilon_\ell\right) = \begin{cases} 1 & (\text{文本提示 } \texttt{"Advantage: positive"}),\quad \text{👍 好动作（快稳推进 / 人工救场）} \\ 0 & (\text{文本提示 } \texttt{"Advantage: negative"}),\quad \text{👎 坏动作（磨蹭 / 卡壳 / 翻车）} \end{cases}$$

贴完这批 $I_t \in \{0, 1\}$ 标签后，就正式进入 **第 5 步**：把带好标签和坏标签的数据一起喂给策略模型做离线重训，让它学会“拨到 $I=1$ 就只做快稳动作，拨到 $I=0$ 记住哪些动作会磨蹭或砸杯”。

![msg06_1_5b4a1da2.png](attachments/msg06_1_5b4a1da2.png)

### 回答 · kimi-k3.1-pro · 2026-12-26 13:55:54 → 2026-12-26 14:04:54

我按你给的统一数值口径重构：**固定 \(t=500,\ N=50,\ T_{\max}=1000\)**，第一张图专门讲清“201 档概率怎样加权成 \(V\)”，并联动翻车风险、加权均值和 \(\arg\max\)。

第二张图把 **50 笔 \(r_k\) 的逐帧累加**做成可暂停、可拖动的动画，再把累计成本与 \(\Delta V\) 放进同一条“收支对账尺”。另外把 \(\epsilon_\ell\) 做成可调阈值，避免把“\(A_t>0\)”与“\(I_t=1\)”永远画等号。

已按你给的完整推导重构成两张交互动图，数值口径全部统一：

- **第一张：201 档 → 连续进度分 \(V\)**
  - 可切换三种情景，也能连续拖动翻车概率。
  - 实时更新 201 档分布、双峰概率质量、乘积贡献和加权期望。
  - 把风险拖过 **50%**，能直接看到 \(\arg\max\) 从 \(v(140)=-0.300\) 跳到 \(v(20)=-0.900\)，而加权期望始终连续变化。

- **第二张：50 帧记账 → \(A_{500}\) → \(I_{500}\)**
  - 可播放、暂停、重播和拖动记账进度。
  - 普通帧严格使用 \(r_k=-1/T_{\max}=-0.001\)，而非此前示意图里的其他数值。
  - 失败情景在**第 535 帧**记入 \(-0.950\) 罚金，后续帧显示为终止后的无效帧。
  - 四个最终结果分别为：
    \[
    +0.130,\qquad -0.030,\qquad -0.050,\qquad -1.435
    \]
  - 收支尺会同步展示“累计成本 \(\sum r_k\)”与“净进展 \(\Delta V\)”如何合成当前优势。
  - \(\epsilon_\ell\) 可以调节，明确区分 **\(A_t\) 的正负**与 **是否超过任务门槛而成为 \(I_t=1\)**；救场强制标好的规则也保留在说明中。

本轮生成的交互图：

- [pi06_step_4_1_value_expectation](widgets/03_pi06_step_4_1_value_expectation.html)
- [pi06_step_4_2_4_3_advantage_ledger](widgets/04_pi06_step_4_2_4_3_advantage_ledger.html)

## 第 5 轮 · 提问 · 2026-12-26 14:09:15

我求你了参考P3风格好好画 详细点 再详细

![msg08_1_4e33e3d7.png](attachments/msg08_1_4e33e3d7.png)

![msg08_2_959322ac.png](attachments/msg08_2_959322ac.png)

![msg08_3_24a68857.png](attachments/msg08_3_24a68857.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 14:09:15 → 2026-12-26 14:10:55

已完全按截图 P3 的结构与视觉密度重构完毕，同时修掉了上一版里最刺眼的“原样显示 `\(...\)` 代码”的问题（改用正常 HTML 上下标和斜体变量，不再出现生硬的 LaTeX 源码字符串）：

### 上方第一张图：4.1 步数据流 + 201 档分布 + 合并明细表
1. **三段式数据流卡**：① 输入快照 $\mathbf{o}_t = [\mathbf{X}_t^1, \mathbf{X}_t^2, \mathbf{X}_t^3, \mathbf{q}_t]$ 与指令 $\ell$ → ② 裁判 $V(670\text{M})$ 投 201 票 $p_\varphi(V=b\mid\mathbf{o}_t,\ell)$ → ③ 加权平均算出连续进度分 $V^{\pi_{\text{ref}}}(\mathbf{o}_t,\ell)$。
2. **三情景 + 手动滑杆**：在「0% 稳妥推进」「30% 杯子略歪」「80% 快砸了」之间切换，或拖动滑杆看**论文做法（绿线重心）**与**错误做法（橙虚线 $\arg\max$ 最高柱）**的对比——拖动跨过 $50\%$ 就能直观看到 $\arg\max$ 瞬间跳变的断崖问题。
3. **201 档合并计算明细表**：把 $b=20$（$-0.900$）与 $b=140$（$-0.300$）两峰的投票占比 $p_b$、乘积贡献 $p_b\cdot v(b)$ 与最终加权合计逐行对齐。

### 下方第二张图：4.2 步逐帧记账 + 4.3 步收支对账
1. **4 个对比情景**：快稳推进（$+0.130$）、慢慢磨蹭（$-0.030$）、原地卡壳（$-0.050$）、碰倒砸杯（$-1.435$），支持播放/暂停/重播与进度条手动拖查。
2. **50 帧逐帧记账条（第 $500$～$549$ 帧）**：直观显示每帧 $-0.001$ 直接累加求和；第 4 个场景在第 $535$ 帧触发 $-0.950$ 重罚并停表。
3. **三张收支对账卡 + 虚线公式代入框 + 对账尺**：把起点进度 $V(\mathbf{o}_{500})$、$1$ 秒后进度 $V(\mathbf{o}_{550})$、$50$ 帧真实成本 $\sum r_k$ 摆平对齐，并在下方对账尺上与任务门槛 $\epsilon_\ell$ 实时比较，直接得出 $I_{500}\in\{0,1\}$。

本轮生成的交互图：

- [pi06_step4_1_p3_value_flow](widgets/05_pi06_step4_1_p3_value_flow.html)
- [pi06_step4_2_4_3_p3_ledger](widgets/06_pi06_step4_2_4_3_p3_ledger.html)

## 第 6 轮 · 提问 · 2026-12-26 14:11:15

注意一下公式Latex和排版啊

### 回答 · gemini-4-hydrogen · 2026-12-26 14:11:15 → 2026-12-26 14:27:57 · error

### 回答 · gemini-4-hydrogen · 2026-12-26 14:28:00 → 2026-12-26 14:28:36 · aborted

### 回答 · kimi-k3.1-pro · 2026-12-26 14:28:38 → 2026-12-26 14:34:54

你说得对，上一版有两个明显问题：把 `\(...\)` 当成普通文字显示了，且长公式、卡片和表格的层级不够统一。这次我改成**真正排版的数学公式（分式、上下标、求和上下限直接渲染）**，并按 P3 重新整理为「编号标题 → 三栏数据流 → 控制区 → 对比卡 → 分布图 → 明细表」。

下面这张也同步重排：长公式拆成有层级的主公式、代入式和判标签式；三卡、规则条、动画区、对账尺分别对齐，避免公式把卡片撑得忽高忽低。

已修正并重新渲染。这次重点处理了：

1. **公式不再显示 `\(...\)`、`\mathbf`、`\sum` 等源码**，分式、上下标、求和上下限均使用真正的数学排版。
2. **长公式主动分层换行**：  
   - 一般优势公式  
   - 本场景数值代入  
   - 与 \(\epsilon_\ell\) 比较并生成 \(I_{500}\)  
   三者不再挤在一行。
3. **统一符号写法**：如 \(V^{\pi_{\mathrm{ref}}}\)、\(p_\varphi\)、\(T_{\max}\)、\(C_{\mathrm{fail}}\)、\(\mathbf{o}_{550}\)，避免同一变量出现多种风格。
4. **重新对齐 P3 版式**：三栏数据流、三张数值卡、规则区、公式框、图表明细分别对齐；窄屏下自动改为单栏。
5. **动画公式与图形同步**：逐帧累计 \(\sum r_k\)、下方收支对账尺、最终 \(A_{500}\) 和 \(I_{500}\) 使用同一组数值，不再互相打架。

本轮生成的交互图：

- [pi06_step4_1_p3_math_layout](widgets/07_pi06_step4_1_p3_math_layout.html)
- [pi06_step4_2_4_3_p3_math_layout](widgets/08_pi06_step4_2_4_3_p3_math_layout.html)

## 第 7 轮 · 提问 · 2026-12-26 14:34:55

它的含义是什么 为啥要算这个

![msg14_1_9bf01772.png](attachments/msg14_1_9bf01772.png)

### 回答 · kimi-k3.1-pro · 2026-12-26 14:34:55 → 2026-12-26 14:36:19

这条公式的核心作用一句话说清：

> **把裁判模型输出的 201 档概率分布，压缩成一个连续的“当前局面进度分”，后面才能比较这一秒到底有没有推进、推进得值不值。**

它不是再训练一次模型，而是在做**概率加权平均，也就是数学期望**。

## 1. 公式里的每个符号是什么？

完整写法是：

\[
V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\ell)
=
\sum_{b=0}^{200}
p_\varphi(V=b\mid \mathbf{o}_t,\ell)\,v(b)
\]

图里把 \(p_\varphi(V=b\mid\mathbf{o}_t,\ell)\) 简写成了 \(p_b\)，所以变成：

\[
V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\ell)
=\sum_{b=0}^{200}p_bv(b)
\]

其中：

| 符号 | 含义 |
|---|---|
| \(\mathbf{o}_t\) | 第 \(t\) 帧的现场观测：相机画面和关节状态 |
| \(\ell\) | 任务指令，例如“做咖啡” |
| \(b\) | 格子编号，\(b=0,\ldots,200\)，共 201 格 |
| \(v(b)=\dfrac{b}{200}-1\) | 第 \(b\) 格对应的进度刻度，范围是 \([-1,0]\) |
| \(p_b\) | 裁判认为当前局面对应第 \(b\) 格的概率 |
| \(V^{\pi_{\mathrm{ref}}}\) | 加权后的连续局面价值；上标 \(\pi_{\mathrm{ref}}\) 表示以参考策略作为估值尺度 |

并且所有概率满足：

\[
p_b\geq 0,\qquad \sum_{b=0}^{200}p_b=1
\]

所以，这个公式就是：

\[
\boxed{\text{局面价值}=\sum(\text{每种结果的可能性}\times\text{该结果的进度分})}
\]

可以把它理解成：**裁判不只给一个答案，而是给 201 种可能答案分别投票；最后求这些投票的重心。**

---

## 2. 用图里的双峰例子算一遍

假设裁判看完杯子略歪的画面后认为：

- 有 \(30\%\) 可能走向砸杯，集中在 \(b=20\)：
  \[
  v(20)=\frac{20}{200}-1=-0.900
  \]
- 有 \(70\%\) 可能顺利救回，集中在 \(b=140\)：
  \[
  v(140)=\frac{140}{200}-1=-0.300
  \]

代入公式：

\[
\begin{aligned}
V(\mathbf{o}_t,\ell)
&=0.30\times(-0.900)+0.70\times(-0.300)\\
&=-0.270-0.210\\
&=\boxed{-0.480}
\end{aligned}
\]

在图里 \(T_{\max}=1000\) 的简化换算下：

\[
-0.480\times1000=-480
\]

所以可以说它**等效于还差约 480 步**。注意这是风险折算后的估值，不是保证真的还需要 480 帧。

数值一般可以这样读：

- 越接近 \(0\)：越接近成功；
- 越接近 \(-1\)：离成功越远，或者失败风险越高。

它**不是成功概率**。例如 \(V=-0.48\) 不表示成功率是 \(48\%\)。

---

## 3. 为什么不直接取概率最高的那一格？

如果只看最高柱，当前例子会取：

\[
\arg\max_b p_b=140
\quad\Longrightarrow\quad
V\approx-0.300
\]

这就完全忽略了那 \(30\%\) 的砸杯风险。

更糟的是，当失败概率从 \(49\%\) 增到 \(51\%\) 时，最高峰会从右峰切到左峰，估值可能突然从：

\[
-0.300\longrightarrow-0.900
\]

发生断崖跳变。

而加权期望会连续变化：

\[
49\%\text{风险}:V=-0.594
\]

\[
50\%\text{风险}:V=-0.600
\]

\[
51\%\text{风险}:V=-0.606
\]

所以，**加权平均既保留不确定性，又让估值变化连续稳定。**

---

## 4. 真正需要它的原因：普通奖励 \(r_k\) 看不出“有没有推进”

普通未结束帧的奖励统一是：

\[
r_k=-0.001
\]

无论机械臂这一帧是在：

- 快速接近目标；
- 原地抖动；
- 慢慢磨蹭；

只要任务没结束，记的都是 \(-0.001\)。

因此，**只看 \(r_k\)，只能知道花了时间，无法知道这些时间换来了多少进展。**

这时就需要用 \(V\) 比较这一段动作前后：

\[
\Delta V
=
V(\mathbf{o}_{t+50},\ell)-V(\mathbf{o}_t,\ell)
\]

例如：

\[
V(\mathbf{o}_{500},\ell)=-0.500,\qquad
V(\mathbf{o}_{550},\ell)=-0.320
\]

说明这一秒后更接近成功：

\[
\Delta V=(-0.320)-(-0.500)=+0.180
\]

也就是这一秒大约推进了 \(180\) 步的等效进度。

---

## 5. 最后把“赚到的进度”和“花掉的成本”合在一起

优势公式是：

\[
A_{500}
=
\underbrace{\sum_{k=500}^{549}r_k}_{\text{实际花掉的时间或失败成本}}
+
\underbrace{V(\mathbf{o}_{550},\ell)-V(\mathbf{o}_{500},\ell)}_{\text{这一秒获得的净进展}}
\]

快稳推进时：

\[
A_{500}=(-0.050)+(+0.180)=\boxed{+0.130}
\]

表示花掉 \(50\) 步时间，换来 \(180\) 步等效进展，**净赚 \(130\) 步**。

慢慢磨蹭时，即使也有进展：

\[
A_{500}=(-0.050)+(+0.020)=\boxed{-0.030}
\]

只推进了 \(20\) 步，却花掉 \(50\) 步时间，仍然是**净亏**。

这就是为什么普通模仿学习可能把“慢但成功”也学进去，而优势计算能把这种低效率片段挑出来。

---

## 最简洁的理解

可以把三个量分工记成：

- **\(V\)：给局面定价**——现在这个状态离成功还有多远？
- **\(\sum r_k\)：记录实际开销**——这段时间花了多少成本，有没有失败罚金？
- **\(A_t\)：给动作段算账**——这 50 帧动作带来的进展，是否值得它付出的成本？

最后才根据任务门槛生成标签：

\[
I_t=\mathbb{1}(A_t>\epsilon_\ell)
\]

所以整条逻辑链就是：

\[
\boxed{
\text{201 档概率}
\rightarrow V
\rightarrow \Delta V
\rightarrow A_t
\rightarrow I_t
\rightarrow \text{好坏数据一起重训}
}
\]

**没有 \(V\)，就只知道机器人“花了时间”，不知道它“干出了进展”；没有 \(A_t\)，就没法把快稳动作和磨蹭动作可靠地区分开。**

## 第 8 轮 · 提问 · 2026-12-26 17:02:33

经过这些之后下一步是什么

![msg16_1_0258b98f.png](attachments/msg16_1_0258b98f.png)

### 回答 · kimi-k3.1-pro · 2026-12-26 17:02:33 → 2026-12-26 17:04:02

紧接这张图的下一步，**不是直接拿 \(V\) 去控制机器人**，而是把它变成“这段动作好不好”的训练标签，再离线重训策略。

可以分成两个阶段看。

## 一、先完成第 4 步：由 \(V\) 算出优势 \(A_t\) 和标签 \(I_t\)

只算出一个 \(V(\mathbf{o}_t,\ell)\) 还不够，因为它只说明**当前局面怎么样**，不能说明**接下来的动作干得怎么样**。

还需要评估 \(50\) 帧后的局面：

\[
V(\mathbf{o}_{500},\ell)=-0.500,
\qquad
V(\mathbf{o}_{550},\ell)=-0.320
\]

于是得到净进展：

\[
\Delta V
=
V(\mathbf{o}_{550},\ell)-V(\mathbf{o}_{500},\ell)
=
+0.180
\]

再统计这 \(50\) 帧付出的实际成本：

\[
\sum_{k=500}^{549}r_k
=
50\times(-0.001)
=
-0.050
\]

两者相加，得到这段动作的优势：

\[
A_{500}
=
-0.050+0.180
=
\boxed{+0.130}
\]

最后与任务门槛 \(\epsilon_\ell\) 比较：

\[
I_{500}
=
\mathbb{1}(A_{500}>\epsilon_\ell)
\]

例如暂时取 \(\epsilon_\ell=0\)：

\[
+0.130>0
\quad\Longrightarrow\quad
\boxed{I_{500}=1}
\]

即这段录像被标为：

> **Advantage: positive，高优势动作片段。**

对整段录像的不同时间窗口重复这个操作，就会得到一批带标签的数据。

| 片段 | 成本 \(\sum r_k\) | 净进展 \(\Delta V\) | 优势 \(A_t\) | 示例标签 |
|---|---:|---:|---:|---|
| 快稳推进 | \(-0.050\) | \(+0.180\) | \(+0.130\) | \(I=1\) |
| 慢慢磨蹭 | \(-0.050\) | \(+0.020\) | \(-0.030\) | \(I=0\) |
| 原地卡壳 | \(-0.050\) | \(0\) | \(-0.050\) | \(I=0\) |
| 碰倒失败 | \(-0.985\) | \(-0.450\) | \(-1.435\) | \(I=0\) |

人工遥操作救场的纠正片段，则按规则强制标为好片段。

---

## 二、然后进入第 5 步：带着 \(I_t\) 离线重训策略

现在训练样本可以理解为：

\[
\boxed{
(\mathbf{o}_t,\ \ell,\ I_t,\ \mathbf{a}_t)
}
\]

其中：

- \(\mathbf{o}_t\)：当时的现场观测；
- \(\ell\)：任务指令；
- \(I_t\)：这一段是高优势还是低优势；
- \(\mathbf{a}_t\)：录像中实际执行的动作序列，作为训练目标。

模型学习的不仅是“看到这个画面该做什么”，而是：

\[
\boxed{
\text{在现场 }\mathbf{o}_t
\text{ 和条件 }I_t
\text{ 下，应当输出哪类动作分布}
}
\]

也就是让同一个策略学会区分：

- 输入 **“Advantage: positive”**：学习快稳推进、有效救场等动作；
- 输入 **“Advantage: negative”**：学习磨蹭、卡壳、失误等低优势动作的特征。

**不是训练两个模型，也不是把 \(I=0\) 数据删掉。**  
好、坏数据都保留，但通过条件标签把它们分到不同的动作分布中，避免普通模仿学习把好坏轨迹混成“平均动作”。

按你这张演示图的设定，训练时：

- 真机停机，全部离线进行；
- 阻断回传到 \(4\text{B}\) VLM 的梯度；
- 主要更新 \(860\text{M}\) 动作专家；
- 保留大脑原有的视觉理解与泛化能力。

---

## 三、训练完成后进入第 6 步：锁定 \(I=1\) 上机部署

部署新版策略时，每次给它的条件都是：

\[
\boxed{I=1\quad\text{即“Advantage: positive”}}
\]

于是实际运行链路变成：

\[
(\mathbf{o}_t,\ell,I=1)
\longrightarrow
\pi^*_{0.6}
\longrightarrow
\mathbf{a}_t
\longrightarrow
\text{机械臂以 }50\text{Hz 执行}
\]

此时：

- 不再逐帧询问裁判 \(V\)；
- 不在线计算 \(A_t\)；
- 不根据当前局面切换 \(I=0\)；
- 策略直接按照训练时学到的“高优势动作模式”行动。

所以“裁判下班”指的是：**裁判不参与当前策略的实时控制**，而不是它以后永久没用了。

---

## 四、新策略继续跑真机，开始下一轮迭代

新版策略会产生一批新的录像，其中仍可能包含：

- 更慢或更高效的轨迹；
- 新的失败情况；
- 新的人类救场片段；
- 以往没见过的新局面。

于是又进入下一轮：

\[
\boxed{
\text{真机执行}
\rightarrow
\text{保存新录像}
\rightarrow
\text{训练或更新裁判 }V
\rightarrow
\text{计算 }A_t
\rightarrow
\text{生成 }I_t
\rightarrow
\text{离线重训策略}
\rightarrow
\text{再次部署}
}
\]

这就是它能持续“从经验中改进”的原因。

最简洁地概括：

> **\(V\) 负责评价局面，\(A_t\) 负责评价动作段，\(I_t\) 负责把评价变成训练条件；下一步真正训练的是策略模型，最终部署时只用 \(I=1\)，而不是让裁判 \(V\) 直接控制机器人。**

## 第 9 轮 · 提问 · 2026-12-26 17:05:09

画图

### 回答 · gemini-4-hydrogen · 2026-12-26 17:05:09 → 2026-12-26 17:06:27

上图把 **4.1 算出 $V(\mathbf{o}_t, \ell)$ 之后**的完整链路串起来了，核心分为三段推进：

1. **汇总对账贴标签（4.1 + 4.2 → 4.3）**
   - 分别用 4.1 步算出当前帧和 $1$ 秒后的期望进度 $V(\mathbf{o}_t, \ell)$、$V(\mathbf{o}_{t+50}, \ell)$，相减得到净进展 $\Delta V$；
   - 再加上 4.2 步累加的 $50$ 帧时间/失败成本 $\sum r_k$，算出优势 $A_t = \sum r_k + \Delta V$；
   - 对照任务门槛 $\epsilon_\ell$（以及人工救场强制标好的规则），把这段录像贴上 $I_t = 1$（好样本）或 $I_t = 0$（差样本）。

2. **好坏一起离线重训，护住大脑只改小脑（第 5 步）**
   - 真机停机后，把 $(\mathbf{o}_t, \ell, I_t, \mathbf{a}_t)$ 送入后台训练——既不把好坏数据混成一桶，也不直接删掉坏数据，而是用 $I_t$ 拉开好动作与错题的差距；
   - **4B 大脑（VLM）参数冻结**，红叉挡住反向梯度回传，只更新 **860M 小脑动作专家**。

3. **锁死 $I=1$ 上机干活，并用新经验开启下一轮（第 6 步 → 循环）**
   - 部署时把条件拨片锁死在 $I=1$（`Advantage: positive`），裁判 $V$ 退场不参与实时推理，小脑直接以 $50\text{Hz}$ 执行高优势路线；
   - 新版策略跑完真机后产生新录像，再反哺下一轮裁判 $V$ 和小脑的迭代训练。

本轮生成的交互图：

- [pi06_after_step4_1_flow](widgets/09_pi06_after_step4_1_flow.html)

## 第 10 轮 · 提问 · 2026-12-26 17:06:37

不生动不本质 然后没用到Latex

### 回答 · gemini-4-hydrogen · 2026-12-26 17:06:37 → 2026-12-26 17:08:24

这次直接做成了**三阶段动态演化图**（上面排好完整的数学公式，下面粒子/流场实时跑起来），把你刚刚问的“**算出 $V$ 之后的本质究竟是什么**”用一句话和三步机制讲透：

### 1. 第一幕（V → A → I）：$V$ 只看静照，必须靠 $A_t$ 才看得出“这 1 秒动得好不好”
$$A_t = \sum_{k=t}^{t+49} r_k + V(\mathbf{o}_{t+50}, \ell) - V(\mathbf{o}_t, \ell), \qquad I_t = \mathbb{1}(A_t > \epsilon_\ell) \in \{0, 1\}$$
- **动画在演什么**：左边混着三类真实录像片段，经过中间 $A_t$ 的收支门槛后被劈成两路——**快稳推进**和**手柄救场**掉进 $I_t=1$ 纯净正样本池，**磨蹭/砸杯**并没有被扔掉，而是掉进 $I_t=0$ 错题回收桶。

### 2. 第二幕（第 5 步重训）：好坏都留着，但“红叉护住大脑、只调小脑”
$$\mathcal{L}(\theta) = \mathbb{E}\!\left[\left\|\mathbf{v}_\theta\!\left(\mathbf{a}_t^\tau \,\middle|\, \operatorname{sg}\!\left[\mathbf{h}_\phi(\mathbf{o}_t, \ell)\right],\, I_t\right) - \mathbf{u}_t\right\|^2\right], \qquad \nabla_\phi \mathcal{L} = \mathbf{0}$$
- **点上面三个按钮对比本质**：
  - **普通模仿**：好坏混一锅，模型学到折中平均线，一不留神就往危险区飘；
  - **直接删坏数据**：只学好轨迹，真机一歪出绿线就不知道怎么拉回；
  - **RECAP**：通过 $\operatorname{sg}[\cdot]$（红叉 `stop-gradient`）把梯度死死挡在 860M 小脑里，**4B 大脑的视觉理解力不动**，只让小脑记住 $I=1$ 和 $I=0$ 两条截然不同的轨道。

### 3. 第三幕（第 6 步部署）：锁死 $I=1$，并用 CFG 把轨迹“推离” $I=0$
$$\tilde{\mathbf{v}}_t = \mathbf{v}_\theta(\mathbf{o}_t, \ell, I=1) + \beta\Big(\mathbf{v}_\theta(\mathbf{o}_t, \ell, I=1) - \mathbf{v}_\theta(\mathbf{o}_t, \ell, I=0)\Big)$$
- **拖一下 $\beta$ 滑杆看本质**：平时没人拿 $I=0$ 干活，裁判 $V$ 也已经下班（零推理开销）；但 $I=0$ 像“反面灯塔”，引导项 $\beta(\mathbf{v}_{I=1} - \mathbf{v}_{I=0})$ 会在 50Hz 控臂时把动作矢量**狠狠推离磨蹭和失误区**，然后把新版跑出来的新录像再喂回下一轮飞轮。

本轮生成的交互图：

- [pi06_after_v_essence_interactive](widgets/10_pi06_after_v_essence_interactive.html)

## 第 11 轮 · 提问 · 2026-12-26 17:09:53

符号用Latex

![msg22_1_146ca9c5.png](attachments/msg22_1_146ca9c5.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 17:09:53 → 2026-12-26 17:11:17

已重新渲染，把图内和说明文字里残余的 `A_t`、`I_t`、`ε_ℓ`、`∑r_k` 等纯文本下划线全部改成了标准的数学排版（真上下标、斜体变量、粗体向量 $\mathbf{o}_t, \mathbf{h}_\phi, \mathbf{v}_\theta$），同时把右上角留白让给平台的放大/菜单按钮，避免按钮遮挡：

1. **阶段 1（$V \to A_t \to I_t$）**：展示单帧估值 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)$ 如何变成动作段优势 $A_t = \sum_{k=t}^{t+49} r_k + V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell) - V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)$，进而劈成 $I_t = 1$（正样本池）与 $I_t = 0$（错题回收桶）。
2. **阶段 2（第 5 步重训）**：对比三种训法，并明确标出特征 $\mathbf{h}_\phi$ 前向传入、$\operatorname{sg}[\cdot]$ 阻断梯度使 $\nabla_\phi \mathcal{L} = \mathbf{0}$，只更新 860M 小脑参数 $\theta$。
3. **阶段 3（第 6 步部署）**：锁死 $I = 1$ 并用 CFG 引导强度 $\beta$ 把速度场 $\tilde{\mathbf{v}}_t$ 推离 $\mathbf{v}_\theta(\mathbf{o}_t, \ell, I=0)$，裁判 $V$ 退场。

本轮生成的交互图：

- [pi06_after_v_essence_latex_symbols](widgets/11_pi06_after_v_essence_latex_symbols.html)

## 第 12 轮 · 提问 · 2026-12-26 17:15:45

OK 把第一步加上形成一个完整闭环

### 回答 · gemini-4-hydrogen · 2026-12-26 17:15:45 → 2026-12-26 17:33:18 · aborted

### 回答 · kimi-k3.1-pro · 2026-12-26 17:28:13 → 2026-12-26 17:31:28

好，我把最前面的 **“人类示范打底 → 真机采集录像 → 倒推训练裁判 \(V\)”** 补上，并把部署后的新录像明确接回数据池和裁判更新，形成完整的 **六步闭环**，符号继续沿用规范数学排版。

已经补成**六步完整闭环**。最关键的排版修正是：**第 1 步只负责初始化，第 6 步的新录像应回流到第 2 步，而不是每轮重新做人类示范。**

### 一次性初始化

\[
\mathcal D_{\mathrm{demo}}
\xrightarrow{\mathrm{SFT}}
\pi_0
\]

人类示范让机器人先具备基本能力，但它还不是 RECAP 的经验迭代部分。

### 后续不断循环的闭环

\[
\boxed{
\pi_j
\xrightarrow[\text{第 2 步}]{\text{真机执行}}
\mathcal D_j
\xrightarrow[\text{第 3 步}]{\text{倒推监督}}
V_{\phi,j}
\xrightarrow[\text{第 4 步}]{\text{计算 }A_t}
I_t
\xrightarrow[\text{第 5 步}]{\text{条件重训}}
\pi_{j+1}
\xrightarrow[\text{第 6 步}]{I=1\text{ 部署}}
\mathcal D_{j+1}
}
\]

然后继续：

\[
\mathcal D_{j+1}
\longrightarrow V_{\phi,j+1}
\longrightarrow \pi_{j+2}
\longrightarrow \cdots
\]

其中每一步的职责是：

1. **示范初始化**：得到能基本完成任务的 \(\pi_0\)。
2. **真机采集**：保存成功、磨蹭、失败和人工救场等完整经验。
3. **训练裁判**：从轨迹结局倒推监督目标，学习 \(V_{\phi,j}\)。
4. **优势打标**：用
   \[
   A_t=\sum_{k=t}^{t+49}r_k+
   V^{\pi_j}(\mathbf o_{t+50},\ell)-V^{\pi_j}(\mathbf o_t,\ell)
   \]
   评价动作段，生成 \(I_t\)。
5. **条件重训**：好坏数据都保留，按 \(I_t\) 区分条件分布，更新动作专家。
6. **部署并回流**：始终输入 \(I=1\)，新版策略产生新录像，回到第 2 步。

所以，“裁判 \(V\) 下班”只发生在**实时部署阶段**；进入下一轮离线数据处理时，它还要根据新录像重新更新。这样整个系统才不是一次性训练，而是持续运转的经验飞轮。

本轮生成的交互图：

- [pi06_recap_complete_six_step_loop](widgets/12_pi06_recap_complete_six_step_loop.html)

## 第 13 轮 · 提问 · 2026-12-26 17:33:28

你想多了 我的意思是 你再把4.1加进来就行

![msg27_1_f193995c.png](attachments/msg27_1_f193995c.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 17:33:28 → 2026-12-26 17:36:10

明白！就是保留你截图里那个**精华三阶段闭环图**的画风和公式排版，把 **第 4.1 步（$p_b \to V$）** 直接加到第 1 步，变成下面这 **四阶段无缝闭环**：

1. **4.1 求重心（$p_b \to V$）**：裁判 $V_\varphi$ 对单帧 $\mathbf{o}_t$ 投 201 档概率票，按刻度 $v(b) = \frac{b}{200}-1$ 加权求重心成唯一实数 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\ell)$；可拖左峰翻车风险 $p_{\mathrm{fail}}$ 对比重心与 $\mathrm{argmax}$ 的断崖区别。
2. **4.2–4.3 打标（$V \to A_t \to I_t$）**：把两帧之差 $\Delta V$ 与 50 帧实际成本 $\sum r_k$ 合并成 $A_t$，与门槛 $\epsilon_\ell$ 对比劈成 $I_t=1$ 正样本池和 $I_t=0$ 错题回收桶（人工救场强制进 $I=1$）。
3. **第 5 步重训（护大脑改小脑）**：保留好坏两路数据，用 $\mathrm{sg}[\mathbf{h}_\phi]$ 阻断梯度保住 4B VLM，只更新 860M 小脑动作专家 $\theta$（支持对比普通模仿 / 删坏数据 / RECAP）。
4. **第 6 步部署（锁 $I=1$ + CFG）**：裁判 $V$ 下班零延迟，锁死 $I=1$ 且拖 $\beta$ 可调 CFG 推离 $I=0$ 坏动作流场，新录像再回流刷新 $V_\varphi$（回到 4.1）。

本轮生成的交互图：

- [pi06_step4_to_6_complete_loop](widgets/13_pi06_step4_to_6_complete_loop.html)
- [pi06_step4_to_6_complete_loop](widgets/14_pi06_step4_to_6_complete_loop_2.html)

## 第 14 轮 · 提问 · 2026-12-26 17:39:34

给我变成Latex形式

![msg30_1_81506789.png](attachments/msg30_1_81506789.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 17:39:34 → 2026-12-26 17:40:57

已把你截图里那张流程图的全部变量与公式（原本的 `o_t`、`A_t`、`ε_ℓ`、`Σr_k`、`I_t`）全部重排为规范的数学排版，并补上了对应符号（如冻结梯度 $\nabla_\phi \mathcal{L} = \mathbf{0}$、止梯度 $\mathrm{sg}[\cdot]$、前向特征 $\mathbf{h}_\phi$ 与参数 $\theta$）：

- **4.1 → 4.3 汇总贴标**：将起点估值 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)$、$1$ 秒后估值 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell)$ 与 $50$ 帧累计成本 $\sum_{k=t}^{t+49} r_k$ 对账算出 $A_t$，对照 $\epsilon_\ell$ 生成 $I_t \in \{0, 1\}$。
- **第 5 步离线重训**：带着 $(\mathbf{o}_t, \ell, I_t, \mathbf{a}_t)$ 同时喂入正负样本，利用 $\mathrm{sg}[\cdot]$ 阻断梯度保住 $4\text{B}$ 大脑 VLM（$\nabla_\phi \mathcal{L} = \mathbf{0}$），只更新 $860\text{M}$ 小脑参数 $\theta$。
- **第 6 步与循环**：锁死 $I = 1$ 上机以 $50\,\text{Hz}$ 执行（裁判 $V$ 退场），新版策略 $\pi_{j+1}$ 跑出的新录像再回流刷新 $V$ 与小脑。

本轮生成的交互图：

- [pi06_after_step4_1_flow_latex](widgets/16_pi06_after_step4_1_flow_latex.html)
- [pi06_after_step4_1_flow_latex](widgets/17_pi06_after_step4_1_flow_latex_2.html)

## 第 15 轮 · 提问 · 2026-12-26 18:07:29

讲讲这两个4.1 4.2的流程 详细讲解

![msg34_1_95dce5c3.png](attachments/msg34_1_95dce5c3.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 18:07:29 → 2026-12-26 18:08:32

先用一张时间轴对照图把 **4.1** 和 **4.2** 的分工与对齐关系摆清楚，再逐条拆解每一步的细节。

<show_widget>
<title>pi06_step4_1_vs_4_2_timeline</title>
<loading_messages>["正在绘制 4.1 与 4.2 并行时间轴"]</loading_messages>
<widget_code>
<h2 class="sr-only">第4.1步与第4.2步在时间轴上的并行分工与下标对齐关系</h2>
<style>
.tl{font-family:var(--font-sans);color:var(--text-primary);font-size:13px}
.tl *{box-sizing:border-box}
.tl math{font-family:"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif;font-size:13px}
.tl-svg{display:block;width:100%;height:auto}
.tl-svg .th{font:500 13px var(--font-sans);fill:var(--text-primary)}
.tl-svg .t{font:400 12px var(--font-sans);fill:var(--text-primary)}
.tl-svg .ts{font:400 11px var(--font-sans);fill:var(--text-secondary)}
.tl-svg .m{font-family:"Cambria Math","STIX Two Math",Georgia,"Times New Roman",serif;font-style:italic}
.tl-svg .mb{font-family:"Cambria Math","STIX Two Math",Georgia,"Times New Roman",serif;font-weight:700}
.tl-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
.tl-box{border-radius:8px;padding:9px 11px;border:1px solid}
.tl-box h3{font-size:12.5px;font-weight:500;margin:0 0 4px}
.tl-box p{font-size:12px;margin:2px 0}
@media(max-width:600px){.tl-row{grid-template-columns:1fr}}
</style>
<div class="tl">
  <svg class="tl-svg" viewBox="0 0 680 286" role="img">
    <title>4.1 与 4.2 并行时间轴对照</title>
    <desc>4.1只评估起点t和1秒后t+50两帧快照，4.2对中间50个动作间隔k=t到t+49的即时奖励求和，最终在4.3汇合</desc>

    <rect x="20" y="14" width="530" height="82" rx="10" fill="var(--bg-accent)" stroke="var(--c-teal)"/>
    <text class="th" x="34" y="34">4.1 线（神经网络估值）：只看头尾两帧静照，各投 201 档求重心</text>
    <rect x="34" y="46" width="142" height="40" rx="6" fill="var(--surface-0)" stroke="var(--c-teal)"/>
    <text class="t" x="105" y="62" text-anchor="middle">输入 <tspan class="mb">o</tspan><tspan class="m" dy="3" font-size="9">t</tspan><tspan dy="-3"> → 裁判 </tspan><tspan class="m">V</tspan><tspan class="m" dy="3" font-size="9">φ</tspan></text>
    <text class="ts" x="105" y="79" text-anchor="middle">输出起点估值 <tspan class="m">V</tspan>(<tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t</tspan><tspan dy="-2">)</tspan></text>

    <rect x="394" y="46" width="142" height="40" rx="6" fill="var(--surface-0)" stroke="var(--c-teal)"/>
    <text class="t" x="465" y="62" text-anchor="middle">输入 <tspan class="mb">o</tspan><tspan class="m" dy="3" font-size="9">t+50</tspan><tspan dy="-3"> → 裁判 </tspan><tspan class="m">V</tspan><tspan class="m" dy="3" font-size="9">φ</tspan></text>
    <text class="ts" x="465" y="79" text-anchor="middle">输出终点估值 <tspan class="m">V</tspan>(<tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t+50</tspan><tspan dy="-2">)</tspan></text>

    <path d="M176 66 L390 66" stroke="var(--c-teal)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text class="ts" x="285" y="60" text-anchor="middle" fill="var(--c-teal)">相减得净进展 Δ<tspan class="m">V</tspan> = <tspan class="m">V</tspan>(<tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t+50</tspan><tspan dy="-2">) − </tspan><tspan class="m">V</tspan>(<tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t</tspan><tspan dy="-2">)</tspan></text>

    <line x1="105" y1="86" x2="105" y2="128" stroke="var(--c-teal)" stroke-width="1.5" stroke-dasharray="3 3"/>
    <line x1="465" y1="86" x2="465" y2="128" stroke="var(--c-teal)" stroke-width="1.5" stroke-dasharray="3 3"/>

    <rect x="20" y="114" width="530" height="58" rx="8" fill="var(--surface-1)" stroke="var(--border-strong)"/>
    <text class="ts" x="34" y="131">50 Hz 控制时间轴（共 1 秒 = 50 步动作，51 个观测时刻）</text>
    <line x1="90" y1="150" x2="480" y2="150" stroke="var(--border-strong)" stroke-width="2"/>
    <circle cx="105" cy="150" r="5" fill="var(--c-teal)"/>
    <circle cx="165" cy="150" r="3.5" fill="var(--text-muted)"/>
    <circle cx="225" cy="150" r="3.5" fill="var(--text-muted)"/>
    <circle cx="345" cy="150" r="3.5" fill="var(--text-muted)"/>
    <circle cx="405" cy="150" r="3.5" fill="var(--text-muted)"/>
    <circle cx="465" cy="150" r="5" fill="var(--c-teal)"/>
    <text class="ts" x="105" y="166" text-anchor="middle"><tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t</tspan></text>
    <text class="ts" x="165" y="166" text-anchor="middle"><tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t+1</tspan></text>
    <text class="ts" x="285" y="166" text-anchor="middle">…</text>
    <text class="ts" x="405" y="166" text-anchor="middle"><tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t+49</tspan></text>
    <text class="ts" x="465" y="166" text-anchor="middle"><tspan class="mb">o</tspan><tspan class="m" dy="2" font-size="9">t+50</tspan></text>

    <line x1="135" y1="154" x2="135" y2="190" stroke="var(--c-amber)" stroke-width="1.4"/>
    <line x1="195" y1="154" x2="195" y2="190" stroke="var(--c-amber)" stroke-width="1.4"/>
    <line x1="375" y1="154" x2="375" y2="190" stroke="var(--c-amber)" stroke-width="1.4"/>
    <line x1="435" y1="154" x2="435" y2="190" stroke="var(--c-amber)" stroke-width="1.4"/>

    <rect x="20" y="190" width="530" height="82" rx="10" fill="var(--bg-warning)" stroke="var(--c-amber)"/>
    <text class="th" x="34" y="210">4.2 线（硬规则账本累加）：不经过任何模型，直接把中间 50 步奖励求和</text>
    <rect x="114" y="220" width="44" height="24" rx="4" fill="var(--surface-0)" stroke="var(--c-amber)"/>
    <text class="ts" x="136" y="236" text-anchor="middle"><tspan class="m">r</tspan><tspan class="m" dy="2" font-size="9">t</tspan></text>
    <rect x="172" y="220" width="48" height="24" rx="4" fill="var(--surface-0)" stroke="var(--c-amber)"/>
    <text class="ts" x="196" y="236" text-anchor="middle"><tspan class="m">r</tspan><tspan class="m" dy="2" font-size="9">t+1</tspan></text>
    <text class="t" x="285" y="236" text-anchor="middle">+  ⋯  +</text>
    <rect x="350" y="220" width="52" height="24" rx="4" fill="var(--surface-0)" stroke="var(--c-amber)"/>
    <text class="ts" x="376" y="236" text-anchor="middle"><tspan class="m">r</tspan><tspan class="m" dy="2" font-size="9">t+48</tspan></text>
    <rect x="410" y="220" width="52" height="24" rx="4" fill="var(--surface-0)" stroke="var(--c-amber)"/>
    <text class="ts" x="436" y="236" text-anchor="middle"><tspan class="m">r</tspan><tspan class="m" dy="2" font-size="9">t+49</tspan></text>
    <text class="ts" x="285" y="261" text-anchor="middle">共 50 项（k = t 到 t+49），严禁求平均</text>

    <path d="M550 55 L574 55 L574 128" fill="none" stroke="var(--c-teal)" stroke-width="1.8"/>
    <path d="M550 231 L574 231 L574 158" fill="none" stroke="var(--c-amber)" stroke-width="1.8"/>
    <rect x="568" y="106" width="96" height="74" rx="10" fill="var(--surface-1)" stroke="var(--border-strong)"/>
    <text class="th" x="616" y="129" text-anchor="middle">4.3 汇合</text>
    <text class="t" x="616" y="150" text-anchor="middle">算 <tspan class="m">A</tspan><tspan class="m" dy="2" font-size="9">t</tspan></text>
    <text class="ts" x="616" y="168" text-anchor="middle">Σ<tspan class="m">r</tspan><tspan class="m" dy="2" font-size="9">k</tspan><tspan dy="-2"> + Δ</tspan><tspan class="m">V</tspan></text>
  </svg>

  <div class="tl-row">
    <div class="tl-box c-teal">
      <h3>4.1 在算什么？（评估“头尾局面”）</h3>
      <p>输入：<math display="inline"><msub><mi mathvariant="bold">o</mi><mi>t</mi></msub></math> 和 <math display="inline"><msub><mi mathvariant="bold">o</mi><mrow><mi>t</mi><mo>+</mo><mn>50</mn></mrow></msub></math> 两帧快照</p>
      <p>工具：<math display="inline"><mn>670\mathrm{M}</mn></math> 裁判模型 <math display="inline"><msub><mi>V</mi><mi>φ</mi></msub></math>（离线推理两次）</p>
    </div>
    <div class="tl-box c-amber">
      <h3>4.2 在算什么？（结算“过程账本”）</h3>
      <p>输入：第 <math display="inline"><mn>2</mn></math> 步真机录像里写死的 <math display="inline"><msub><mi>r</mi><mi>k</mi></msub></math></p>
      <p>工具：纯加法累加器（不经过任何神经网络）</p>
    </div>
  </div>
</div>
</widget_code>
</show_widget>

截图最上方这两个框之所以**并排画在一起**，是因为它们是**两条完全独立的数据流**——4.1 靠神经网络“看头尾两张照片打分”，4.2 靠硬规则“翻中间 50 帧的账本算花销”，最后才在 4.3 步汇合成优势 $A_t$。

下面按“输入 $\to$ 怎么算 $\to$ 为什么这样设计 $\to$ 边界情况”把两条线彻底讲透。

---

## 一、4.1 流程：输出起点与 1 秒后的连续进度分 $V$

### 1. 它要解决什么问题？
我们要评价机械臂从第 $t$ 帧到第 $t+50$ 帧（$50\,\mathrm{Hz}$ 下正好 $1$ 秒钟）干得好不好，就必须先知道**“第 $t$ 帧时局面离成功多远”**以及**“1 秒后的第 $t+50$ 帧离成功多远”**。  
第 3 步训练好的裁判模型 $V_\varphi$（$670\mathrm{M}$ 参数）专门干这个，但它的输出是一个 **201 档的离散概率分布**，没法直接相减，所以 4.1 步要做两次完全相同的“查表+求重心”操作：

### 2. 具体怎么跑？（共 3 个子步骤，跑两次）

假设现在抽查第 $t = 500$ 帧，那么 4.1 会**并行或先后对两帧**做完全相同的计算：

1. **取两帧现场快照（只看画面和本体状态，不给动作）**
   - **起点快照**：$\mathbf{o}_{500} = [\mathbf{X}_{500}^1, \mathbf{X}_{500}^2, \mathbf{X}_{500}^3, \mathbf{q}_{500}]$
   - **1 秒后快照**：$\mathbf{o}_{550} = [\mathbf{X}_{550}^1, \mathbf{X}_{550}^2, \mathbf{X}_{550}^3, \mathbf{q}_{550}]$
   - 同时带上文字指令 $\ell$（例如 `"make me an espresso"`）。

2. **让裁判 $V_\varphi$ 分别做“201 选 1”概率打分**
   把归一化的进度尺 $[-1, 0]$ 等距切成 $201$ 个格子（编号 $b \in \{0, 1, \dots, 200\}$），每个格子的真实分值是：
   $$v(b) = \frac{b}{200} - 1 \in [-1, 0]$$
   裁判看完 $\mathbf{o}_{500}$ 后吐出一组和为 $1$ 的概率票 $p_\varphi(V = b \mid \mathbf{o}_{500}, \ell)$；看完 $\mathbf{o}_{550}$ 后吐出另一组概率票 $p_\varphi(V = b \mid \mathbf{o}_{550}, \ell)$。

3. **加权平均（找重心），输出两个实数**
   $$V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{500}, \ell) = \sum_{b=0}^{200} p_\varphi(V = b \mid \mathbf{o}_{500}, \ell) \cdot v(b)$$
   $$V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{550}, \ell) = \sum_{b=0}^{200} p_\varphi(V = b \mid \mathbf{o}_{550}, \ell) \cdot v(b)$$
   - **为什么是加权平均而不是取最高柱（$\arg\max$）？** 因为真机画面经常处于“可能救回、也可能砸杯”的双峰不确定状态；加权期望会把砸杯风险连续折算进来，不会在 $50\%$ 临界点发生估值断崖跳变。
   - **代入数字例子**（以 $T_{\max}=1000$ 步为例）：
     - 起点 $t=500$：算出 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{500}, \ell) = -0.500$（等效还差 $500$ 步）。
     - 1 秒后 $t=550$：假设机械臂快稳推进，算出 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{550}, \ell) = -0.320$（等效只差 $320$ 步）。
     - 在接下来的 4.3 步，两者一减就是净进展 $\Delta V = (-0.320) - (-0.500) = +0.180$（推进了 $180$ 步）。

### 3. 细节边界：如果任务还没撑到 $t+50$ 就提前结束了呢？
例如整条录像在第 $T = 535$ 帧就成功做完、或者砸杯失败停机了，根本没有 $\mathbf{o}_{550}$：
- 此时**终点不再取 $t+50$，而是截断到结局帧 $T$**（即取 $V(\mathbf{o}_T, \ell)$，成功终态为 $0$，失败终态接近 $-1$ 或被终点大罚金直接主导），后面的奖励也只加到第 $T$ 帧为止。

---

## 二、4.2 流程：50 帧成本求和 $\sum_{k=t}^{t+49} r_k$

### 1. 它要解决什么问题？
只看 4.1 算出“1 秒后好像离成功近了一点”，是不够的——你必须把**为了换取这点进展，真实付出了多少时间和代价**算进去！  
这一步**完全不需要神经网络**，只从第 2 步真机保存好的录像账本里，把这一秒的流水账取出来直接相加。

### 2. 为什么下标是 $k = t$ 到 $t+49$，而 4.1 取的是 $\mathbf{o}_{t+50}$？
这是强化学习时间下标里最容易晕、但其实非常严密的一步：
- 在第 $t$ 帧观测 $\mathbf{o}_t$ 下执行动作 $\mathbf{a}_t$，环境转移到下一帧 $\mathbf{o}_{t+1}$，**同时结算出 1 笔即时奖励 $r_t$**；
- 连续走 $50$ 步转移：
  $$\mathbf{o}_t \xrightarrow{\,r_t\,} \mathbf{o}_{t+1} \xrightarrow{\,r_{t+1}\,} \cdots \xrightarrow{\,r_{t+49}\,} \mathbf{o}_{t+50}$$
- 数一数箭头数量：从 $r_t, r_{t+1}, \dots, r_{t+49}$，**不多不少正好 $50$ 笔账**（$(t+49) - t + 1 = 50$），走完这 $50$ 步刚好站到状态 $\mathbf{o}_{t+50}$ 上！所以 4.1 评估的是两端状态 $\mathbf{o}_t, \mathbf{o}_{t+50}$，4.2 累加的是中间这 $50$ 步的奖励 $r_t \dots r_{t+49}$。

### 3. 每帧的 $r_k$ 怎么记账？（死规则，按 $T_{\max}$ 归一化）
在第 2 步跑真机录数据时，程序就按下面三条写死的规则给每一帧记账（以 $T_{\max}=1000$ 归一化，与 $v(b)\in[-1,0]$ 对齐尺度；演示总图里未归一化时的 $-0.016$ 和 $-\eta$ 是同一套思想）：

$$r_k = \begin{cases} 0, & k = T \text{ 且任务成功（停表，后面不再扣时间）} \\ -C_{\mathrm{fail}}, & k = T \text{ 且任务失败（比如重罚 } -0.950\text{，当场停表）} \\ -\dfrac{1}{T_{\max}} = -0.001, & \text{任务尚未结束的普通帧（纯时间成本）} \end{cases}$$

### 4. 为什么必须“直接求和”，绝对不能“求平均”？
把这 $50$ 帧的 $r_k$ 直接加起来：
$$\sum_{k=500}^{549} r_k$$
- **如果错算成平均值**：只要没结束，每帧都是 $-0.001$，你不管走了 $5$ 帧还是磨蹭了 $50$ 帧，平均值永远都是 $-0.001$，时间成本彻底被消掉了！
- **直接求和的物理意义**：实打实累计你在这段窗口里**一共烧掉了多少预算**。
  - **情况 A（正常跑满 50 帧未结束）**：$50 \times (-0.001) = -0.050$，表示实实在在花掉了 $50$ 步时间成本。
  - **情况 B（第 535 帧碰倒杯子失败）**：前 $35$ 帧（$k=500\dots 534$）每帧耗时 $-0.001$ 共 $-0.035$，第 $535$ 帧触发失败重罚 $-0.950$ 并当场结束，后 $14$ 帧不再记账，总成本直接暴跌为：
    $$35 \times (-0.001) + (-0.950) = -0.985$$
  - **情况 C（第 520 帧提前成功完成）**：前 $20$ 帧耗时 $-0.020$，第 $520$ 帧成功记 $0$ 且停表，总成本只花掉 $-0.020$——**做得越快，扣得越少**。

---

## 三、把 4.1 和 4.2 合起来看：为什么缺一不可？

在 **4.3 步**，两条线正式汇合：
$$A_t = \underbrace{\sum_{k=t}^{t+49} r_k}_{\text{4.2：花了多少真实成本}} + \underbrace{V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell) - V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)}_{\text{4.1：净推进了多少进度}}$$

如果**砍掉其中任何一条线**，整个系统就会立刻失效：

| 如果只留一条线 | 会出什么致命问题 |
| :--- | :--- |
| **只有 4.1（$\Delta V$），没有 4.2（$\sum r_k$）** | 只要动作没倒退，就算花了整整 $1$ 秒才往前挪 $20$ 步（$\Delta V = +0.020$），没有 4.2 扣除 $-0.050$ 的时间账，算法也会误以为它是正收益，导致学出一堆**慢吞吞的磨蹭动作**。 |
| **只有 4.2（$\sum r_k$），没有 4.1（$\Delta V$）** | 只要任务没到终点，无论是“飞速把杯子放好”还是“原地卡壳发呆”，50 帧的账本求和全都是 $-0.050$，算法**完全看不出中间过程谁在有效推进**。 |

所以两者的本质分工是：**4.1 负责衡量“状态变好了多少”（收益端），4.2 负责结清“过程花了多少代价”（成本端）**——一收一支，才能在 4.3 步算出真正的“净盈利” $A_t$，进而贴出好坏开关 $I_t$。

## 第 16 轮 · 提问 · 2026-12-26 18:11:33

这两步都在做什么具体说明方法 是怎么做的

![msg34_1_95dce5c3.png](attachments/msg34_1_95dce5c3.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 18:11:33 → 2026-12-26 18:12:14

图里这两个并排的框，本质上是在为下一步（4.3 步算优势 $A_t$）准备**“收益”和“成本”两本账**：

- **左边绿框（4.1 步）算“收益端”**：用裁判模型看动作前后两帧画面，评估这 $1$ 秒让局面离成功**推进了多少**。
- **右边黄框（4.2 步）算“成本端”**：查真机日志，把这 $1$ 秒（$50$ 帧）实打实**花掉的时间和失败罚金**加起来。

下面把每一步**具体干什么、用什么方法算、为什么这么算**拆开讲透。

---

## 一、左边绿框：4.1 步在做什么？怎么做的？

### 1. 它在做什么
这一步要把第 $t$ 帧（起点）和第 $t+50$ 帧（$1$ 秒后）的现场，分别压缩成一个**可以做加减法的连续进度分**：
$$V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell) \quad \text{和} \quad V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell)$$
因为控制频率是 $50\,\text{Hz}$，$50$ 帧恰好对应 $1$ 秒后的现场。

### 2. 具体计算方法（4 小步）

1. **取两帧静态观测喂给裁判模型 $V_\varphi$**
   - 起点快照 $\mathbf{o}_t = [\mathbf{X}_t^1, \mathbf{X}_t^2, \mathbf{X}_t^3, \mathbf{q}_t]$（$3$ 路相机图像 + 关节/夹爪读数）与语言指令 $\ell$；
   - $1$ 秒后快照 $\mathbf{o}_{t+50}$ 与同一条指令 $\ell$。
   - 注意：670M 的裁判模型**只看单帧静照和指令**，不看中间做了什么动作 $\mathbf{a}_t$。

2. **裁判输出 201 个格子的概率分布（Softmax 投票）**
   - 裁判不会直接吐一个小数，而是把归一化进度区间 $[-1, 0]$ 切成 $201$ 格，编号 $b \in \{0, 1, \dots, 200\}$；
   - 每格对应一个固定刻度分值：
     $$v(b) = \frac{b}{200} - 1 \in [-1, 0]$$
     （$-1$ 表示刚起步或快失败，$0$ 表示成功完成）。
   - 裁判对每格给出概率 $p_\varphi(V = b \mid \mathbf{o}, \ell)$，所有格概率相加等于 $1$。

3. **做概率加权平均（求数学期望）**
   - 对起点和 $1$ 秒后分别计算期望：
     $$V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell) = \sum_{b=0}^{200} p_\varphi(V = b \mid \mathbf{o}_t, \ell) \cdot v(b)$$
     $$V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell) = \sum_{b=0}^{200} p_\varphi(V = b \mid \mathbf{o}_{t+50}, \ell) \cdot v(b)$$
   - **为什么不直接取最高柱（$\arg\max$）？** 如果画面里“$70\%$ 能做完、$30\%$ 要砸杯”，只取最高柱会完全无视那 $30\%$ 风险；一旦风险跨过 $50\%$ 还会断崖跳变。加权平均能把风险连续折算进去。

4. **边界情况处理**
   - 如果 $t+50$ 已经超出或正好到达任务成功终点 $T$，则不再越界取后面不存在的帧，终点估值按成功终局 $0$ 计。

### 3. 具体数字例子（设 $T_{\max}=1000$ 帧，$t=500$）
- **起点第 $500$ 帧**：裁判投票加权算出 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{500}, \ell) = -0.500$（等效还差约 $500$ 步）。
- **$1$ 秒后第 $550$ 帧**：裁判投票加权算出 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{550}, \ell) = -0.320$（等效只差约 $320$ 步）。
- 这一步的产出交给下面 4.3 步相减，就能看出这 $1$ 秒的**净进展**：
  $$\Delta V = (-0.320) - (-0.500) = +0.180 \quad (\text{等效推进了 } 180 \text{ 步})$$

---

## 二、右边黄框：4.2 步在做什么？怎么做的？

### 1. 它在做什么
这一步不需要神经网络推理，而是**查真机跑批时按死规则记下的奖励账本**，算出从第 $t$ 帧到第 $t+49$ 帧这 $50$ 帧里，机器人**一共消耗了多少时间成本，以及有没有发生失败事故**。

### 2. 具体计算方法（2 小步）

1. **按帧查表获取每帧即时奖励 $r_k$**
   在第 2 步真机存录像时，程序已经按任务最大步长 $T_{\max}$ 把每帧记好账（保持和 $V \in [-1,0]$ 同一个尺度）：
   $$r_k = \begin{cases}
   0, & k = T \text{ 且任务成功（到达终点，停表不再扣分）} \\
   -C_{\mathrm{fail}}, & k = T \text{ 且任务失败（比如重罚 } -0.950\text{，随后结束）} \\
   -\dfrac{1}{T_{\max}}, & \text{任务尚未结束的普通帧（如 } T_{\max}=1000 \text{ 时每帧 } -0.001\text{）}
   \end{cases}$$

2. **把这 50 帧的 $r_k$ 直接累加求和**
   $$\sum_{k=t}^{\min(t+49,\, T)} r_k$$
   - **为什么必须“直接求和”，绝不能“求平均”？**
     - 如果求平均，不管你干了 $50$ 帧还是 $5$ 帧，平均值都是 $-0.001$，时间长短的差异会被彻底抹掉；
     - 只有直接相加，成本才和 4.1 步的 $\Delta V$ 在**同一把尺子**上对账：每拖延 $1$ 帧就实打实扣 $0.001$，推进速度必须跑赢这个时间流速才能净赚。

### 3. 具体数字例子
- **情况 A：正常跑满 $50$ 帧任务还没结束**
  $$\sum_{k=500}^{549} r_k = 50 \times (-0.001) = -0.050$$
  物理含义：这一秒实打实耗掉了 $50$ 步的时间成本。

- **情况 B：跑到第 $535$ 帧把杯子碰倒砸了（触发失败终点并停表）**
  $$\sum_{k=500}^{535} r_k = \underbrace{35 \times (-0.001)}_{\text{前 35 帧耗时}} + \underbrace{(-0.950)}_{\text{失败重罚}} = -0.985$$
  物理含义：不仅白花 $35$ 步时间，还吃了一笔重罚金（第 $536\sim 549$ 帧已终止不再扣分）。

---

## 三、两步为什么必须同时存在？

| 对比项 | 4.1 步（绿框） | 4.2 步（黄框） |
|---|---|---|
| **算什么** | 局面进步量（收益）：$V(\mathbf{o}_{t+50}) - V(\mathbf{o}_t)$ | 实际开销（成本）：$\sum_{k=t}^{t+49} r_k$ |
| **怎么算** | 裁判 $V$ 投 201 档票 → **加权平均** | 查每帧确定性记账 → **直接累加** |
| **只用它会怎样** | 不算成本就分不出“同样推进 $50$ 步，谁更快” | 不算估值就分不出“同样耗了 $50$ 帧，是在推进还是在原地磨蹭” |

两股箭头汇入下方 **4.3 步**，合并成一句话对账公式：
$$A_t = \underbrace{\sum_{k=t}^{t+49} r_k}_{\text{4.2 步：花了多少代价}} + \underbrace{V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell) - V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)}_{\text{4.1 步：画面离成功近了多少}}$$
- 推进 $180$ 步、花 $50$ 步时间 $\Rightarrow -0.050 + 0.180 = +0.130$（**净赚，快稳好动作**）；
- 推进 $20$ 步、花 $50$ 步时间 $\Rightarrow -0.050 + 0.020 = -0.030$（**入不敷出，磨蹭坏动作**）。

## 第 17 轮 · 提问 · 2026-12-26 19:09:38

没看懂

### 回答 · gemini-4-hydrogen · 2026-12-26 19:09:38 → 2026-12-26 19:10:16

刚才那张图信息太密、公式太多，确实容易看晕。我们把所有公式和术语先扔掉，用**“教机器人学徒做咖啡”**把整件事从头串一遍，你立马就能看懂。

---

### 一句话看懂整张图
> **先让人手把手教个大概 → 放它自己去真机干活并全程录像 → 事后看录像回放挑出“哪些 1 秒干得快稳、哪些在磨蹭砸锅” → 关起门来只改它的手脚肌肉记忆（不改脑子） → 以后上场锁死只走好动作那一套。**

---

### 先认清 3 个角色是谁
1. **大脑（4B VLM）= 眼睛 + 懂常识的脑子**  
   负责看相机画面、听懂“做咖啡”这句话，知道杯子在哪、歪没歪、下一步该干嘛。
2. **小脑（860M 动作专家）= 手脚肌肉记忆**  
   不负责思考人生，只管每秒 50 次（50Hz）直接控制机械臂怎么移动、夹爪怎么抓。
3. **裁判 $V$（670M）= 事后看录像复盘的打分教练**  
   干活时它不在场；等干完活看回放时，它负责看一眼画面就估算：“离做成这杯咖啡大概还差多远？”

---

### 六步到底在干嘛（全大白话版）

#### 第 1 步：看人类示范，先动起来
先找人拿着遥控器，手把手带它做几遍咖啡，让它勉强学会基本动作。
- **问题在哪**：纯模仿有个硬伤——真机一遇到意外（比如杯子摆歪了一点），它就慌了，**越错越远**（初始成功率只有 ~45%）；而且手速上限被人类遥控器锁死了，快不起来。

#### 第 2 步：放手让它自己跑，全程录下来
干脆让小脑自己上真机跑一整批任务，把过程全存进录像池。
- **人类偷懒了，只干两件极轻的活**：
  1. 这一杯最后是**成了**还是**砸了**；
  2. 快砸的时候人类用手柄**救一把**（系统自动记下这一段是救场）。
- 同时系统像打车计价器一样，**每走 1 帧就记一笔时间成本**（一共 1000 帧就记 1000 笔账）。

#### 第 3 步：拿录像回放，“上帝视角”教裁判 $V$ 打分
为什么刚才不敢打分？因为干活的当下谁也不知道后面会不会砸。  
现在录像已经跑完了，可以开**上帝视角**：
- 比如这杯一共 1000 帧做成，那倒推回去，第 620 帧的时候其实还剩 380 步；
- 于是把第 620 帧的画面拿给裁判 $V$ 看（不告诉它后面发生了啥），考它一道填空题：**把进度条 $[-1, 0]$ 切成 201 格，你猜这帧画面落在哪一格？**
- 这么拿海量录像训练完，裁判 $V$ 就练成了“只看一眼单帧画面，就能看出局面好坏、还差几步”的火眼金睛。

#### 第 4 步：算总账，把“快稳动作”和“磨蹭翻车”劈开
有了会打分的裁判 $V$，就可以回头批改刚才录像里的每 1 秒钟（50 帧）干得值不值：
- **看进展**：对比“这 1 秒后”和“这 1 秒前”裁判打的分，看离成功近了多少；
- **算成本**：把这 1 秒里的 50 笔时间账（或者砸杯大罚金）全加起来；
- **一加一减**：
  - 推进很明显，扣掉时间还大赚 $\rightarrow$ 贴上 **`I = 1`（👍 好动作）**；
  - 原地磨蹭半天没怎么推进，或者把杯子碰倒了 $\rightarrow$ 贴上 **`I = 0`（👎 错题）**。
  *(注：人类用手柄救场的片段，直接强制算 👍。)*

#### 第 5 步：关门重训（关键：红叉护脑、错题留着）
真机停下来，拿着贴好 👍 和 👎 的录像在后台重训。这里有两个最巧的设计：
1. **为什么有个红叉挡着不往回传？**  
   因为“眼睛和常识（大脑）”本来就没毛病，笨的是“手脚太慢、遇歪不会躲（小脑）”。红叉的意思就是：**只许更新小脑的肌肉记忆，不许把大脑改乱了。**
2. **为什么不直接把 `I = 0` 的坏数据删掉？**  
   - 如果好坏混在一起直接学：模型会学出“不快不慢的平庸动作”，还是会磨蹭；  
   - 如果直接删掉 `I = 0`：小脑一辈子没见过“杯子快歪了会怎么翻车”，真机稍微偏一点还是撞；  
   - 所以留着 `I = 0` 当**错题回收桶**，让小脑同时记住“什么是好套路（`I = 1`）”和“什么是坑（`I = 0`）”。

#### 第 6 步：锁死 `I = 1` 上场干活，越干越快
练完重新上真机！
- 把条件拨片**死死锁在 `I = 1`**（永远只要求它做高分动作，并刻意避开 `I = 0` 那些磨蹭套路）；
- 这时候**裁判 $V$ 可以直接下班**，真机运行时完全不用它，没有任何额外延迟；
- 结果是：**干活速度翻倍以上（2.2x+），成功率飙到 90%+**；而且它新跑出来的录像，又可以存回第 2 步的录像池，循环升级下一版模型。

---

### 如果你还是卡在某个地方，最有可能是这 3 个之一：
1. **“201 档、1000 帧、50 帧总是搞混”** $\rightarrow$ 它们分别是：进度条刻度份数（201）、整段录像长度（1000）、评估一小段动作的窗口（50 帧 = 1 秒）。
2. **“第 4 步那一堆加权平均公式到底在算啥”** $\rightarrow$ 其实就是为了把裁判“有 30% 可能砸杯、70% 可能做成”的犹豫，折算成一个综合分数。
3. **“为什么重训要 `I=0`，上机却不用”** $\rightarrow$ 就像考前复习既看“满分范文”也看“错题本”，上考场只按“满分范文”答题。

你可以直接告诉我**上面哪一步 / 哪句话没绕过来**，我单独把那一点用最直观的例子给你拆开讲。

## 第 18 轮 · 提问 · 2026-12-26 19:38:36

这个怎么算的呢

![msg38_1_be852d17.png](attachments/msg38_1_be852d17.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 19:38:36 → 2026-12-26 19:45:21 · aborted

### 回答 · gemini-4-hydrogen · 2026-12-26 19:45:19 → 2026-12-26 19:45:48

截图里这个框看着有两个式子，其实**用的是完全一样的算法，只不过算了两次**：

- 第 1 次：给录像里的 **第 $t$ 帧** 算一个进度分 $V(\mathbf{o}_t, \ell)$；
- 第 2 次：给 **1 秒后（第 $t+50$ 帧）** 算一个进度分 $V(\mathbf{o}_{t+50}, \ell)$。

之所以隔 **50 帧**，是因为机械臂控制频率是 $50\,\text{Hz}$，也就是 $1$ 秒钟正好拍 $50$ 帧。

---

### 一、单次是怎么算出来的？（3 步搞定）

假设现在抽查录像里的第 $t=500$ 帧：

#### 第 1 步：把这一帧的“现场照片”喂给裁判 $V$
从录像里取出第 $500$ 帧的 $\mathbf{o}_{500}$（$3$ 路相机画面 + 机械臂关节/夹爪读数）和任务指令 $\ell$（比如 `"make coffee"`），喂给第 3 步训好的裁判模型 $V$（670M）。

#### 第 2 步：裁判给出 201 个格子的概率票
裁判不会直接报一个数，而是把进度条 $[-1, 0]$ 切成 $201$ 格（编号 $b = 0, 1, \dots, 200$）：
- 每格代表一个固定分值：$v(b) = \dfrac{b}{200} - 1$（越接近 $0$ 越快做完，越接近 $-1$ 越远或越可能砸杯）；
- 裁判给每一格输出一个概率 $p_b$，所有格子的概率加起来等于 $1$。

#### 第 3 步：每格“概率 × 分值”全部加起来（加权平均）
$$V(\mathbf{o}_t, \ell) = \sum_{b=0}^{200} p_b \cdot \left(\frac{b}{200} - 1\right)$$

---

### 二、套一个具体数字，算两次给你看

继续用 $t = 500$（起点）和 $t+50 = 550$（$1$ 秒后）的例子：

#### 1. 算起点 $V(\mathbf{o}_{500}, \ell)$
把**第 $500$ 帧画面**喂给裁判，假设它觉得：
- 有 $20\%$ 的可能要砸杯（集中在 $b=20$ 格，刻度分值 $\frac{20}{200}-1 = -0.90$）
- 有 $80\%$ 的可能顺利做到一半（集中在 $b=120$ 格，刻度分值 $\frac{120}{200}-1 = -0.40$）

加权求和：
$$V(\mathbf{o}_{500}, \ell) = 0.20 \times (-0.90) + 0.80 \times (-0.40) = -0.180 - 0.320 = \mathbf{-0.500}$$
> 含义：综合风险后，第 $500$ 帧大约“还差 $500$ 步”做成。

#### 2. 算 1 秒后 $V(\mathbf{o}_{550}, \ell)$
把**第 $550$ 帧画面**再喂给**同一个裁判**（算法一模一样，只是画面换成了 $1$ 秒后的），这时机械臂把杯子扶正且靠近目标了，假设裁判觉得：
- 砸杯风险还是 $20\%$，但没那么严重（集中在 $b=40$ 格，分值 $\frac{40}{200}-1 = -0.80$）
- $80\%$ 的可能已经快做完了（集中在 $b=160$ 格，分值 $\frac{160}{200}-1 = -0.20$）

同样加权求和：
$$V(\mathbf{o}_{550}, \ell) = 0.20 \times (-0.80) + 0.80 \times (-0.20) = -0.160 - 0.160 = \mathbf{-0.320}$$
> 含义：$1$ 秒后，局面变成大约“只差 $320$ 步”做成。

---

### 三、为什么要把这两个数都算出来？

因为只有拿到“起点分”和“1 秒后的分”，下一步（4.3 步）才能做减法，看出这 $1$ 秒钟**到底往前推进了多少**：

$$\Delta V = V(\mathbf{o}_{550}, \ell) - V(\mathbf{o}_{500}, \ell) = (-0.320) - (-0.500) = \mathbf{+0.180}$$

相当于这 $1$ 秒让任务离成功近了 $180$ 步——然后再减去这 $1$ 秒花掉的 $50$ 步时间成本（$-0.050$），净赚 $+0.130$，就能判出这一秒是好动作了。

## 第 19 轮 · 提问 · 2026-12-27 14:07:10

pi0.6哪里使用强化学习了 https://yuxuan-leo.github.io/tmp/chat-archive/#/u/peiyuan-fan/c/pi06-step2-chat/r/24   https://yuxuan-leo.github.io/nano-coding/huawei-nav-preference/pi-star-0.6.html 可以参考这两部分 然后给我画图

### 回答 · gemini-4-hydrogen · 2026-12-27 14:07:10 → 2026-12-27 14:09:08

先看**宏观位置**：在 $\pi^*_{0.6}$ 的整条训练链路里，强化学习（**RECAP**）并不是只用在一处，而是用在了**“通用预训练”**和**“真机上线后的闭环迭代”**两个阶段（中间的下游示范微调仍是纯模仿学习，不用 RL）。

<show_widget>
<title>pi06_where_rl_lifecycle</title>
<loading_messages>["正在绘制 π*0.6 生命周期图", "正在标注强化学习所处阶段"]</loading_messages>
<widget_code>
<svg width="100%" viewBox="0 0 680 444" role="img">
  <title>π*0.6 全生命周期中强化学习的使用阶段</title>
  <desc>展示离线RL预训练、非RL的人类示范微调，以及真机部署后的RECAP强化学习迭代闭环</desc>

  <text class="th" x="340" y="24" text-anchor="middle" dominant-baseline="central">π*0.6 全生命周期：强化学习 (RECAP) 用在哪里？</text>

  <g class="c-gray">
    <rect x="40" y="50" width="200" height="64" rx="8"/>
    <text class="th" x="140" y="72" text-anchor="middle" dominant-baseline="central">多源预训练数据</text>
    <text class="ts" x="140" y="94" text-anchor="middle" dominant-baseline="central">多平台轨迹 + 网络图文</text>
  </g>

  <line class="arr" x1="240" y1="82" x2="276" y2="82" marker-end="url(#arrow)"/>

  <g class="c-teal">
    <rect x="280" y="50" width="360" height="64" rx="8"/>
    <text class="th" x="460" y="72" text-anchor="middle" dominant-baseline="central">阶段 1：离线 RL 预训练 → 通用底模 π*0.6</text>
    <text class="ts" x="460" y="94" text-anchor="middle" dominant-baseline="central">先算回报与价值 V，首次引入优势条件 I</text>
  </g>

  <line class="arr" x1="460" y1="114" x2="460" y2="152" marker-end="url(#arrow)"/>

  <g class="c-gray">
    <rect x="40" y="156" width="200" height="56" rx="8"/>
    <text class="th" x="140" y="175" text-anchor="middle" dominant-baseline="central">下游人类示范数据</text>
    <text class="ts" x="140" y="194" text-anchor="middle" dominant-baseline="central">专家遥操作演示轨迹</text>
  </g>

  <line class="arr" x1="240" y1="184" x2="276" y2="184" marker-end="url(#arrow)"/>

  <g class="c-gray">
    <rect x="280" y="156" width="360" height="56" rx="8"/>
    <text class="th" x="460" y="175" text-anchor="middle" dominant-baseline="central">阶段 2：人类示范微调（纯模仿，非 RL）</text>
    <text class="ts" x="460" y="194" text-anchor="middle" dominant-baseline="central">适配折衣 / 装盒 / 做咖啡等具体任务</text>
  </g>

  <line class="arr" x1="460" y1="212" x2="460" y2="250" marker-end="url(#arrow)"/>

  <g class="c-teal">
    <rect x="40" y="254" width="600" height="138" rx="16"/>
    <text class="th" x="60" y="276" dominant-baseline="central">阶段 3：真机部署后 RECAP 强化学习闭环（多轮真机迭代）</text>
  </g>

  <g class="c-gray">
    <rect x="60" y="296" width="168" height="72" rx="8"/>
    <text class="th" x="144" y="320" text-anchor="middle" dominant-baseline="central">① 采集经验与奖励</text>
    <text class="ts" x="144" y="344" text-anchor="middle" dominant-baseline="central">自主跑批 + 救场 + 记 r</text>
  </g>

  <line class="arr" x1="228" y1="332" x2="252" y2="332" marker-end="url(#arrow)"/>

  <g class="c-amber">
    <rect x="256" y="296" width="168" height="72" rx="8"/>
    <text class="th" x="340" y="320" text-anchor="middle" dominant-baseline="central">② 训练价值函数 V</text>
    <text class="ts" x="340" y="344" text-anchor="middle" dominant-baseline="central">倒推回报 · 201 档交叉熵</text>
  </g>

  <line class="arr" x1="424" y1="332" x2="448" y2="332" marker-end="url(#arrow)"/>

  <g class="c-purple">
    <rect x="452" y="296" width="168" height="72" rx="8"/>
    <text class="th" x="536" y="320" text-anchor="middle" dominant-baseline="central">③ 优势条件化重训</text>
    <text class="ts" x="536" y="344" text-anchor="middle" dominant-baseline="central">算 A 贴 I → 重训小脑</text>
  </g>

  <rect x="40" y="408" width="12" height="12" rx="2" fill="var(--c-teal)"/>
  <text class="ts" x="58" y="414" dominant-baseline="central">使用强化学习 (RECAP)</text>
  <rect x="215" y="408" width="12" height="12" rx="2" fill="var(--c-amber)"/>
  <text class="ts" x="233" y="414" dominant-baseline="central">价值评估 (Critic V)</text>
  <rect x="375" y="408" width="12" height="12" rx="2" fill="var(--c-purple)"/>
  <text class="ts" x="393" y="414" dominant-baseline="central">优势条件化策略更新</text>
  <rect x="540" y="408" width="12" height="12" rx="2" fill="var(--c-gray)"/>
  <text class="ts" x="558" y="414" dominant-baseline="central">非 RL / 数据输入</text>
</svg>
</widget_code>
</show_widget>

再看**微观机制**：很多同学会疑惑“$\pi^*_{0.6}$ 明明是用类似监督学习的交叉熵和 Flow Matching 损失在训，**到底哪里算强化学习？**”。下面这张交互图把两份资料串起来，分成三个视角拆解：

<show_widget>
<title>pi06_rl_anatomy_interactive</title>
<loading_messages>["正在拆解 RECAP 强化学习三要素", "正在关联裁判 V 的 4 步计算过程"]</loading_messages>
<widget_code>
<h2 class="sr-only">π*0.6 强化学习机制拆解：与传统 RL 对比、裁判 V 分布评估及优势条件化策略改进</h2>
<style>
.rla{font-family:var(--font-sans);color:var(--text-primary);font-size:13px;line-height:1.5}
.rla *{box-sizing:border-box}
.rla-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px}
.rla-tabs button,.rla-pills button{font-family:var(--font-sans);font-size:12px;padding:7px 9px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface-1);color:var(--text-primary);cursor:pointer;font-weight:400}
.rla-tabs button.on,.rla-pills button.on{background:var(--text-primary);color:var(--surface-0);border-color:var(--text-primary);font-weight:500}
.rla-eq{padding:9px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-1);margin-bottom:10px;overflow-x:auto}
.rla math{font-family:"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif;font-size:13.5px}
.rla-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;font-size:12px;color:var(--text-secondary)}
.rla-pills{display:flex;gap:6px;flex-wrap:wrap}
.rla-slider{display:flex;gap:8px;align-items:center;flex:1;min-width:220px}
.rla-slider input{flex:1;min-width:110px;accent-color:var(--accent)}
.rla-box{border:1px solid var(--border);border-radius:10px;background:var(--surface-1);padding:6px}
.rla-box svg{display:block;width:100%;height:auto}
.rla-box .th{font:500 13px var(--font-sans);fill:var(--text-primary)}
.rla-box .t{font:400 12px var(--font-sans);fill:var(--text-primary)}
.rla-box .ts{font:400 11px var(--font-sans);fill:var(--text-secondary)}
.rla-box .m{font-family:"Cambria Math","STIX Two Math",Georgia,serif;font-style:italic}
.rla-box .mb{font-family:"Cambria Math","STIX Two Math",Georgia,serif;font-weight:700}
@media(max-width:600px){.rla-tabs{grid-template-columns:1fr}.rla math{font-size:12px}}
</style>
<div class="rla" id="rlaRoot">
  <div class="rla-tabs" id="rlaTabs">
    <button class="on" data-tab="0">1. 哪里算 RL（对比 PPO）</button>
    <button data-tab="1">2. RL 零件 ①：价值模型 V</button>
    <button data-tab="2">3. RL 零件 ②：优势条件更新 π</button>
  </div>
  <div class="rla-eq" id="rlaEq">
    <math display="block">
      <mtext>RL 骨架：</mtext>
      <msub><mi>r</mi><mi>t</mi></msub><mo>→</mo><msub><mi>V</mi><mi>φ</mi></msub><mo>(</mo><msub><mi mathvariant="bold">o</mi><mi>t</mi></msub><mo>,</mo><mi>ℓ</mi><mo>)</mo><mo>→</mo><msub><mi>A</mi><mi>t</mi></msub><mo>→</mo><msub><mi>I</mi><mi>t</mi></msub><mo>=</mo><mi>𝟙</mi><mo>(</mo><msub><mi>A</mi><mi>t</mi></msub><mo>&gt;</mo><msub><mi>ε</mi><mi>ℓ</mi></msub><mo>)</mo>
      <mspace width="1.2em"/>
      <mtext>策略拟合：</mtext>
      <munder><mi mathvariant="normal">min</mi><mi>θ</mi></munder><mspace width="0.2em"/><mi>𝔼</mi><mo>[</mo><msup><mrow><mo>‖</mo><msub><mi mathvariant="bold">v</mi><mi>θ</mi></msub><mo>(</mo><msubsup><mi mathvariant="bold">a</mi><mi>t</mi><mi>τ</mi></msubsup><mo>∣</mo><msub><mi mathvariant="bold">o</mi><mi>t</mi></msub><mo>,</mo><mi>ℓ</mi><mo>,</mo><msub><mi>I</mi><mi>t</mi></msub><mo>)</mo><mo>−</mo><msub><mi mathvariant="bold">u</mi><mi>t</mi></msub><mo>‖</mo></mrow><mn>2</mn></msup><mo>]</mo>
    </math>
  </div>
  <div class="rla-bar" id="rlaBar"></div>
  <div class="rla-box" id="rlaStage"></div>
</div>
<script>
(function(){
  var tab = 0, k = 722, isFail = false;
  var tabsEl = document.getElementById('rlaTabs');
  var eqEl = document.getElementById('rlaEq');
  var barEl = document.getElementById('rlaBar');
  var stageEl = document.getElementById('rlaStage');

  function sv(sym, sub, sup){
    var o = '<tspan class="m">' + sym + '</tspan>';
    if (sub) o += '<tspan class="m" dy="3" font-size="9">' + sub + '</tspan><tspan dy="-3" font-size="11">&#8203;</tspan>';
    if (sup) o += '<tspan class="m" dy="-4" font-size="9">' + sup + '</tspan><tspan dy="4" font-size="11">&#8203;</tspan>';
    return o;
  }
  function svb(sym, sub){
    var o = '<tspan class="mb">' + sym + '</tspan>';
    if (sub) o += '<tspan class="m" dy="3" font-size="9">' + sub + '</tspan><tspan dy="-3" font-size="11">&#8203;</tspan>';
    return o;
  }

  var EQS = [
    '<math display="block"><mtext>RL 核心：</mtext><msub><mi>r</mi><mi>t</mi></msub><mo>→</mo><msub><mi>V</mi><mi>φ</mi></msub><mo>(</mo><msub><mi mathvariant="bold">o</mi><mi>t</mi></msub><mo>,</mo><mi>ℓ</mi><mo>)</mo><mo>→</mo><msub><mi>A</mi><mi>t</mi></msub><mo>→</mo><msub><mi>I</mi><mi>t</mi></msub><mo>=</mo><mi>𝟙</mi><mo>(</mo><msub><mi>A</mi><mi>t</mi></msub><mo>&gt;</mo><msub><mi>ε</mi><mi>ℓ</mi></msub><mo>)</mo><mspace width="1.2em"/><mtext>策略更新：</mtext><munder><mi mathvariant="normal">min</mi><mi>θ</mi></munder><mspace width="0.2em"/><mi>𝔼</mi><mo>[</mo><msup><mrow><mo>‖</mo><msub><mi mathvariant="bold">v</mi><mi>θ</mi></msub><mo>(</mo><msubsup><mi mathvariant="bold">a</mi><mi>t</mi><mi>τ</mi></msubsup><mo>∣</mo><msub><mi mathvariant="bold">o</mi><mi>t</mi></msub><mo>,</mo><mi>ℓ</mi><mo>,</mo><msub><mi>I</mi><mi>t</mi></msub><mo>)</mo><mo>−</mo><msub><mi mathvariant="bold">u</mi><mi>t</mi></msub><mo>‖</mo></mrow><mn>2</mn></msup><mo>]</mo></math>',
    '<math display="block"><msub><mi>R</mi><mi>k</mi></msub><mo>(</mo><mi>τ</mi><mo>)</mo><mo>=</mo><munderover><mo>∑</mo><mrow><mi>t</mi><mo>=</mo><mi>k</mi></mrow><mi>T</mi></munderover><msub><mi>r</mi><mi>t</mi></msub><mo>,</mo><mspace width="0.9em"/><msubsup><mi>b</mi><mi>k</mi><mo>*</mo></msubsup><mo>=</mo><mi mathvariant="normal">round</mi><mo>(</mo><mo>(</mo><mi mathvariant="normal">clip</mi><mo>(</mo><mfrac><mrow><msub><mi>R</mi><mi>k</mi></msub></mrow><mrow><msub><mi>T</mi><mi mathvariant="normal">max</mi></msub></mrow></mfrac><mo>,</mo><mo>−</mo><mn>1</mn><mo>,</mo><mn>0</mn><mo>)</mo><mo>+</mo><mn>1</mn><mo>)</mo><mo>×</mo><mn>200</mn><mo>)</mo><mo>,</mo><mspace width="0.9em"/><mi>H</mi><mo>=</mo><mo>−</mo><mi mathvariant="normal">ln</mi><msub><mi>p</mi><mi>φ</mi></msub><mo>(</mo><mi>V</mi><mo>=</mo><msubsup><mi>b</mi><mi>k</mi><mo>*</mo></msubsup><mo>∣</mo><msub><mi mathvariant="bold">o</mi><mi>k</mi></msub><mo>,</mo><mi>ℓ</mi><mo>)</mo></math>',
    '<math display="block"><msub><mi>A</mi><mi>t</mi></msub><mo>=</mo><munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mi>t</mi></mrow><mrow><mi>t</mi><mo>+</mo><mn>49</mn></mrow></munderover><msub><mi>r</mi><mi>k</mi></msub><mo>+</mo><msup><mi>V</mi><mrow><msub><mi>π</mi><mi mathvariant="normal">ref</mi></msub></mrow></msup><mo>(</mo><msub><mi mathvariant="bold">o</mi><mrow><mi>t</mi><mo>+</mo><mn>50</mn></mrow></msub><mo>,</mo><mi>ℓ</mi><mo>)</mo><mo>−</mo><msup><mi>V</mi><mrow><msub><mi>π</mi><mi mathvariant="normal">ref</mi></msub></mrow></msup><mo>(</mo><msub><mi mathvariant="bold">o</mi><mi>t</mi></msub><mo>,</mo><mi>ℓ</mi><mo>)</mo><mo>,</mo><mspace width="0.9em"/><msub><mover><mi mathvariant="bold">v</mi><mo>~</mo></mover><mi>t</mi></msub><mo>=</mo><msub><mi mathvariant="bold">v</mi><mi>θ</mi></msub><mo>(</mo><mi>I</mi><mo>=</mo><mn>1</mn><mo>)</mo><mo>+</mo><mi>β</mi><mo>(</mo><msub><mi mathvariant="bold">v</mi><mi>θ</mi></msub><mo>(</mo><mi>I</mi><mo>=</mo><mn>1</mn><mo>)</mo><mo>−</mo><msub><mi mathvariant="bold">v</mi><mi>θ</mi></msub><mo>(</mo><mi>I</mi><mo>=</mo><mn>0</mn><mo>)</mo><mo>)</mo></math>'
  ];

  function renderBar(){
    if (tab === 0) {
      barEl.innerHTML = '<span>对比四个环节：绿色框才是 RL 机制所在，紫框用“条件监督回归”替代了传统策略梯度</span>';
    } else if (tab === 1) {
      barEl.innerHTML =
        '<div class="rla-pills">' +
        '<button data-fail="0"' + (!isFail ? ' class="on"' : '') + '>成功录像 (T=1000)</button>' +
        '<button data-fail="1"' + (isFail ? ' class="on"' : '') + '>失败录像 (T=800, 罚700)</button>' +
        '</div>' +
        '<label class="rla-slider"><span>抽帧 ' + '<math display="inline"><mi>k</mi></math>：' + '</span>' +
        '<input id="rlaK" type="range" min="100" max="' + (isFail ? 750 : 950) + '" step="2" value="' + k + '">' +
        '<b style="color:var(--text-primary);font-weight:500"><math display="inline"><mi>k</mi><mo>=</mo><mn>' + k + '</mn></math></b></label>';
    } else {
      barEl.innerHTML = '<span>价值函数 ' + '<math display="inline"><msub><mi>V</mi><mi>φ</mi></msub></math>' + ' 评估完局面后，优势 ' + '<math display="inline"><msub><mi>A</mi><mi>t</mi></msub></math>' + ' 变成开关 ' + '<math display="inline"><msub><mi>I</mi><mi>t</mi></msub></math>' + ' 驱动策略改进</span>';
    }
  }

  function renderStage(){
    var s = '';
    if (tab === 0) {
      s += '<svg viewBox="0 0 680 286" role="img"><title>传统RL与RECAP的四环节对比</title><desc>展示奖励、价值估计、优势提取和策略更新在传统RL和pi*0.6中的对应关系</desc>';
      s += '<text class="th" x="108" y="24" text-anchor="middle">RL 核心要素</text>';
      s += '<text class="th" x="300" y="24" text-anchor="middle">传统在线 RL（如 PPO）</text>';
      s += '<text class="th" x="534" y="24" text-anchor="middle">π*0.6 的 RECAP</text>';
      s += '<line x1="20" y1="38" x2="660" y2="38" stroke="var(--border-strong)"/>';

      var rows = [
        ['1. 奖励反馈', 'env 即时给 r_t（线上）', '真机稀疏成败 + 每帧 −1 + 救场', 'var(--bg-success)', 'var(--c-green)', 'RL 环节'],
        ['2. 价值 Critic', 'TD / GAE 学 V(s)', '670M VLM 倒推回报 201 档分布', 'var(--bg-warning)', 'var(--c-amber)', 'RL 环节'],
        ['3. 优势评估', '连续实数 A_t 加权梯度', 'N 步 A_t → 阈值二值化为 I_t∈{0,1}', 'var(--bg-warning)', 'var(--c-amber)', 'RL 环节'],
        ['4. 策略更新', '策略梯度 ∇ log π · A_t', '条件 Flow Matching + 部署 CFG', 'var(--bg-accent)', 'var(--c-purple)', '替代 PG']
      ];
      for (var i = 0; i < rows.length; i++){
        var y = 48 + i * 58;
        s += '<rect x="20" y="' + y + '" width="166" height="46" rx="8" fill="var(--surface-0)" stroke="var(--border)"/>';
        s += '<text class="th" x="103" y="' + (y + 23) + '" text-anchor="middle" dominant-baseline="central">' + rows[i][0] + '</text>';

        s += '<rect x="198" y="' + y + '" width="204" height="46" rx="8" fill="var(--surface-0)" stroke="var(--border)"/>';
        s += '<text class="t" x="300" y="' + (y + 23) + '" text-anchor="middle" dominant-baseline="central">' + rows[i][1] + '</text>';

        s += '<rect x="414" y="' + y + '" width="246" height="46" rx="8" fill="' + rows[i][3] + '" stroke="' + rows[i][4] + '"/>';
        s += '<text class="t" x="537" y="' + (y + 23) + '" text-anchor="middle" dominant-baseline="central">' + rows[i][2] + '</text>';
      }
      s += '</svg>';
    } else if (tab === 1) {
      var T = isFail ? 800 : 1000, Cfail = 700, Tmax = 1000;
      var rem = T - k;
      var Rk = isFail ? (-rem - Cfail) : (-rem);
      var Rnorm = Math.max(-1, Math.min(0, Rk / Tmax));
      var bstar = Math.round((Rnorm + 1) * 200);
      var vb = bstar / 200 - 1;
      var predB = isFail ? 130 : 92;

      s += '<svg viewBox="0 0 680 284" role="img"><title>裁判V的四步强化学习价值评估训练</title><desc>从第k步回报计算、信息隔离输入、201档Softmax概率到交叉熵只更新裁判参数</desc>';

      s += '<rect x="18" y="14" width="312" height="114" rx="10" fill="var(--surface-0)" stroke="var(--c-amber)"/>';
      s += '<text class="th" x="32" y="34">第 1 步 · 完整轨迹算 MC 回报标签</text>';
      s += '<text class="t" x="32" y="58">总长 ' + sv('T') + '=' + T + '，抽 ' + sv('k') + '=' + k + ' → 剩余 ' + rem + ' 步</text>';
      s += '<text class="t" x="32" y="80">' + sv('R','k') + ' = ' + Rk + ' → 归一化 ' + Rnorm.toFixed(3) + '</text>';
      s += '<text class="t" x="32" y="104" fill="var(--c-amber)">答案档 ' + sv('b','','*') + ' = ' + bstar + '（' + vb.toFixed(2) + '），锁进后台</text>';

      s += '<line x1="330" y1="71" x2="356" y2="71" stroke="var(--text-secondary)" stroke-width="1.5"/>';
      s += '<polygon points="351,67 359,71 351,75" fill="var(--text-secondary)"/>';

      s += '<rect x="360" y="14" width="302" height="114" rx="10" fill="var(--surface-0)" stroke="var(--c-blue)"/>';
      s += '<text class="th" x="374" y="34">第 2 步 · 闭卷隔离墙（给 V 的输入）</text>';
      s += '<text class="t" x="374" y="58">放行：(' + svb('o','k') + ', ' + sv('ℓ') + ') = 3 路画面 + ' + svb('q','k') + ' + 指令</text>';
      s += '<text class="ts" x="374" y="82" fill="var(--c-red)">遮蔽：历史 0..' + (k-1) + '、未来 ' + (k+1) + '..' + T + '</text>';
      s += '<text class="ts" x="374" y="104" fill="var(--c-red)">遮蔽：帧号 ' + sv('k') + ' 与答案 ' + sv('b','','*') + '=' + bstar + '</text>';

      s += '<line x1="511" y1="128" x2="511" y2="152" stroke="var(--text-secondary)" stroke-width="1.5"/>';
      s += '<polygon points="507,147 515,147 511,155" fill="var(--text-secondary)"/>';

      s += '<rect x="18" y="156" width="312" height="114" rx="10" fill="var(--bg-warning)" stroke="var(--c-amber)"/>';
      s += '<text class="th" x="32" y="176">第 4 步 · 交叉熵只更新裁判参数 ' + sv('φ') + '</text>';
      s += '<text class="t" x="32" y="200">梯度 ' + sv('∂H/∂z','b') + ' = ' + sv('p','b') + ' − ' + sv('y','b') + ' 把猜偏峰拽向 ' + sv('b','','*') + '</text>';
      s += '<text class="t" x="32" y="224">' + sv('φ') + ' ← ' + sv('φ') + ' − ' + sv('η∇','φ') + sv('H') + '（学准当前进度估值）</text>';
      s += '<text class="ts" x="32" y="248">策略参数 ' + sv('θ') + ' 完全冻结，本步不改动作</text>';

      s += '<line x1="360" y1="213" x2="334" y2="213" stroke="var(--text-secondary)" stroke-width="1.5"/>';
      s += '<polygon points="339,209 331,213 339,217" fill="var(--text-secondary)"/>';

      s += '<rect x="360" y="156" width="302" height="114" rx="10" fill="var(--surface-0)" stroke="var(--c-teal)"/>';
      s += '<text class="th" x="374" y="176">第 3 步 · 670M V 输出 201 档概率分布</text>';
      s += '<line x1="378" y1="238" x2="644" y2="238" stroke="var(--border-strong)"/>';
      for (var i = 0; i <= 40; i++){
        var b = i * 5;
        var h = Math.round(42 * Math.exp(-0.5 * Math.pow((b - predB)/16, 2)) + 8 * Math.exp(-0.5 * Math.pow((b - bstar)/10, 2)));
        var col = Math.abs(b - bstar) <= 6 ? 'var(--c-amber)' : 'var(--c-blue)';
        s += '<rect x="' + (380 + i * 6.4).toFixed(1) + '" y="' + (238 - h) + '" width="4.5" height="' + h + '" fill="' + col + '" opacity="0.85"/>';
      }
      var tx = 382 + (bstar / 200) * 256;
      s += '<line x1="' + tx.toFixed(1) + '" y1="186" x2="' + tx.toFixed(1) + '" y2="242" stroke="var(--c-amber)" stroke-width="1.8" stroke-dasharray="3 2"/>';
      s += '<text class="ts" x="378" y="256">−1 (b=0)</text><text class="ts" x="644" y="256" text-anchor="end">0 (b=200)</text>';
      s += '</svg>';
    } else {
      s += '<svg viewBox="0 0 680 280" role="img"><title>从价值V到优势条件化策略改进</title><desc>从V算期望和优势A_t，阈值二值化为I_t，冻结大脑重训小脑，部署锁I=1与CFG，新轨迹回流继续RL</desc>';
      var boxes = [
        [20, 26, 148, 72, 'var(--bg-warning)', 'var(--c-amber)', '1. 算连续价值 V', '201 档加权求期望'],
        [188, 26, 148, 72, 'var(--bg-warning)', 'var(--c-amber)', '2. 算 N 步优势 A', '∑r_k + V(t+50) − V(t)'],
        [356, 26, 148, 72, 'var(--bg-accent)', 'var(--c-purple)', '3. 二值化开关 I_t', '好=1 · 救场=1 · 差=0'],
        [524, 26, 136, 72, 'var(--bg-accent)', 'var(--c-purple)', '4. 重训 860M 小脑', '红叉护 4B 大脑不改']
      ];
      for (var j = 0; j < boxes.length; j++){
        var b = boxes[j];
        s += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="8" fill="' + b[4] + '" stroke="' + b[5] + '"/>';
        s += '<text class="th" x="' + (b[0] + b[2]/2) + '" y="' + (b[1] + 26) + '" text-anchor="middle">' + b[6] + '</text>';
        s += '<text class="ts" x="' + (b[0] + b[2]/2) + '" y="' + (b[1] + 49) + '" text-anchor="middle">' + b[7] + '</text>';
        if (j < 3) {
          var ax = b[0] + b[2];
          s += '<line x1="' + ax + '" y1="62" x2="' + (ax + 16) + '" y2="62" stroke="var(--text-secondary)" stroke-width="1.5"/>';
          s += '<polygon points="' + (ax + 12) + ',58 ' + (ax + 20) + ',62 ' + (ax + 12) + ',66" fill="var(--text-secondary)"/>';
        }
      }

      s += '<line x1="592" y1="98" x2="592" y2="128" stroke="var(--text-secondary)" stroke-width="1.5"/>';
      s += '<polygon points="588,124 596,124 592,132" fill="var(--text-secondary)"/>';

      s += '<rect x="20" y="132" width="640" height="68" rx="10" fill="var(--bg-success)" stroke="var(--c-green)"/>';
      s += '<text class="th" x="340" y="156" text-anchor="middle">5. 部署期：拨片锁死 ' + sv('I') + ' = 1 + CFG 推离 ' + sv('I') + ' = 0（裁判 ' + sv('V') + ' 退场）</text>';
      s += '<text class="ts" x="340" y="180" text-anchor="middle">好坏数据都留着教小脑认清边界，上线只走高分路线 → 吞吐 2.2x+，失败率减半</text>';

      s += '<line x1="340" y1="200" x2="340" y2="224" stroke="var(--c-teal)" stroke-width="1.5"/>';
      s += '<polygon points="336,220 344,220 340,228" fill="var(--c-teal)"/>';

      s += '<rect x="20" y="228" width="640" height="40" rx="8" fill="var(--surface-0)" stroke="var(--c-teal)"/>';
      s += '<text class="t" x="340" y="248" text-anchor="middle" dominant-baseline="central">6. 新版策略真机再跑批 → 产生更优轨迹与稀疏奖励 → 回到步骤 1 更新裁判与策略（RL 飞轮）</text>';
      s += '</svg>';
    }
    stageEl.innerHTML = s;
  }

  function updateAll(){
    var bs = tabsEl.querySelectorAll('button[data-tab]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', Number(bs[i].getAttribute('data-tab')) === tab);
    eqEl.innerHTML = EQS[tab];
    renderBar();
    renderStage();
  }

  tabsEl.addEventListener('click', function(e){
    var b = e.target.closest('button[data-tab]');
    if (!b) return;
    tab = Number(b.getAttribute('data-tab'));
    updateAll();
  });

  barEl.addEventListener('click', function(e){
    var b = e.target.closest('button[data-fail]');
    if (!b) return;
    isFail = b.getAttribute('data-fail') === '1';
    if (isFail && k > 750) k = 410;
    if (!isFail && k < 200) k = 722;
    updateAll();
  });

  barEl.addEventListener('input', function(e){
    if (e.target && e.target.id === 'rlaK') {
      k = Number(e.target.value);
      var b = barEl.querySelector('b');
      if (b) b.innerHTML = '<math display="inline"><mi>k</mi><mo>=</mo><mn>' + k + '</mn></math>';
      renderStage();
    }
  });

  updateAll();
})();
</script>}

## 第 20 轮 · 提问 · 2026-12-27 14:09:41

![msg43_1_238aa7bf.png](attachments/msg43_1_238aa7bf.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 14:09:41 → 2026-12-27 14:10:52

上面两张图分别从**“在生命周期的哪个阶段用”**和**“算法内部哪几步算 RL”**给出了对照：

### 一、在全生命周期的哪两个阶段用了强化学习？
结合 [π*0.6 论文解读页](https://yuxuan-leo.github.io/nano-coding/huawei-nav-preference/pi-star-0.6.html)（第一张图）：
1. **阶段 1 · 多源数据离线 RL 预训练（得到通用底模 $\pi^*_{0.6}$）**：先在跨平台机器人轨迹上用价值函数和优势条件化做离线 RL 预训练，让通用底模具备“区分动作好坏”的条件开关 $I_t$。
2. **阶段 2 · 下游人类示范微调（不是 RL）**：用专家遥操作示范对特定任务（折衣、装盒、做咖啡）做模仿学习微调打底。
3. **阶段 3 · 真机部署后的 RECAP 强化学习闭环（核心 RL 发力区）**：让模型上真机自主跑批采集经验、记录稀疏成败和人类手柄干预，多轮迭代“训练裁判 $V_\varphi$ → 算优势打标 $I_t$ → 重训小脑 → 重新部署”。

---

### 二、明明看起来像监督学习，到底哪里算强化学习？
可以点开第二张图上面的 3 个标签页看拆解（对照 [裁判模型 $V$ 训练推演记录](https://yuxuan-leo.github.io/tmp/chat-archive/#/u/peiyuan-fan/c/pi06-step2-chat/r/24)）：

1. **有明确的奖励信号 $r_t$（RL 的根）**：
   不是无差别的模仿，而是每走 1 帧记耗时成本（如 $-1$ / $-0.001$），成功终点记 $0$，失败终点记重罚 $-C_{\mathrm{fail}}$，并在人类手柄救场时给出正面修正信号。
2. **有独立的价值函数 Critic $V_\varphi(\mathbf{o}_k, \ell)$（第二张图 Tab 2）**：
   - 先拿跑完的完整录像算蒙特卡洛经验回报 $R_k(\tau)=\sum_{t=k}^T r_t$，归一化并离散成 201 档目标 $b_k^*$；
   - 再拉起隔离墙，遮掉历史帧、未来帧、步数编号 $k$ 和答案 $b_k^*$，只把单帧快照 $(\mathbf{o}_k, \ell)$ 喂给 670M 的裁判 $V_\varphi$，用交叉熵更新 $\varphi$（此步策略参数 $\theta$ 冻结）。
3. **有优势估计 $A_t$ 并驱动策略改进（第二张图 Tab 3）**：
   - 把 201 档概率加权求和得到连续价值 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\ell)$，再算 $N$ 步优势 $A_t = \sum_{k=t}^{t+49} r_k + V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50},\ell) - V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\ell)$，对比任务门槛 $\epsilon_\ell$ 得到二值开关 $I_t = \mathbb{1}(A_t > \epsilon_\ell)$；
   - **唯一和 PPO 这类在线 RL 不一样的地方**：它没有用 $\nabla_\theta \log \pi_\theta \cdot A_t$ 做策略梯度，而是把 $I_t \in \{0,1\}$ 当条件喂进 Flow Matching 做监督拟合（红叉护住 4B 大脑只改 860M 小脑），部署时再锁死 $I=1$ 并配合 CFG 推离 $I=0$ 的坏动作分布——用“**离线/半在线 RL 的价值评估 + 优势条件化监督更新**”完成了策略迭代改进。

本轮生成的交互图：

- [pi06_where_rl_lifecycle](widgets/18_pi06_where_rl_lifecycle.html)
- [pi06_rl_anatomy_interactive](widgets/19_pi06_rl_anatomy_interactive.html)

## 第 21 轮 · 提问 · 2026-12-27 14:16:24

import gymnasium as gym
import numpy as np
import torch
import torch.nn as nn
from torch.distributions import Categorical


# =========================
# 1. 超参数
# =========================
SEED = 42

TOTAL_TIMESTEPS = 200_000
ROLLOUT_STEPS = 2048       # 每次至少收集这么多步，再更新网络
UPDATE_EPOCHS = 10         # 每批数据重复训练几轮
MINIBATCH_SIZE = 256

GAMMA = 0.99               # 奖励折扣
GAE_LAMBDA = 0.95          # GAE 参数
CLIP_EPS = 0.2             # PPO 概率比裁剪范围

LR = 3e-4
VALUE_COEF = 0.5           # 价值损失权重
ENTROPY_COEF = 0.01        # 熵奖励权重，鼓励探索
MAX_GRAD_NORM = 0.5


# =========================
# 2. Actor-Critic 网络
# =========================
class ActorCritic(nn.Module):
    def __init__(self, obs_dim, action_dim):
        super().__init__()

        # Actor 和 Critic 使用独立网络，避免 Critic 梯度主导策略特征
        self.actor = nn.Sequential(
            nn.Linear(obs_dim, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
            nn.Linear(64, action_dim),
        )

        self.critic = nn.Sequential(
            nn.Linear(obs_dim, 64),
            nn.Tanh(),
            nn.Linear(64, 64),
            nn.Tanh(),
            nn.Linear(64, 1),
        )

        self._init_weights()

    def _init_weights(self):
        # 正交初始化有助于提升 PPO 训练稳定性
        for module in self.actor:
            if isinstance(module, nn.Linear):
                nn.init.orthogonal_(module.weight, gain=np.sqrt(2))
                nn.init.constant_(module.bias, 0.0)
        for module in self.critic:
            if isinstance(module, nn.Linear):
                nn.init.orthogonal_(module.weight, gain=np.sqrt(2))
                nn.init.constant_(module.bias, 0.0)

        # 输出层使用常规缩放：Actor 初始接近均匀分布，Critic 正常输出尺度
        nn.init.orthogonal_(self.actor[-1].weight, gain=0.01)
        nn.init.orthogonal_(self.critic[-1].weight, gain=1.0)

    def forward(self, obs):
        logits = self.actor(obs)
        values = self.critic(obs).squeeze(-1)
        return logits, values


@torch.no_grad()
def evaluate(model, device, episodes=5):
    """训练结束后，用贪心策略测试。"""
    eval_env = gym.make("CartPole-v1")
    scores = []

    for episode in range(episodes):
        obs, _ = eval_env.reset(seed=SEED + 100 + episode)
        episode_return = 0.0

        while True:
            obs_tensor = torch.as_tensor(
                obs, dtype=torch.float32, device=device
            ).unsqueeze(0)

            logits, _ = model(obs_tensor)
            action = logits.argmax(dim=-1).item()

            obs, reward, terminated, truncated, _ = eval_env.step(action)
            episode_return += reward

            if terminated or truncated:
                break

        scores.append(episode_return)

    eval_env.close()
    return scores


def main():
    np.random.seed(SEED)
    torch.manual_seed(SEED)

    # CartPole 很小，使用 CPU 即可
    device = torch.device("cpu")

    env = gym.make("CartPole-v1")
    obs_dim = env.observation_space.shape[0]
    action_dim = env.action_space.n

    model = ActorCritic(obs_dim, action_dim).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=LR)

    obs, _ = env.reset(seed=SEED)
    global_step = 0
    update = 0

    # 用实际收集的总步数控制训练终止，避免按固定更新次数导致步数大幅超出
    while global_step < TOTAL_TIMESTEPS:
        update += 1

        # =========================
        # 3. 用当前策略收集一批完整回合
        # =========================
        batch_obs = []
        batch_actions = []
        batch_old_log_probs = []
        batch_advantages = []
        batch_returns = []

        collected_steps = 0
        episode_returns = []

        while collected_steps < ROLLOUT_STEPS:
            ep_obs = []
            ep_actions = []
            ep_log_probs = []
            ep_rewards = []
            ep_values = []

            episode_return = 0.0

            while True:
                obs_tensor = torch.as_tensor(
                    obs, dtype=torch.float32, device=device
                ).unsqueeze(0)

                # 采样阶段不计算梯度
                with torch.no_grad():
                    logits, value = model(obs_tensor)
                    distribution = Categorical(logits=logits)

                    action = distribution.sample()
                    log_prob = distribution.log_prob(action)

                next_obs, reward, terminated, truncated, _ = env.step(
                    action.item()
                )

                ep_obs.append(obs)
                ep_actions.append(action.item())
                ep_log_probs.append(log_prob.item())
                ep_rewards.append(float(reward))
                ep_values.append(value.item())

                episode_return += reward
                global_step += 1
                obs = next_obs

                if terminated or truncated:
                    # 真正终止：终局之后没有价值
                    if terminated:
                        bootstrap_value = 0.0
                    else:
                        # 时间上限截断：用 V(最后状态) 估计后续价值
                        final_obs_tensor = torch.as_tensor(
                            next_obs, dtype=torch.float32, device=device
                        ).unsqueeze(0)

                        with torch.no_grad():
                            _, final_value = model(final_obs_tensor)

                        bootstrap_value = final_value.item()
                    break

            # =========================
            # 4. 为当前回合计算 GAE
            # =========================
            episode_length = len(ep_rewards)
            ep_advantages = np.zeros(episode_length, dtype=np.float32)
            gae = 0.0

            for t in reversed(range(episode_length)):
                if t == episode_length - 1:
                    next_value = bootstrap_value
                else:
                    next_value = ep_values[t + 1]

                # TD 误差：δ = r + γV(s') - V(s)
                delta = (
                    ep_rewards[t]
                    + GAMMA * next_value
                    - ep_values[t]
                )

                # GAE：把多步 TD 误差按 (γλ) 衰减累加
                gae = delta + GAMMA * GAE_LAMBDA * gae
                ep_advantages[t] = gae

            # Critic 的训练目标：A(s,a) + V(s)
            ep_values_array = np.asarray(ep_values, dtype=np.float32)
            ep_returns = ep_advantages + ep_values_array

            batch_obs.extend(ep_obs)
            batch_actions.extend(ep_actions)
            batch_old_log_probs.extend(ep_log_probs)
            batch_advantages.extend(ep_advantages.tolist())
            batch_returns.extend(ep_returns.tolist())

            collected_steps += episode_length
            episode_returns.append(episode_return)

            # 开始下一回合
            obs, _ = env.reset()

        # =========================
        # 5. 转成张量
        # =========================
        obs_tensor = torch.as_tensor(
            np.asarray(batch_obs), dtype=torch.float32, device=device
        )
        actions_tensor = torch.as_tensor(
            batch_actions, dtype=torch.long, device=device
        )

        # 采样时的 log π_old(a|s)，训练期间保持不变
        old_log_probs_tensor = torch.as_tensor(
            batch_old_log_probs, dtype=torch.float32, device=device
        )

        advantages_tensor = torch.as_tensor(
            batch_advantages, dtype=torch.float32, device=device
        )
        returns_tensor = torch.as_tensor(
            batch_returns, dtype=torch.float32, device=device
        )

        # 优势标准化，降低训练波动
        advantages_tensor = (
            advantages_tensor - advantages_tensor.mean()
        ) / (advantages_tensor.std() + 1e-8)

        # =========================
        # 6. PPO 多轮小批量更新
        # =========================
        batch_size = len(batch_obs)
        indices = np.arange(batch_size)

        for _ in range(UPDATE_EPOCHS):
            np.random.shuffle(indices)

            for start in range(0, batch_size, MINIBATCH_SIZE):
                mb_indices = indices[start:start + MINIBATCH_SIZE]
                mb_indices = torch.as_tensor(
                    mb_indices, dtype=torch.long, device=device
                )

                logits, values = model(obs_tensor[mb_indices])
                distribution = Categorical(logits=logits)

                new_log_probs = distribution.log_prob(
                    actions_tensor[mb_indices]
                )

                # r(θ) = π_new(a|s) / π_old(a|s)
                ratio = torch.exp(
                    new_log_probs - old_log_probs_tensor[mb_indices]
                )

                mb_advantages = advantages_tensor[mb_indices]

                # PPO-Clip 的两个候选目标
                surrogate_unclipped = ratio * mb_advantages
                surrogate_clipped = (
                    torch.clamp(
                        ratio,
                        1.0 - CLIP_EPS,
                        1.0 + CLIP_EPS,
                    )
                    * mb_advantages
                )

                # 取较小值，避免策略一次更新过大
                actor_loss = -torch.min(
                    surrogate_unclipped,
                    surrogate_clipped,
                ).mean()

                # Critic：拟合 GAE 得到的回报目标（乘 0.5 对齐常规 MSE 缩放）
                value_loss = 0.5 * (
                    returns_tensor[mb_indices] - values
                ).pow(2).mean()

                # 熵越大，动作分布越随机；减去熵即鼓励探索
                entropy = distribution.entropy().mean()

                loss = (
                    actor_loss
                    + VALUE_COEF * value_loss
                    - ENTROPY_COEF * entropy
                )

                optimizer.zero_grad()
                loss.backward()

                # 防止梯度过大
                nn.utils.clip_grad_norm_(
                    model.parameters(), MAX_GRAD_NORM
                )
                optimizer.step()

        print(
            f"更新 {update:03d} | "
            f"总步数 {global_step:7d}/{TOTAL_TIMESTEPS} | "
            f"回合数 {len(episode_returns):2d} | "
            f"平均回报 {np.mean(episode_returns):6.1f}"
        )

        # PPO 是 on-policy：旧数据用完即丢弃，下次重新采样

    env.close()

    test_scores = evaluate(model, device)
    print("贪心策略测试回报：", [round(score, 1) for score in test_scores]) 复现一下这个动图 然后讲讲sample具体展开 解释一下是什么 然后P2没看懂

![msg45_1_964cadfc.png](attachments/msg45_1_964cadfc.png)

![msg45_2_be0a1bab.png](attachments/msg45_2_be0a1bab.png)

![msg45_3_8c661ad5.png](attachments/msg45_3_8c661ad5.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 14:16:24 → 2026-12-27 14:18:13

上面已经先把完整版 **PPO Visual Runtime Debugger（5 个分块 × 3 帧同步源码高亮）** 复现出来了，并单独配了一张可互动“模拟掷骰子”的 **`sample() → step()` 展开图**。下面把你问的两个核心困惑彻底讲透：

---

### 一、先看截图 2：`sample() → step()` 具体展开是什么？

原图为了省空间把两个不同模块的函数简写在一个框里了，其实它们各管一摊：

1. **`distribution.sample()` 是“大脑按概率掷骰子选动作”**（属于 PyTorch，第 149–151 行）：
   - Actor 网络先吐出 2 个原始分数 `logits`（比如 `[+0.40, -0.20]`）；
   - `Categorical(logits=logits)` 会先做 Softmax 变成概率分布：左推 `0` 占 $64.6\%$，右推 `1` 占 $35.4\%$；
   - `.sample()` **按这个概率随机抽一个动作**（不是死板挑最大），同时算好 `log_prob = log π_old(a|s)` 存下来——这样策略才有机会探索，后面才知道哪些动作比平均好。
   *(对比测试函数 `evaluate()` 第 90 行：测试时不探索，直接 `logits.argmax()` 永远挑最高分动作。)*

2. **`env.step(action.item())` 是“环境真的推了一下小车，并返回结果”**（属于 Gymnasium 的 CartPole-v1，第 154 行）：
   - 把刚才抽到的整数动作 `0`（向左推）或 `1`（向右推）送进物理引擎；
   - 仿真推进 $0.02$ 秒，吐出 4 样东西：`next_obs`（新的车位置、速度、杆角度、角速度）、`reward`（杆没倒就是 `+1.0`）、`terminated`（杆倒了或出界）、`truncated`（坚持满 500 步时间到了）。

可以点上面第二张图里的 **「模拟一次 sample() 采样」**，直观看到概率条和落点怎么变成 `action` 再传给 `env.step()`。

---

### 二、再看截图 3（P2 没看懂）：`PPO-Clip 优化器` 那一盒到底在干嘛？

那个框把 `main()` 第 **6 步（第 245–305 行）** 的 4 件核心数学操作全缩在一起了，一行行翻译成白话就是：

1. **`10 Epochs × 256 MB`**（第 245–249 行）
   - 刚才在环境里攒了至少 `2048` 步录像（`batch_size >= 2048`）；
   - 现在把这批录像打乱顺序，切成每份 **`256` 条的小批量（Minibatch，简称 `MB`）**，整批数据来回反刍训练 **`10` 轮（Epochs）**。

2. **`L_actor - 0.01·H`**（第 264–291 行）
   - **`L_actor`（Actor 的 PPO-Clip 损失）**：比较新旧策略在同一个动作上的概率比 $r(\theta)=\frac{\pi_{\text{new}}(a|s)}{\pi_{\text{old}}(a|s)}$，用 `torch.clamp(ratio, 0.8, 1.2)` 卡死单步更新幅度（裁剪范围 `CLIP_EPS = 0.2`），防止策略一步改太猛崩溃；
   - **`- 0.01·H`（熵奖励 `ENTROPY_COEF = 0.01`）**：$H$ 是动作分布的香农熵——分布越均匀随机，$H$ 越大。总损失要**最小化**，所以减去 `0.01 * H` 就等于**奖励熵变大**，防止 Actor 过早变成 100% 死选同一个动作而不探索。

3. **`0.5 · L_critic (MSE)`**（第 285–292 行）
   - 代码里有两个 `0.5` 容易看晕：
     - `value_loss = 0.5 * (returns - values).pow(2).mean()`（第 286 行自带一个 `0.5`，对齐常规平方误差求导习惯）；
     - 总损失里又乘了一个 `VALUE_COEF = 0.5`（第 292 行），控制 Critic 损失的权重，避免它盖过 Actor 损失。
   - **它干的事**：让 Critic 的预测值 `values` 去逼近刚才 GAE 倒推算出来的真实目标 `returns = A + V(s)`。

4. **`clip_grad_norm_(0.5)`**（第 300 行）
   - 算完 `loss.backward()` 后、真正改权重 `optimizer.step()` 前的“安全阀”：如果所有参数的梯度总长度（L2 范数）超过了 `MAX_GRAD_NORM = 0.5`，就整体等比例缩回 `0.5`，防止某一步抽到极端数据把网络权重一下炸飞。

最后上下两条虚线箭头连回左边的 `Actor` 和 `Critic`：因为两个网络除了共享输入 `obs` 外各自独立，所以 `L_actor - 0.01·H` 的梯度只改 **Actor** 权重，`0.5·L_critic` 的梯度只改 **Critic** 权重——互不打架。

本轮生成的交互图：

- [ppo_sample_step_detail](widgets/20_ppo_sample_step_detail.html)
- [ppo_visual_runtime_debugger](widgets/21_ppo_visual_runtime_debugger.html)

## 第 22 轮 · 提问 · 2026-12-27 14:18:37

你给我补全一下main函数然后画一下流程

![msg47_1_d6c53538.png](attachments/msg47_1_d6c53538.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 14:18:37 → 2026-12-27 14:19:38

先用一张流程图把你截图里的 `PPO` 类和补全后的 `main()` 完整闭环串起来（重点标出了每个张量 `(B, L)` 的流向）：

<show_widget>
<title>ppo_seq_class_main_flow</title>
<loading_messages>["正在绘制序列 PPO 训练流程图"]</loading_messages>
<widget_code>
<svg width="100%" viewBox="0 0 680 676" role="img">
  <title>基于序列 PPO 类的 main() 完整训练流程</title>
  <desc>展示 Rollout 采样序列与掩码、GAE 倒序估计优势与回报、PPO 多轮循环重算概率和价值、以及掩码损失聚合更新的完整过程</desc>

  <text class="th" x="310" y="24" text-anchor="middle" dominant-baseline="central">基于截图 PPO 类的 main() 完整训练流程</text>

  <g class="c-gray">
    <rect x="40" y="46" width="540" height="116" rx="16"/>
    <text class="th" x="56" y="68" dominant-baseline="central">1. Rollout 采集序列经验（torch.no_grad）</text>
  </g>

  <g class="c-teal">
    <rect x="56" y="88" width="160" height="58" rx="8"/>
    <text class="th" x="136" y="107" text-anchor="middle" dominant-baseline="central">Actor 生成轨迹</text>
    <text class="ts" x="136" y="127" text-anchor="middle" dominant-baseline="central">old_probs, act_mask</text>
  </g>

  <g class="c-purple">
    <rect x="230" y="88" width="160" height="58" rx="8"/>
    <text class="th" x="310" y="107" text-anchor="middle" dominant-baseline="central">Critic 逐帧估值</text>
    <text class="ts" x="310" y="127" text-anchor="middle" dominant-baseline="central">values (B, L)</text>
  </g>

  <g class="c-amber">
    <rect x="404" y="88" width="160" height="58" rx="8"/>
    <text class="th" x="484" y="107" text-anchor="middle" dominant-baseline="central">环境 / Reward 模型</text>
    <text class="ts" x="484" y="127" text-anchor="middle" dominant-baseline="central">rewards (B, L)</text>
  </g>

  <line class="arr" x1="310" y1="162" x2="310" y2="194" marker-end="url(#arrow)"/>

  <g class="c-amber">
    <rect x="40" y="198" width="540" height="64" rx="8"/>
    <text class="th" x="310" y="219" text-anchor="middle" dominant-baseline="central">2. ppo.advantage_estimate(rewards, values)</text>
    <text class="ts" x="310" y="241" text-anchor="middle" dominant-baseline="central">从 i = L−1 倒序算 δ 与 GAE → advantages (B, L), returns (B, L)</text>
  </g>

  <line class="arr" x1="310" y1="262" x2="310" y2="294" marker-end="url(#arrow)"/>

  <g class="c-gray">
    <rect x="40" y="298" width="540" height="218" rx="16"/>
    <text class="th" x="56" y="320" dominant-baseline="central">3. PPO 多轮更新循环（for epoch in range(ppo_epochs)）</text>
  </g>

  <g class="c-teal">
    <rect x="110" y="338" width="400" height="52" rx="8"/>
    <text class="th" x="310" y="355" text-anchor="middle" dominant-baseline="central">Actor &amp; Critic 前向重算（建计算图）</text>
    <text class="ts" x="310" y="375" text-anchor="middle" dominant-baseline="central">输出 new_probs (B, L) 与 new_values (B, L)</text>
  </g>

  <path class="arr" d="M220 390 L220 407 L176 407 L176 420" marker-end="url(#arrow)"/>
  <path class="arr" d="M400 390 L400 407 L444 407 L444 420" marker-end="url(#arrow)"/>

  <g class="c-teal">
    <rect x="56" y="424" width="240" height="74" rx="8"/>
    <text class="th" x="176" y="443" text-anchor="middle" dominant-baseline="central">ppo.policy_loss(...)</text>
    <text class="ts" x="176" y="464" text-anchor="middle" dominant-baseline="central">ratio = exp(new_probs − old_probs)</text>
    <text class="ts" x="176" y="483" text-anchor="middle" dominant-baseline="central">Clip + mask_mean(loss, act_mask)</text>
  </g>

  <g class="c-purple">
    <rect x="324" y="424" width="240" height="74" rx="8"/>
    <text class="th" x="444" y="443" text-anchor="middle" dominant-baseline="central">ppo.value_loss(...)</text>
    <text class="ts" x="444" y="464" text-anchor="middle" dominant-baseline="central">loss = (new_values − returns)²</text>
    <text class="ts" x="444" y="483" text-anchor="middle" dominant-baseline="central">mask_mean(loss, act_mask)</text>
  </g>

  <path class="arr" d="M176 498 L176 534 L310 534 L310 552" marker-end="url(#arrow)"/>
  <path class="arr" d="M444 498 L444 534 L310 534"/>

  <g class="c-coral">
    <rect x="40" y="556" width="540" height="64" rx="8"/>
    <text class="th" x="310" y="577" text-anchor="middle" dominant-baseline="central">4. 聚合标量损失与梯度更新</text>
    <text class="ts" x="310" y="599" text-anchor="middle" dominant-baseline="central">loss = p_loss.mean() + vf_coef · v_loss.mean() → backward() → step()</text>
  </g>

  <path class="arr" d="M580 588 L612 588 L612 104 L584 104" stroke-dasharray="4 3" marker-end="url(#arrow)"/>
  <rect x="590" y="328" width="44" height="36" rx="4" fill="var(--surface-0)"/>
  <text class="ts" x="612" y="340" text-anchor="middle">下轮</text>
  <text class="ts" x="612" y="355" text-anchor="middle">采样</text>

  <rect x="40" y="640" width="12" height="12" rx="2" fill="var(--c-teal)"/>
  <text class="ts" x="58" y="646" dominant-baseline="central">Actor 与策略损失</text>
  <rect x="180" y="640" width="12" height="12" rx="2" fill="var(--c-purple)"/>
  <text class="ts" x="198" y="646" dominant-baseline="central">Critic 与价值损失</text>
  <rect x="320" y="640" width="12" height="12" rx="2" fill="var(--c-amber)"/>
  <text class="ts" x="338" y="646" dominant-baseline="central">奖励与 GAE 估计</text>
  <rect x="455" y="640" width="12" height="12" rx="2" fill="var(--c-coral)"/>
  <text class="ts" x="473" y="646" dominant-baseline="central">联合反向更新</text>
</svg>
</widget_code>
</show_widget>

你的截图这段 `PPO` 类是典型的**序列级 PPO（常见于 LLM-RLHF，张量形状为 `(batch_size, seq_len)`，并用 `act_mask` 屏蔽掉 Prompt 和 Padding 部分）**。下面是**直接可运行**的完整代码（原样保留了你的 `PPO` 类，并补全了可跑通的 `Actor`、`Critic`、序列 Rollout 采样以及 `main()` 训练主循环）：

```python title="ppo_seq_main.py"
import torch
from torch import nn
from torch.nn import functional as F
from torch.distributions import Categorical


class PPO:
    def __init__(self, clip=0.2, gamma=1, lam=0.95):
        self.clip = clip
        self.gamma = gamma
        self.lam = lam

    def mask_mean(self, loss, mask, dim=-1):
        return (loss * mask).sum(dim=dim) / mask.sum(dim=dim)

    def advantage_estimate(self, rewards, values):
        ''' GAE 广义优势估计
        '''
        seq_len = values.shape[1]
        advantages = torch.zeros_like(rewards)
        gae = 0
        for i in range(seq_len - 1, -1, -1):
            next_value = values[:, i + 1] if i < seq_len - 1 else 0.0
            delta = rewards[:, i] + self.gamma * next_value - values[:, i]
            gae = delta + self.lam * self.gamma * gae
            advantages[:, i] = gae
        returns = advantages + values
        return advantages, returns

    def policy_loss(self, new_probs, old_probs, advantages, act_mask):
        ratio = torch.exp(new_probs - old_probs)
        surr1 = ratio * advantages
        surr2 = torch.clamp(ratio, 1 - self.clip, 1 + self.clip) * advantages
        loss = -torch.min(surr1, surr2)
        return self.mask_mean(loss, act_mask)

    def value_loss(self, new_values, returns, act_mask):
        loss = (new_values - returns) ** 2
        return self.mask_mean(loss, act_mask)


class ToySeqActor(nn.Module):
    """序列策略网络（在 RLHF 中对应正在训练的 LLM）。"""
    def __init__(self, vocab_size=32, hidden_dim=64):
        super().__init__()
        self.emb = nn.Embedding(vocab_size, hidden_dim)
        self.rnn = nn.GRU(hidden_dim, hidden_dim, batch_first=True)
        self.lm_head = nn.Linear(hidden_dim, vocab_size)

    def forward(self, input_ids):
        h, _ = self.rnn(self.emb(input_ids))
        return self.lm_head(h)  # (B, seq_len, vocab_size)

    @torch.no_grad()
    def generate(self, prompts, resp_len, eos_id=2, pad_id=0):
        B, prompt_len = prompts.shape
        seq = prompts.clone()
        finished = torch.zeros(B, dtype=torch.bool, device=prompts.device)

        for _ in range(resp_len):
            logits = self.forward(seq)[:, -1, :]
            next_tok = Categorical(logits=logits).sample()
            next_tok = torch.where(finished, torch.full_like(next_tok, pad_id), next_tok)
            seq = torch.cat([seq, next_tok.unsqueeze(-1)], dim=-1)
            finished = finished | (next_tok == eos_id)

        # 对齐到“前 L-1 个状态预测第 1..L-1 个动作 token”
        actions = seq[:, 1:]
        act_mask = torch.zeros_like(actions, dtype=torch.float32)
        # Prompt 部分 (0 .. prompt_len-2) 置 0；Response 有效动作置 1（pad 置 0）
        act_mask[:, prompt_len - 1:] = (actions[:, prompt_len - 1:] != pad_id).float()
        return seq, act_mask


class ToySeqCritic(nn.Module):
    """序列价值网络（Critic，在 RLHF 中通常由 Reward Model 初始化）。"""
    def __init__(self, vocab_size=32, hidden_dim=64):
        super().__init__()
        self.emb = nn.Embedding(vocab_size, hidden_dim)
        self.rnn = nn.GRU(hidden_dim, hidden_dim, batch_first=True)
        self.v_head = nn.Linear(hidden_dim, 1)

    def forward(self, input_ids):
        h, _ = self.rnn(self.emb(input_ids))
        return self.v_head(h).squeeze(-1)  # (B, seq_len)


def gather_action_log_probs(logits, actions):
    """从 (B, L, vocab) 中取出实际生成动作对应的 log π(a_t | s_t)。"""
    log_probs = F.log_softmax(logits, dim=-1)
    return log_probs.gather(dim=-1, index=actions.unsqueeze(-1)).squeeze(-1)


@torch.no_grad()
def compute_rewards(actions, act_mask, old_log_probs, ref_log_probs, kl_coef=0.05):
    """构造每步奖励：每步 KL 惩罚 + 序列末尾的任务奖励（示例以生成特定 token 数得分）。"""
    kl_penalty = -kl_coef * (old_log_probs - ref_log_probs) * act_mask
    # 示例稀疏终局奖励：生成更多奇数值 token 得分更高
    seq_score = (((actions % 2) == 1).float() * act_mask).sum(dim=-1) / act_mask.sum(dim=-1).clamp(min=1)

    rewards = kl_penalty.clone()
    last_valid_idx = act_mask.long().cumsum(dim=-1).argmax(dim=-1)
    batch_idx = torch.arange(actions.size(0), device=actions.device)
    rewards[batch_idx, last_valid_idx] += seq_score
    return rewards, seq_score.mean().item()


def masked_whiten(advantages, mask, eps=1e-8):
    """只在有效动作位置 (act_mask=1) 上做优势标准化。"""
    cnt = mask.sum().clamp(min=1.0)
    mean = (advantages * mask).sum() / cnt
    var = (((advantages - mean) ** 2) * mask).sum() / cnt
    return (advantages - mean) / torch.sqrt(var + eps)


def main():
    torch.manual_seed(42)
    device = torch.device("cpu")

    vocab_size = 32
    batch_size = 8
    prompt_len = 4
    resp_len = 8
    num_steps = 20
    ppo_epochs = 4
    vf_coef = 0.5

    actor = ToySeqActor(vocab_size=vocab_size).to(device)
    critic = ToySeqCritic(vocab_size=vocab_size).to(device)

    # 冻结参考模型 (Ref Model)，用于算 KL 惩罚防止语言能力崩坏
    ref_actor = ToySeqActor(vocab_size=vocab_size).to(device)
    ref_actor.load_state_dict(actor.state_dict())
    ref_actor.eval()
    for p in ref_actor.parameters():
        p.requires_grad_(False)

    optimizer = torch.optim.Adam(
        list(actor.parameters()) + list(critic.parameters()),
        lr=3e-4,
    )
    ppo = PPO(clip=0.2, gamma=1.0, lam=0.95)

    for step in range(1, num_steps + 1):
        # 1. 构造一批 Prompt，并让当前 Actor Rollout 生成完整序列
        prompts = torch.randint(3, vocab_size, (batch_size, prompt_len), device=device)

        with torch.no_grad():
            seq, act_mask = actor.generate(prompts, resp_len=resp_len)
            states = seq[:, :-1]   # (B, L)
            actions = seq[:, 1:]   # (B, L)

            old_logits = actor(states)
            old_probs = gather_action_log_probs(old_logits, actions)   # 注意：这里是 log_prob

            ref_logits = ref_actor(states)
            ref_probs = gather_action_log_probs(ref_logits, actions)

            old_values = critic(states) * act_mask
            rewards, mean_score = compute_rewards(actions, act_mask, old_probs, ref_probs)

            # 2. 用你截图里的 GAE 算出优势与 Critic 目标
            advantages, returns = ppo.advantage_estimate(rewards * act_mask, old_values)
            advantages = masked_whiten(advantages, act_mask)

        # 3. PPO 多轮更新（固定 old_probs, advantages, returns；只更新当前 Actor 和 Critic）
        for _ in range(ppo_epochs):
            new_logits = actor(states)
            new_probs = gather_action_log_probs(new_logits, actions)
            new_values = critic(states)

            # 截图里的 policy_loss / value_loss 按 dim=-1 返回 (B,)，再 .mean() 变成标量
            p_loss = ppo.policy_loss(new_probs, old_probs, advantages, act_mask).mean()
            v_loss = ppo.value_loss(new_values, returns, act_mask).mean()
            loss = p_loss + vf_coef * v_loss

            optimizer.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(list(actor.parameters()) + list(critic.parameters()), 1.0)
            optimizer.step()

        print(
            f"Step {step:02d} | mean_score={mean_score:.3f} | "
            f"p_loss={p_loss.item():.4f} | v_loss={v_loss.item():.4f}"
        )


if __name__ == "__main__":
    main()
```

---

### 写 `main()` 时最关键的 3 个坑（刚好对应截图里的代码）

1. **`old_probs` 和 `new_probs` 实际上必须是 `log_prob`（对数概率）**  
   截图第 30 行写的是 `ratio = torch.exp(new_probs - old_probs)`。数学上 $e^{\log \pi_{\text{new}} - \log \pi_{\text{old}}} = \frac{\pi_{\text{new}}}{\pi_{\text{old}}}$，所以 `main()` 里传进去的 `new_probs` / `old_probs` 必须用 `F.log_softmax` 取出来。
2. **`policy_loss` 和 `value_loss` 返回的是 `(B,)`，不是标量**  
   因为截图里 `mask_mean(self, loss, mask, dim=-1)` 只沿着最后一维（序列长度 `L`）求平均，返回每条样本各自的损失 `(batch_size,)`；因此在 `main()` 里一定要再加 `.mean()` 才能 `loss.backward()`。
3. **为什么需要 `act_mask`？**  
   在序列任务里，整条 `seq` 既包含**输入 Prompt** 也包含末尾可能补齐的 **Padding**，这些位置不是模型做决策生成的动作；传入 `act_mask`（仅在真实生成的有效 token 处为 `1`，其余为 `0`），就能保证梯度只作用在模型真正生成的动作上。

## 第 23 轮 · 提问 · 2026-12-27 14:21:30

你怎么总乱码

### 回答 · gemini-4-hydrogen · 2026-12-27 14:21:30 → 2026-12-27 14:22:19

抱歉，上一轮不小心把画图标签直接当成正文文本输出了，导致界面没渲染出来，把代码直接打印成了一堆乱码。我现在重新调用绘图工具把图正常渲染出来：

这张流程图现在已经正常渲染出来了！如果你还需要针对这个 `PPO` 类继续细化哪一步（比如 `advantage_estimate` 里的倒序循环怎么一步步算、或者 `mask_mean` 为什么必须沿着 `dim=-1` 求平均），直接告诉我，我继续给你拆解。

本轮生成的交互图：

- [ppo_seq_class_main_flow](widgets/22_ppo_seq_class_main_flow.html)

## 第 24 轮 · 提问 · 2026-12-27 14:26:12

可以举例描述一下这个过程么 logits是什么的分布概率

![msg51_1_75719b83.png](attachments/msg51_1_75719b83.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 14:26:12 → 2026-12-27 14:26:49

下面用 **CartPole-v1（小车倒立摆）** 里的一帧真实状态为例，先画图走一遍 `Actor: 4 → 64 → 64 → 2` 产出 `logits` 的过程，再解释清楚它到底是什么分布：

<show_widget>
<title>actor_logits_to_action_prob</title>
<loading_messages>["正在绘制 Actor 前向与 logits 转换图"]</loading_messages>
<widget_code>
<svg width="100%" viewBox="0 0 680 296" role="img">
  <title>Actor 4→64→64→2 前向过程与 logits 转动作概率示例</title>
  <desc>展示4维状态观测经过两层64维隐藏层输出2维logits打分，再通过Softmax归一化为向左推和向右推的动作概率分布</desc>

  <text class="th" x="340" y="26" text-anchor="middle" dominant-baseline="central">Actor 内部过程举例：从 4 维状态到 2 个动作的概率分布</text>

  <g class="c-gray">
    <rect x="40" y="52" width="128" height="104" rx="8"/>
    <text class="th" x="104" y="72" text-anchor="middle" dominant-baseline="central">1. 输入 obs (4)</text>
    <text class="ts" x="104" y="94" text-anchor="middle" dominant-baseline="central">车位 x = +0.02</text>
    <text class="ts" x="104" y="111" text-anchor="middle" dominant-baseline="central">车速 v = −0.15</text>
    <text class="ts" x="104" y="128" text-anchor="middle" dominant-baseline="central">杆角 θ = +0.08</text>
    <text class="ts" x="104" y="145" text-anchor="middle" dominant-baseline="central">角速 ω = +0.35</text>
  </g>

  <line class="arr" x1="168" y1="104" x2="186" y2="104" marker-end="url(#arrow)"/>

  <g class="c-teal">
    <rect x="190" y="52" width="126" height="104" rx="8"/>
    <text class="th" x="253" y="72" text-anchor="middle" dominant-baseline="central">2. 特征提取</text>
    <text class="ts" x="253" y="96" text-anchor="middle" dominant-baseline="central">4 → 64 (Tanh)</text>
    <text class="ts" x="253" y="115" text-anchor="middle" dominant-baseline="central">64 → 64 (Tanh)</text>
    <text class="ts" x="253" y="138" text-anchor="middle" dominant-baseline="central">识别：杆向右倒</text>
  </g>

  <line class="arr" x1="316" y1="104" x2="334" y2="104" marker-end="url(#arrow)"/>

  <g class="c-amber">
    <rect x="338" y="52" width="134" height="104" rx="8"/>
    <text class="th" x="405" y="72" text-anchor="middle" dominant-baseline="central">3. 输出 logits (2)</text>
    <text class="ts" x="405" y="95" text-anchor="middle" dominant-baseline="central">Linear(64 → 2)</text>
    <text class="t" x="405" y="117" text-anchor="middle" dominant-baseline="central">[−0.40, +1.20]</text>
    <text class="ts" x="405" y="139" text-anchor="middle" dominant-baseline="central">原始打分，非概率</text>
  </g>

  <line class="arr" x1="472" y1="104" x2="490" y2="104" marker-end="url(#arrow)"/>

  <g class="c-blue">
    <rect x="494" y="52" width="146" height="104" rx="8"/>
    <text class="th" x="567" y="72" text-anchor="middle" dominant-baseline="central">4. Softmax 概率</text>
    <text class="ts" x="567" y="96" text-anchor="middle" dominant-baseline="central">P(左推 0) = 16.8%</text>
    <text class="ts" x="567" y="116" text-anchor="middle" dominant-baseline="central">P(右推 1) = 83.2%</text>
    <text class="ts" x="567" y="138" text-anchor="middle" dominant-baseline="central">总和 = 100%</text>
  </g>

  <g class="c-gray">
    <rect x="40" y="184" width="290" height="86" rx="8"/>
    <text class="th" x="185" y="206" text-anchor="middle" dominant-baseline="central">为什么不直接输出概率，要输出 logits？</text>
    <text class="ts" x="185" y="229" text-anchor="middle" dominant-baseline="central">Linear 层输出可正可负、没有 [0,1] 边界束缚</text>
    <text class="ts" x="185" y="250" text-anchor="middle" dominant-baseline="central">梯度更稳定，且 Softmax 前放缩温度更容易</text>
  </g>

  <g class="c-blue">
    <rect x="350" y="184" width="290" height="86" rx="8"/>
    <text class="th" x="495" y="206" text-anchor="middle" dominant-baseline="central">从 logits 到概率的真实算式 (e^z 归一化)</text>
    <text class="ts" x="495" y="229" text-anchor="middle" dominant-baseline="central">左推: 0.67 / (0.67 + 3.32) = 16.8%</text>
    <text class="ts" x="495" y="250" text-anchor="middle" dominant-baseline="central">右推: 3.32 / (0.67 + 3.32) = 83.2%</text>
  </g>
</svg>
</widget_code>
</show_widget>

### 先直接回答：`logits` 是什么的分布概率？

严格来说：**`logits` 本身还不是概率**，它是**“动作空间上各离散动作的未归一化原始打分（对数几率）”**；只有经过一次 `Softmax`（在代码里就是 `Categorical(logits=logits)` 自动做的那一步），它才变成：

> **“在当前观测状态 $s$ 下，策略 $\pi(a \mid s)$ 选择各个候选动作的概率分布。”**

具体到你截图里的 `Actor: 4 → 64 → 64 → 2`（CartPole-v1）：
- 输出维度是 **`2`**，因为小车只有 **`2` 个动作**可选：
  - 第 `0` 维 $\to$ 动作 `0`（**向左推小车**）
  - 第 `1` 维 $\to$ 动作 `1`（**向右推小车**）
- 所以经过 Softmax 后，它对应的是 **动作分布 $[P(\text{左推}),\ P(\text{右推})]$**。

---

### 用一个完整数字例子走一遍 `4 → 64 → 64 → 2`

假设某一瞬间小车和木杆的状态是：

$$\text{obs} = [\underbrace{+0.02}_{\text{车位}}, \underbrace{-0.15}_{\text{车速}}, \underbrace{+0.08}_{\text{杆倾角(向右倒)}}, \underbrace{+0.35}_{\text{向右倒的角速度}}] \in \mathbb{R}^4$$

1. **输入层 → 两个隐藏层（`4 → 64 → 64`）**：
   - `Linear(4, 64) + Tanh`：把这 4 个物理读数线性组合成 64 个抽象特征，再通过 `Tanh` 压缩到 $(-1, 1)$；
   - `Linear(64, 64) + Tanh`：进一步组合出类似“杆正往右倾且向右倒得很快，需要往右加速接住它”的 64 维高层表征。

2. **输出层（`64 → 2`）产出 `logits`**：
   - 最后一个线性层 `Linear(64, 2)` 没有激活函数，直接给两个动作各算一个任意实数分：
     $$\text{logits} = [z_0,\ z_1] = [-0.40,\ +1.20]$$
   - 注意这里 $-0.40 + 1.20 = 0.80 \neq 1$，还有负数——所以它**不是概率**，只是“右推比左推明显得分高”。

3. **`Categorical(logits=logits)` 转成动作概率分布**：
   - 对两个打分分别取指数并除以总和（Softmax）：
     - $e^{-0.40} \approx 0.670$，$e^{+1.20} \approx 3.320$
     - $P(\text{左推 } 0 \mid s) = \dfrac{0.670}{0.670 + 3.320} \approx \mathbf{16.8\%}$
     - $P(\text{右推 } 1 \mid s) = \dfrac{3.320}{0.670 + 3.320} \approx \mathbf{83.2\%}$

4. **最后干嘛用？**：
   - **训练采样阶段（Rollout）**：调用 `.sample()` 按 $[16.8\%,\ 83.2\%]$ 掷骰子选动作（大概率向右推救杆，偶尔也会向左推试探一下），并记下所选动作的 $\log \pi_{\text{old}}(a \mid s)$；
   - **测试评估阶段（`evaluate`）**：直接用 `logits.argmax()`，选打分最高（也就是概率最大）的动作 `1`（向右推）。

---

### 顺带对比：在上面那段序列 PPO（LLM）代码里呢？

原理一模一样，只是**候选动作数量**不同：
- **CartPole（截图里）**：有 2 个物理动作 $\to$ `logits` 维度是 `2` $\to$ Softmax 后是**2 个动作的概率分布**；
- **序列级 PPO（如 LLM 生成 token）**：每一步要从词表里挑下一个词 $\to$ `logits` 维度是 `vocab_size` $\to$ Softmax 后是**整个词表上所有候选 token 的概率分布**；
- **π*0.6 里的裁判模型 $V$**：把进度切成 201 格 $\to$ `logits` 维度是 `201` $\to$ Softmax 后是**201 个进度档位的概率分布**。

## 第 25 轮 · 提问 · 2026-12-27 14:30:30

有乱码了

### 回答 · glm-5.3-flash · 2026-12-27 14:30:30 → 2026-12-27 14:34:39

又乱码了，这次的问题大概率出在我上一条回复的公式写法上：我用了 `\underbrace{...}_{\text{车位}}` 这种**数学环境里嵌中文**的复杂 LaTeX，你的渲染器不支持时就会把整段源码原样吐出来。这条回复我把公式全部改成纯文本符号（不用任何复杂数学环境），图也重新渲染一遍。

图已经正常渲染出来了（这次图内和正文都不用复杂数学环境）。下面用纯文本把要点重新说一遍，保证不再乱码：

### 一句话回答
**logits 本身不是概率，它是 Actor 给每个候选动作打的原始分；经过 Softmax 归一化之后，才变成“当前状态下选每个动作的概率分布”，也就是策略 π(a|s)。**

### 在你截图的 Actor（4→64→64→2）里，“动作”就是左右推
CartPole 只有 2 个动作，所以输出维度是 2：
- 第 0 维 → 动作 0 = 向左推小车
- 第 1 维 → 动作 1 = 向右推小车

### 手算例子（对应图里的数字）
某一帧观测：车位 +0.02，车速 −0.15，杆角 +0.08（向右倒），角速度 +0.35。

1. Actor 两层 Tanh 特征提取后，输出层 Linear(64→2) 给出打分：
   **logits = [−0.40, +1.20]**（可正可负、不要求加和为 1，所以不是概率）
2. Softmax 三步：
   - 取指数：e^−0.40 ≈ 0.67，e^+1.20 ≈ 3.32
   - 求和：0.67 + 3.32 = 3.99
   - 归一化：P(左推) ≈ 16.8%，P(右推) ≈ 83.2%
3. 用法：
   - 训练采样：`Categorical(logits).sample()` 按 16.8% / 83.2% 掷骰子抽动作，并记下 log π_old(a|s)
   - 测试评估：`logits.argmax()` 永远选概率最大的动作 1（右推）

### 对照另外两个场景（同一个道理，只是“候选动作”不同）
- 序列 PPO / LLM：每步从整个词表挑一个 token，logits 维度 = 词表大小，Softmax 后是“所有候选 token 的概率分布”
- π*0.6 的裁判 V：把进度切成 201 格，logits 维度 = 201，Softmax 后是“201 个进度档位的概率分布”

如果你还想看“logits 差 1 分到底对概率影响多大”这种温度/缩放的直观演示，我可以再画一张可拖动的对比图。

本轮生成的交互图：

- [actor_logits_softmax_example](widgets/23_actor_logits_softmax_example.html)

## 第 26 轮 · 提问 · 2026-12-27 14:36:42

把上面的例子嵌入到这个动图中

![msg55_1_a250e86e.png](attachments/msg55_1_a250e86e.png)

### 回答 · glm-5.3-flash · 2026-12-27 14:36:42 → 2026-12-27 14:36:48 · aborted

### 回答 · gemini-4-hydrogen · 2026-12-27 14:36:50 → 2026-12-27 14:38:44

已把刚才那组 **CartPole 具体数值例子**完整嵌入到 **PPO Visual Runtime Debugger** 里，一条线从第 0 步贯通到第 4 步：

- **顶部贯通条**：随时点击「**模拟一次 sample() 掷骰**」，会重新随机抽 `action = 0 (左推)` 或 `action = 1 (右推)`，下面所有模块里的 `old_log_p`、`env.step()` 反应、以及第 4 步的 `ratio` 都会跟着联动变化。
- **0. 全局架构 & 1. 网络结构**：框里直接显示本帧输入 `obs = [+0.02, −0.15, +0.08, +0.35]`（杆向右倾）对应的 Actor 输出 `logits = [−0.40, +1.20]` 与 Critic 输出 `V(s) = 18.40`。
- **2. Rollout 采样交互**：直接把 **Softmax 条形概率分布（`16.8% vs 83.2%`）+ 掷骰指针 `u`** 画在图中，直观看到 `sample()` 怎么选出动作再交给 `env.step()`。
- **3. GAE 倒序计算**：接着用 `r=+1.0, V(s)=18.40, V(s')=19.20` 现场算出 `δ = +1.608`、`A_t = +2.407`、`Return = 20.81` 和标准化优势 `A_norm ≈ +1.15`。
- **4. PPO 更新与梯度流**：代入更新后的新概率算出 `ratio = exp(new_log_p − old_log_p)`、代入 Clip、MSE `(20.81 − 18.40)²` 与分布熵，演示完再把旧批丢弃进入下一轮。

本轮生成的交互图：

- [ppo_visual_debugger_with_example](widgets/24_ppo_visual_debugger_with_example.html)

## 第 27 轮 · 提问 · 2026-12-27 14:39:07

光有数字没有解释？ 然后也没有生动的图 ？？？

### 回答 · gemini-4-hydrogen · 2026-12-27 14:39:07 → 2026-12-27 14:41:16

抱歉刚才那一版确实只堆了静态数字、没有画面动作也没有说人话。这一版直接做成**真正的实时动画 + 物理小车画面 + 逐个数字的通俗翻译**：

### 1. 这版哪里更“生动”了？
- **第 0、1 步**：左边直接画出了正在向右歪 4.6° 的**CartPole 物理小车和摇晃木杆**，数据流粒子沿着 `obs → Actor / Critic → env → 优化器` 动态跑动。
- **第 2 步（Rollout 采样）**：点上方「**模拟一次 sample() 掷骰**」，如果抽中 **向右推 (1)**，右边小车会立刻向右猛推把木杆接正；如果小概率抽中 **向左推 (0)**，小车往反方向推、木杆立刻歪得更厉害，直观演出“好坏动作的区别”。
- **第 3 步（GAE 倒序）**：上方 5 帧时间轴会从 `t=50` **倒着往 `t=46` 扫回波浪**，下面用柱子高度对比“原本估分 18.4 → 现值 19.0 + 奖励 1.0 → 惊喜 +1.608”。
- **第 4 步（PPO-Clip）**：画出了 `[0.8, 1.2]` 绿色安全护栏与两侧红色危险区，实时标出当前 `ratio` 落在护栏内的哪个位置。

### 2. 左下角把每个数字翻译成了大白话
不再只列干巴巴的公式和数值，每一帧下方都拆成 **3 行“数值 → 人话含义”** 对照卡，比如：
- `logits = [−0.40, +1.20]` → 不建议左推，强烈建议右推去接杆；
- `V(s) = 18.40` → 按这局势，以后大概还能稳住拿 18.4 步奖励；
- `δ = +1.608` → 推完现实比原先悲观预期多赚了 1.608 分（超预期好动作）；
- `ratio = 1.017` → 新策略出这招的概率是旧策略的 1.017 倍，在 `[0.8, 1.2]` 安全护栏内。

本轮生成的交互图：

- [ppo_vivid_debugger_with_cartpole](widgets/25_ppo_vivid_debugger_with_cartpole.html)

## 第 28 轮 · 提问 · 2026-12-27 14:42:18

-0.4和16.8%他俩有啥关系么

### 回答 · glm-5.3-flash · 2026-12-27 14:42:18 → 2026-12-27 14:42:53

有直接关系！**16.8% 就是由 −0.40（和右推的 +1.20）一起通过 Softmax 公式算出来的**。−0.40 是“原料”，16.8% 是“成品”。

### 一、两者是同一枚硬币的两面

| 名字 | 数值 | 是什么 |
|---|---|---|
| logit（打分） | 左推 −0.40，右推 +1.20 | 网络输出的**原始偏好分**，可正可负，随便什么范围 |
| 概率（Softmax 后） | 左推 16.8%，右推 83.2% | 把打分**归一化**后的结果，必须在 0~100% 之间、加和为 100% |

关系就一条公式（Softmax）：

```
P(左推) = e^(−0.40) / [ e^(−0.40) + e^(+1.20) ]
```

### 二、一步步代入算给你看

**第 1 步：把两个打分各自取 e 的次方**（e ≈ 2.718，作用是把“有正有负的分数”变成“全是正数的权重”）：

- e^(−0.40) ≈ **0.67**（左推的权重）
- e^(+1.20) ≈ **3.32**（右推的权重）

**第 2 步：把两个权重加起来当分母**：

- 0.67 + 3.32 = **3.99**

**第 3 步：各自除以总和，得到百分比**：

- P(左推) = 0.67 ÷ 3.99 ≈ **16.8%**
- P(右推) = 3.32 ÷ 3.99 ≈ **83.2%**

### 三、为什么非要绕这一圈？直接把 −0.40 当概率不行吗？

不行，因为概率有两个硬性要求，logits 天生不满足：

1. **概率必须在 0 到 1 之间**，而 logit 可以是 −5、+3 任何数；
2. **所有动作概率加起来必须等于 1**，而 −0.40 + 1.20 = 0.8，不是 1。

Softmax 这套“取指数 → 除以总和”的操作，同时满足这两条，而且还有两个很好用的性质：

- **保序**：打分高的动作概率一定更高（+1.20 > −0.40，所以 83.2% > 16.8%）；
- **差距放大**：打分差 1.6 分，概率差距不是“差 1.6%”这么平淡，而是被 e 指数放大成 83.2% 对 16.8% 这种悬殊比例。打分差得越多，概率悬殊得越狠。

### 四、反过来验证一下（帮你建立直觉）

假如某天网络对左推更有信心，输出 logits = [+1.20, −0.40]（左右互换）：

- e^(+1.20) ≈ 3.32（左推），e^(−0.40) ≈ 0.67（右推）
- P(左推) = 3.32 ÷ 3.99 ≈ **83.2%** ← 打分对调，概率也跟着对调

再假如网络很犹豫，输出 logits = [+0.02, −0.01]（几乎打平）：

- 两个权重都 ≈ 1.0，P ≈ **50% vs 50%** ← 这正是刚初始化（gain=0.01）时的状态

**一句话总结：logit 是“考卷上的原始得分”，Softmax 是“把得分换算成最终得票率”的固定换算器；−0.40 经过这个换算器，就变成了 16.8%。**

## 第 29 轮 · 提问 · 2026-12-27 14:45:45

那你在图上标注一下softmax

### 回答 · glm-5.3-flash · 2026-12-27 14:45:45 → 2026-12-27 14:50:07

已把 **Softmax 换算的三步全过程**直接标注进去了：

1. **顶部贯通条**加了一环：`打分 [−0.40, +1.20] → Softmax 三步换算 → [16.8%左, 83.2%右]`，标签页 2 也标了 “⬅ Softmax 在这里”。
2. **默认打开“2. Rollout 采样”的第 2 帧**（核心帧）：
   - 左边是原始打分条形图（−0.40 红条、+1.20 绿条，明确标注“**不是概率！**”）；
   - 中间放大成 **Softmax 三步换算卡**：`① 取指数 e^−0.40=0.67, e^+1.20=3.32` → `② 求总和 3.99` → `③ 各除以总和`，最后红字点明 “**−0.40 → 16.8%，+1.20 → 83.2%**”；
   - 右边概率条上还标了代码出处：**Softmax 藏在 `Categorical(logits=logits)` 内部自动执行**（`probs = e^logits / sum(e^logits)`），源码第 150 行同步高亮；
   - 右下小车的物理反应照旧联动（抽中右推就把杆接正）。
3. 左下角的“数字 → 人话”对照卡也换成了这三步的逐条解释。

想再看数字变动的效果，点顶部的「**模拟一次 sample() 掷骰**」——概率条、骰子指针和右边小车都会重新随机联动。

本轮生成的交互图：

- [ppo_debugger_with_softmax_annotation](widgets/26_ppo_debugger_with_softmax_annotation.html)

## 第 30 轮 · 提问 · 2026-12-27 15:03:39

我让你画这里

![msg64_1_f073b8a7.png](attachments/msg64_1_f073b8a7.png)

### 回答 · glm-5.3-flash · 2026-12-27 15:03:39 → 2026-12-27 15:04:55

明白了——你要的是在这张**全局架构图本身**上标注 Softmax（也就是 `logits → CartPole 环境` 这条箭头上），而不是藏在第 2 个标签页里。下面就是按你截图这个画面重画的版本，Softmax 三步直接标在箭头和框上：

图已经按你截图那个画面重画好了，这次的标注位置完全对应你说的地方：

1. **`logits → 环境` 那条路径中间**，新增了一个独立的蓝色 **「Softmax（三步换算）」框**，明确列出：
   - ① 取指数：`e^−0.40 = 0.67`，`e^+1.20 = 3.32`
   - ② 求和：`0.67 + 3.32 = 3.99`
   - ③ 归一化：各除以 3.99
2. **右边的 CartPole-v1 环境框里**，把两个概率的来源逐一对应标注：`P(左推) = 16.8% ← 来自 −0.40`、`P(右推) = 83.2% ← 来自 +1.20`，一眼看清“哪个打分变成了哪个百分比”。
3. **左下角新增一个说明面板**：用四句话解释为什么必须绕 Softmax（原始打分不是概率 → 换算成合法分布 → 保序 → 在 `Categorical(logits)` 内部自动执行）。
4. Actor 的 `logits` 输出旁也补了 `→Softmax→` 的小箭头提示，整个数据流向 `打分 → Softmax → 概率 → sample() → step()` 一条线读下来。

如果还想让 `16.8% / 83.2%` 那两个数字在图里闪烁强调，或者把 `Critic 18.40 → GAE` 那条线也做类似的展开标注，跟我说一声就行。

本轮生成的交互图：

- [ppo_arch_with_softmax_inline](widgets/27_ppo_arch_with_softmax_inline.html)

## 第 31 轮 · 提问 · 2026-12-27 15:09:24

这里是按照ε-greedy选择下一步是么

![msg67_1_ccd874fa.png](attachments/msg67_1_ccd874fa.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 15:09:24 → 2026-12-27 15:09:59

**不是 ε-greedy**。这里用的是 **按策略网络输出概率直接抽样（Softmax 概率采样 / Stochastic Policy）**。

虽然两者在训练时都会“偶尔不选最高分动作去试探”，但背后的机制和适用算法完全不同：

---

### 一、如果把 `P = [16.8%, 83.2%]` 放到两种规则下对比

#### 1. 截图里的 PPO（`Categorical(logits).sample()`）
- **怎么做**：Actor 先算出偏好打分 `logits = [−0.40, +1.20]`，经过 Softmax 变成 **`P(左推)=16.8%`、`P(右推)=83.2%`**，然后直接按这个比例掷骰子抽动作。
- **探索从哪来**：完全由网络自己输出的概率宽度决定——网络还没把握时概率接近 50%/50%（探索多）；越练越笃定时概率自动聚拢到 1%/99%（收敛成利用）。同时靠损失函数里的 **`- 0.01 * entropy`（熵奖励）** 防止概率过早死锁到 100%。
- **多个动作时的表现**：假如以后有 4 个动作，次优动作可能分到 20% 概率，最离谱的送命动作只分到 0.1%，**按“靠谱程度”有区分地探索**。

#### 2. 如果是 ε-greedy（典型代表：DQN / Q-Learning）
- **怎么做**：网络不输出概率分布，而是输出每个动作的价值 `Q(s, a)`；然后人为定一个开关 `ε`（比如 `ε = 0.1`）：
  - `90%` 的情况：死板选 Q 值最大的那个（`argmax`）；
  - `10%` 的情况：闭着眼睛在所有动作里**完全均匀随机**乱选一个（不管这个动作有多差）。
- **多个动作时的表现**：哪怕某动作明显会直接翻车，只要触发了 `ε`，它和次优动作被抽中的概率**一模一样**。而且 `ε` 通常需要人工写时间表去衰减（比如从 1.0 慢慢降到 0.05）。

---

### 二、一张表分清两者的核心差别

| 对比维度 | PPO 的 `sample()`（截图写法） | ε-greedy（DQN 等算法） |
|---|---|---|
| 常见算法 | **策略梯度 / Actor-Critic**（PPO、REINFORCE、A2C） | **纯价值方法**（DQN、SARSA、Q-Learning） |
| 网络输出什么 | 动作的概率分布 `π(a\|s)` | 动作的预期回报 `Q(s, a)` |
| 探索怎么控制 | 网络自己的分布宽窄 + **熵正则 `0.01·H`** | 人工超参数 **`ε`**（手动设衰减） |
| 非最优动作的概率 | 打分越高的次优动作，被试探的概率越大 | 所有非最优动作**均分** `ε` 的随机概率 |
| 测试时怎么选 | 去掉采样，直接 `logits.argmax()` | 设 `ε = 0`，直接 `Q.argmax()` |

---

### 三、为什么 PPO 绝对不能只用 ε-greedy 代替 `sample()`？

看你之前代码里的第 270 行就明白了：

```python
ratio = torch.exp(new_log_probs - old_log_probs)
```

PPO 更新的根基，是让策略概率 `π_θ(a|s)` **连续可导**——这样优势 `A > 0` 时，梯度才能顺着 `log π_θ(a|s)` 把这个好动作的概率顺滑地从 `83.2%` 往上推到 `84.6%`。

如果换成硬切分的 `argmax + ε` 规则，网络参数一微小变化不会平滑改变概率，策略梯度也就无从谈起了。

*(唯一像贪心的地方在代码第 90 行的测试函数 `evaluate()`：训练彻底结束后评估成绩时，它不再 `sample()`，而是直接 `logits.argmax()` 永远挑概率最大的动作。)*

## 第 32 轮 · 提问 · 2026-12-27 15:18:56

详细讲讲这个过程

![msg69_1_deff1dfa.png](attachments/msg69_1_deff1dfa.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 15:18:56 → 2026-12-27 15:19:35

你截图的这两块，正好是 **PPO 从“看画面做动作”到“事后复盘算账”** 的核心流水线，对应你代码里的 **第 3 步（Rollout 采样）** 和 **第 4～5 步（GAE 算优势 + 切小批）**。

我们顺着箭头，把这 5 个环节一个个拆开讲透：

---

### 1. 左边进来的两个输入：`logits` 和 `18.40`

在进入你截图的第一个框之前，当前这一帧状态 `obs`（假设杆子正向右歪 4.6°）刚过完 `ActorCritic` 网络（`torch.no_grad()` 下，不建梯度）：

- **上箭头 `logits = [−0.40, +1.20]`**（来自 Actor）：对两个动作的原始偏好打分，认为向右推（+1.20）比向左推（−0.40）好得多。
- **下箭头 `V(s_t) = 18.40`**（来自 Critic）：裁判对当前局面的预估——“按这状态，从现在起到回合结束，大概还能拿 **18.40** 分”。

---

### 2. 上框：`CartPole-v1 环境`（做一次试探，记一笔流水账）

这一步干 3 件事：

1. **Softmax 变概率**：`Categorical(logits=logits)` 把 `[−0.40, +1.20]` 换算成加和为 100% 的概率分布：
   - 左推（动作 0）概率 = **16.8%**
   - 右推（动作 1）概率 = **83.2%**
2. **掷骰子选动作（`sample() = 1`）**：按 16.8% / 83.2% 随机抽一次，这次抽中了 **`1`（向右推）**。同时马上算好并存下对数概率：`old_log_prob = ln(0.832) = −0.184`（后面更新策略时要拿它当“旧基准”）。
3. **推进物理环境（`step()`）**：把动作 `1` 交给 `env.step(1)`，仿真小车向右推 0.02 秒，环境吐出结果：
   - **`r = +1.0`**（截图向下箭头的数字）：杆子还没倒，活过这一帧，拿到 **+1 分**；
   - **`next_obs`**：小车右移后，杆子被接正了一点的新状态；
   - **`terminated / truncated`**：都是 `False`，说明这局还没结束。

**然后怎么循环？**  
把这一步的 `(obs, action=1, old_log_prob=−0.184, r=+1.0, V=18.40)` 存进当前回合列表 `ep_*` 里，用 `next_obs` 继续走下一步，直到这一局真正结束：
- 如果杆倒/出界（`terminated=True`）：后面没未来了，末尾衔接值 **`bootstrap_value = 0.0`**；
- 如果撑满 500 步强制截断（`truncated=True`）：杆其实没倒，用 `Critic` 估最后状态 `V(next_obs)` 当衔接值，免得低估好动作。

*(外层还会不断 `env.reset()` 开新局，直到总共攒够 **`≥ 2048` 步**才进入下框！)*

---

### 3. 下框第 1 件事：算单步惊喜 `δ = +1.608`

一局打完后，整局每一步的奖励 `r` 和当时估分 `V` 全在手里了。程序从最后一步 **倒序往前算**（`for t in reversed(range(ep_len))`）。

轮到我们刚才那一帧 `t` 时，假设往右推了一把之后，下一帧状态明显变稳，Critic 在 `t+1` 帧给出的估分涨到了 **`V(s_{t+1}) = 19.20`**。这时算 **TD 误差（单步惊喜 `δ`）**：

- **原本预期**：推之前觉得这局面值 **`18.40`** 分；
- **实际现实**：刚拿到手 **`+1.0`** 分，加上下一帧打折后的期望价值 `0.99 × 19.20 = 19.008`，现实一共值 **`20.008`** 分；
- **相减得到惊喜**：`δ = 20.008 − 18.40 = +1.608`

`δ > 0` 说明：**“这一推比原本预想的还好，赚了 +1.608 分！”**

---

### 4. 下框第 2、3 件事：GAE 算总功劳、算 `Return = 20.81`、标准化 `A = +1.15`

1. **GAE 倒序累加（兼顾长远连锁反应）**  
   光看这一步还不够，万一这一推虽然当时稳住了，2 步后却导致小车冲出边界呢？因为是**倒序遍历**，程序已经算好了后一步的功劳 `gae_{t+1}`（比如 `+0.85`）。于是把它按 `γ × λ = 0.99 × 0.95 = 0.9405` 打折加回来：
   - **`A_raw = δ + 0.9405 × gae_{t+1} = 1.608 + 0.9405 × 0.85 = +2.407`**  
   这就是这一推的**未标准化总优势**：既包含当场赚的 `+1.608`，也包含顺带给后续铺垫的 `+0.799`。

2. **算出 Critic 的学习目标：`Return = 20.81`**  
   ```
   Return = 原先估分 V(s_t) + 事后发现的总惊喜 A_raw
          = 18.40 + 2.407
          = 20.807 ≈ 20.81
   ```
   它的意思很直白：**“刚才 Critic 猜这局面只值 18.40，事后复盘其实值 20.81！待会更新时要让 Critic 往 20.81 靠拢。”**

3. **优势标准化：`A = +1.15`（只改 `A`，不改 `Return`）**  
   攒齐 ≥ 2048 步后，把整批所有步的 `A_raw` 减掉均值、除以标准差：
   - 原本的 `+2.407` 变成了 **`A = +1.15`**（意思是：在这次收集的 2048 步里，这动作属于**高于平均水平 1.15 个标准差**的好动作，而低于平均的动作会变成负数）。  
   - 这样做是为了让待会 Actor 的梯度幅度稳定，不会因为某局分特别高或特别低而忽大忽小。

---

### 5. 右边出去的箭头：`MB`（切成 256 条小批量送去更新）

到这里，所有“收集数据 + 算账”全部结束，整批 ≥ 2048 步数据打乱顺序，按每份 **`256` 条（Minibatch，简称 `MB`）** 送进右边的 PPO-Clip 优化器：

- **Actor** 看到 `A = +1.15 > 0`，就会把“杆向右歪时向右推”的概率从 83.2% 往上提（但用 `[0.8, 1.2]` 护栏防改太猛）；
- **Critic** 看到 `Return = 20.81`，就会把自己原本偏低的 `18.40` 往 `20.81` 修正。

所以一句话串起你截图的这两块：  
**上框负责“按当前概率真刀真枪推一把并记下得分 `r`”，下框负责“等整局跑完倒过来算清这一推到底超预期赚了多少（`δ`、`A`）以及这局面实际值多少（`Return`）”，再打包 `MB` 交给优化器改网络。**

## 第 33 轮 · 提问 · 2026-12-27 15:25:26

画图

### 回答 · gemini-4-hydrogen · 2026-12-27 15:25:26 → 2026-12-27 15:26:29

已把你截图的那两块（`CartPole-v1 环境` + `Rollout + GAE`）放大拆成 **5 步交互式过程图**：

1. **看小车正反动作对比**：点上方的 **「抽中 1：向右推（83.2%）」** 和 **「对照 0：向左推（16.8%）」** 两个按钮，可以立刻看到同一帧里：
   - 向右推接住木杆 $\to$ `δ = +1.608`、`A = +1.15`（好惊喜，鼓励以后多这样推）、`Return = 20.81`；
   - 向左推反了 $\to$ `δ = −3.045`、`A = −1.62`（坏惊喜，以后要压低概率）、`Return = 14.23`。
2. **顺着 5 步按钮点一遍**（或直接看自动播放）：从左边进入的两路输入（`logits` 与 `V(s_t)=18.40`），依次经过 **① Softmax 换算 → ② `sample()` 掷骰 → ③ `step()` 物理推车 → ④ 算单步惊喜 `δ` → ⑤ 倒序叠加 `GAE` 和 `Return` → ⑥ 只标准化 `A` 并切 256 条 `MB` 输出**。

本轮生成的交互图：

- [ppo_rollout_gae_zoom_diagram](widgets/29_ppo_rollout_gae_zoom_diagram.html)

## 第 34 轮 · 提问 · 2026-12-27 15:27:46

上面的「ppo_rollout_gae_zoom_diagram」图运行出错：Failed to execute 'replaceChild' on 'Node': Invalid regular expression: missing /。请修正后重新画。

### 回答 · gemini-4-hydrogen · 2026-12-27 15:27:46 → 2026-12-27 15:29:04

I'll fix the script syntax issue in `ppo_rollout_gae_zoom_diagram` and re-render the interactive diagram.

已修复脚本渲染问题并重新绘制了 **`ppo_rollout_gae_zoom_diagram`** 交互图（原因是原脚本里 `<math>` 标签与内联正则/标签替换冲突，现已改用标准的 HTML 上下标排版，保证稳定渲染）。

你可以直接点选顶部的 **1～5 步** 或切换 **「向右推 (1)」/「向左推 (0)」** 来对照观察：
1. **接双路输入**：Actor 输出 `logits = [−0.40, +1.20]`，Critic 输出 `V(s_t) = 18.40`。
2. **Softmax + step()**：经 Softmax 转成 `[16.8%, 83.2%]` 后掷骰抽样并推动小车，获得即时奖励 `r = +1.0` 和新估值 `V(s')`。
3. **算单步惊喜 $\delta$**：比较现实收获 `1.0 + 0.99×V(s')` 与原估 `18.40`，算出惊喜值 `δ`。
4. **GAE 倒序 + Return**：按 `γλ = 0.9405` 叠加后续步功劳得到 `A_raw`，加回 `18.40` 得到 Critic 的新拟合目标 `Return`。
5. **标准化 A → MB**：只对 `A` 做标准化（`Return` 保持原值），切分 256 条小批量送入 PPO-Clip 优化器。

本轮生成的交互图：

- [ppo_rollout_gae_zoom_diagram](widgets/30_ppo_rollout_gae_zoom_diagram_2.html)

## 第 35 轮 · 提问 · 2026-12-27 15:30:19

Vs‘咋来的

![msg75_1_7724596b.png](attachments/msg75_1_7724596b.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 15:30:19 → 2026-12-27 15:31:14

先纠正一个小误会：**`V(s')` 不是 `env.step()` 算出来的**（我上一张图把它画在 `step()` 框下面，确实容易看混）。

物理环境 `CartPole` 只懂牛顿力学，不懂价值，所以 `env.step()` **只返回新状态 `next_obs`（也就是 $s'$）和奖励 `r`**；**`V(s')` 是下一步由 Critic 神经网络对 `next_obs` 估值算出来的**。

<show_widget>
<title>ppo_vs_prime_source_diagram</title>
<loading_messages>["正在绘制 V(s') 来源图"]</loading_messages>
<widget_code>
<svg width="100%" viewBox="0 0 680 390" role="img">
  <title>PPO 中 V(s') 的三个来源分支</title>
  <desc>展示第t步env.step返回next_obs后，根据未结束、自然终止或超时截断三种情况如何得到GAE所需的next_value</desc>

  <text class="th" x="340" y="24" text-anchor="middle" dominant-baseline="central">V(s') 是怎么来的？（环境只给新状态 s'，Critic 才给它打分）</text>

  <g class="c-amber">
    <rect x="190" y="46" width="300" height="62" rx="8"/>
    <text class="th" x="340" y="67" text-anchor="middle" dominant-baseline="central">第 t 步：env.step(action)</text>
    <text class="ts" x="340" y="89" text-anchor="middle" dominant-baseline="central">物理引擎返回 s' (next_obs) 和 r = +1.0</text>
  </g>

  <path class="arr" d="M340 108 L340 136"/>
  <path class="arr" d="M133 136 L547 136"/>
  <line class="arr" x1="133" y1="136" x2="133" y2="166" marker-end="url(#arrow)"/>
  <line class="arr" x1="340" y1="136" x2="340" y2="166" marker-end="url(#arrow)"/>
  <line class="arr" x1="547" y1="136" x2="547" y2="166" marker-end="url(#arrow)"/>

  <g class="c-purple">
    <rect x="40" y="170" width="186" height="84" rx="8"/>
    <text class="th" x="133" y="191" text-anchor="middle" dominant-baseline="central">未结束 → 进 t+1 轮</text>
    <text class="ts" x="133" y="214" text-anchor="middle" dominant-baseline="central">Critic(s') 算出 19.20</text>
    <text class="ts" x="133" y="234" text-anchor="middle" dominant-baseline="central">存进 ep_values[t+1]</text>
  </g>

  <g class="c-red">
    <rect x="247" y="170" width="186" height="84" rx="8"/>
    <text class="th" x="340" y="191" text-anchor="middle" dominant-baseline="central">杆倒了 (terminated)</text>
    <text class="ts" x="340" y="214" text-anchor="middle" dominant-baseline="central">后面没有未来奖励</text>
    <text class="ts" x="340" y="234" text-anchor="middle" dominant-baseline="central">直接设 V(s') = 0.0</text>
  </g>

  <g class="c-teal">
    <rect x="454" y="170" width="186" height="84" rx="8"/>
    <text class="th" x="547" y="191" text-anchor="middle" dominant-baseline="central">超时 (truncated)</text>
    <text class="ts" x="547" y="214" text-anchor="middle" dominant-baseline="central">补算 Critic(next_obs)</text>
    <text class="ts" x="547" y="234" text-anchor="middle" dominant-baseline="central">赋给 bootstrap_value</text>
  </g>

  <line class="arr" x1="133" y1="254" x2="133" y2="282"/>
  <line class="arr" x1="340" y1="254" x2="340" y2="282"/>
  <line class="arr" x1="547" y1="254" x2="547" y2="282"/>
  <path class="arr" d="M133 282 L547 282"/>
  <line class="arr" x1="340" y1="282" x2="340" y2="306" marker-end="url(#arrow)"/>

  <g class="c-blue">
    <rect x="40" y="310" width="600" height="56" rx="8"/>
    <text class="th" x="340" y="329" text-anchor="middle" dominant-baseline="central">第 4 步 GAE 倒序计算：把上面得到的 V(s') 作为 next_value</text>
    <text class="ts" x="340" y="349" text-anchor="middle" dominant-baseline="central">δ_t = r_t + γ · next_value − V(s_t) = 1.0 + 0.99 × 19.20 − 18.40 = +1.608</text>
  </g>
</svg>
</widget_code>
</show_widget>

对照你上面那段 PPO 代码，**`V(s')` 对应 GAE 里的 `next_value`**，具体有 **3 种来法**：

### 1. 最常见情况（没结束）：在下一轮循环 `t+1` 由 Critic 算出
看你代码第 165 行和第 147 行：
1. 第 `t` 步刚推完小车，`env.step()` 吐出 `next_obs`（这就是 **$s'$**）；
2. 第 165 行执行 **`obs = next_obs`**，回到 `while True` 开头进入 **第 `t+1` 轮**；
3. 第 `t+1` 轮一上来就跑 `logits, value = model(obs_tensor)`——此时 Critic 看的正是刚刚那个 **$s'$**，算出来的 `value` 存进了 `ep_values[t + 1]`；
4. 所以后面算 GAE（第 192 行）时，直接取 **`next_value = ep_values[t + 1]`**，这就是 **`V(s')`**！

> **为什么例子里会从 `18.40` 涨到 `19.20`？**  
> 因为向右推了一把后，木杆倾角变小、姿态更稳了，所以第 `t+1` 轮 Critic 看到这个更安全的新状态 `next_obs`，就会打出更高的估分 `19.20`。

---

### 2. 最后一步自然终止（`terminated = True`）：直接等于 `0.0`
如果推完这一步后杆子倒了或小车出界，游戏直接结束，后面根本没有 `t+1` 轮了：
- 代码第 168–169 行直接设 **`bootstrap_value = 0.0`**（不调 Critic，因为死局之后没有任何未来得分）。

---

### 3. 最后一步时间截断（`truncated = True`）：单独喂一次 Critic
如果小车一直稳住撑满了 500 步上限被强行叫停，此时没有 `t+1` 轮，但杆子其实还好好的，未来本应还有分：
- 代码第 171–178 行把最后的 `next_obs` 单独塞进 `model(final_obs_tensor)`，让 Critic 现算一次 **`bootstrap_value = final_value.item()`**，作为最后一步的 **`V(s')`**。

## 第 36 轮 · 提问 · 2026-12-27 18:53:09

什么叫攒2048步

![msg77_1_2dd7e208.png](attachments/msg77_1_2dd7e208.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 18:53:09 → 2026-12-27 18:53:50

一句话说清：**一局游戏才几十步，数据太少不够训练网络；所以让小车连着玩很多局，把每一帧都攒进同一个袋子里，直到总步数达到 2048 步以上，才停下来统一算 GAE 和更新参数。**

---

### 1. 先分清：“1 步”和“1 局”不是一回事

在你的代码里：
- **1 步（1 step）**：调用一次 `env.step(action)`，相当于推一次小车、过去 `0.02` 秒（游戏里的 **1 帧**）。
- **1 局（1 episode）**：从 `env.reset()` 开局，到杆子倒掉或撑满 500 步结束。

刚训练时，模型还很笨，一局可能只撑 **20 步**杆就倒了；练好之后，一局能撑满 **500 步**。

---

### 2. 对照你的代码，它是怎么“攒”的？

看你代码里的 `ROLLOUT_STEPS = 2048` 和 `while collected_steps < ROLLOUT_STEPS:`：

**前期（模型还很菜，一局约 20 步）：**
1. 第 1 局：推了 18 步杆倒了 → 存进 `batch_*` 列表，`collected_steps = 18`（不够 2048，继续！）
2. 第 2 局：`env.reset()` 重开，推了 25 步杆倒了 → 追加进列表，`collected_steps = 43`（还不够，继续！）
3. ……连着玩到第 90 局，累计到了 `2035` 步；
4. 第 91 局：推了 27 步杆倒了 → `collected_steps = 2062`（**终于 ≥ 2048 了，跳出采样循环！**）

**后期（模型很强了，每局都能撑满 500 步）：**
- 只需要连着玩 **5 局**（5 × 500 = `2500` 步 ≥ 2048），就凑够出循环了。

> **一个小细节（针对你这段代码）**：  
> 因为你的代码是**等一整局打完**（先算完这一局的 GAE），再检查 `collected_steps < 2048`，所以每次实际攒出来的总数通常是 **略大于 2048**（比如 `2062` 或 `2500`），而不是死卡在恰好 2048。

---

### 3. 为什么非要攒到 2048 步才更新？

1. **单步/单局太不稳定**：只拿 20 步来算梯度，运气好坏波动极大，优势标准化 `(A - mean) / std` 也不准。攒够 ~2048 步，里面既有稳住的片段也有翻车的片段，算出来的平均值和标准差才靠谱。
2. **刚好配对后面的 `256` 小批量**：
   - 你后面的超参数设的是 `MINIBATCH_SIZE = 256`、`UPDATE_EPOCHS = 10`；
   - 攒够约 `2048` 步，正好能切成 `2048 ÷ 256 = 8` 个小批量；来回练 `10` 轮就是大约 `80` 次梯度更新。
3. **配合总步数 `TOTAL_TIMESTEPS = 200_000`**：
   - 大约每攒 2048 步更新一次网络，整个训练大概要做 `200,000 ÷ 2048 ≈ 97` 次大更新。

---

### 4. 攒完、更新完之后呢？

因为 PPO 是 **on-policy（同策略）** 算法：网络参数更新完之后，这 ~2048 步旧数据**直接全部扔掉**（下一轮 `batch_obs = []` 重新清空），用变强后的新策略重新去 CartPole 里再攒下一批 2048 步。

## 第 37 轮 · 提问 · 2026-12-27 18:55:27

你的意思是2048取平均是么

![msg79_1_6ae58256.png](attachments/msg79_1_6ae58256.png)

### 回答 · gemini-4-hydrogen · 2026-12-27 18:55:27 → 2026-12-27 18:55:59

**不是把 2048 步平均成 1 条数据，而是攒够 ~2048 条各自独立的样本，组成一个“临时训练集（Batch）”！**

就像老师不是“把 2048 道练习题平均成 1 道题”，而是**攒满 2048 道不同的题**再集中讲评一次。每一帧都完整保留自己的 `(画面 obs, 动作 action, 旧概率 old_log_prob, 优势 A, 目标 Return)`，谁也没被抹平。

在你的代码里，围绕这 ~2048 步数据，**哪些地方取了平均、哪些地方绝对没取平均**，分得非常清楚：

---

### 一、绝对没取平均的地方（每帧/每局各自独立）

1. **物理状态与动作（第 157–161 行）**：有的帧杆向左歪，有的帧杆向右歪，如果平均就全抵消成“竖直不动”了。所以 2048 步在列表里是 **2048 行独立记录**（形状 `(2048, 4)`）。
2. **GAE 倒序算账（第 188–206 行）**：每一局游戏打完，**单独**在自己那一局里从尾到头算 `δ`、`A` 和 `Return`，绝对不会把第 1 局和第 2 局混在一起平均。

---

### 二、真正用到了“平均”的 3 个地方

1. **定“全班平均线”（第 237 行 · 优势标准化）**
   ```python
   advantages_tensor = (advantages_tensor - advantages_tensor.mean()) / (advantages_tensor.std() + 1e-8)
   ```
   这里是对 **整批 2048 步的 `A` 求一次均值和标准差**。目的不是抹掉各步差距，而是立一根基准尺：高于这 2048 步平均水平的操作变成正数（鼓励），低于平均水平的变成负数（抑制）。

2. **算小批量梯度时取平均（第 280、286 行 · Minibatch `.mean()`）**
   并不是 2048 步一次算一个总平均梯度，而是：
   - 把这 ~2048 条记录**打乱顺序**，切成每份 **256 条**（约 `2048 ÷ 256 = 8` 份）；
   - 每次拿 **256 条**算 `actor_loss = -torch.min(...).mean()` 和 `value_loss = 0.5 * (...).mean()`——**在这 256 条上求平均梯度**，然后 `optimizer.step()` 改一次权重；
   - 整本 2048 步题库这样来回刷 **10 轮（`UPDATE_EPOCHS = 10`）**，一共做约 `8 × 10 = 80` 次参数更新。

3. **打印进度给你看（第 309 行 · `np.mean(episode_returns)`）**
   这一句只是统计这 ~2048 步里包含的几十局游戏**平均每局撑了多少分**（比如从 `21.4` 慢慢涨到 `500.0`），纯粹是打印日志让人看训练有没有变强，**不参与网络计算**。

---

### 一句话总结
**“攒 2048 步” = 凑够 2048 帧经验当一轮训练的题库**：先在整批 2048 帧里算好平均线（标准化 `A`），再拆成每组 256 帧求平均梯度更新 10 轮，更新完立刻把这 2048 帧扔掉，再去收集下一批 2048 帧。
