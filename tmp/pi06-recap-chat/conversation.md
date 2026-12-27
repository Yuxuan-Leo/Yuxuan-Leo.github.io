# 解读π0.6演示架构图

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`d222ee58-a188-4ae6-8977-95d2c64d0938`  
> 导出时间：2026-12-27 08:16（北京时间）  
> 最后更新：2026-12-26 19:45:48（北京时间）  
> 18 轮提问、23 次回答（1 次出错、3 次中止）、15 个交互图、14 个附件

---

## 第 1 轮 · 提问 · 2026-12-25 09:32:12

这个是π0.6的演示架构图 你解读一下哈

附件：[pi06_recap_flow.html](attachments/pi06_recap_flow.html)

### 回答 · glm-5.3-flash · 2026-12-25 09:32:12 → 2026-12-25 09:43:06

我先快速核实两个细节（裁判 V 的档位设计、重训时是否冻结大脑），然后给你完整解读。

好的，这张图把 π*0.6 的核心方法 **RECAP**（RL with Experience and Corrections via Advantage-conditioned Policies）画成了一个六步闭环。先给你一张我梳理后的总览图，再逐块拆解：

```html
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
```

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


---

## 第 2 轮 · 提问 · 2026-12-25 10:31:50

解读后渲染出来

### 回答 · glm-5.3-flash · 2026-12-25 10:31:50 → 2026-12-25 10:50:17

好的，我把这份 HTML 演示稿的内容完整复刻成两个可交互的图：上面是「六步闭环」逐步动画（可上一步/下一步/暂停/重播，第 4 步还能切换四种场景算 A），下面是补充的「I=1 vs I=0」对比。

```html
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
```

操作提示：用底部圆点或「上一步/下一步」切步，「重播本步」重看动画；**第 4 步记得点「快且稳 / 原地磨蹭 / 双峰悬 / 碰倒败」四个按钮**，A 的正负会跟着变（双峰悬还能切换“下一秒救回 / 翻车”）。

接着是原图下半部分的补充说明——同一个模型、同一帧画面，I 拨片决定走哪套套路：

```html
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
```

两个图合起来，就是原 HTML 那份演示稿的完整逻辑：

- **六步闭环**（第一个图）：示范打底 → 真机存录像（1000 帧 = 1000 个 r）→ 上帝视角倒推教裁判 V（201 选 1，201 是档数不是帧数）→ Σ(50 个 r) + 后 − 前算优势 A → 红叉挡梯度、只重训 860M 小脑 → 锁死 I=1 高速部署（成功率 90%+、吞吐 2.2x+）。
- **I=1 / I=0 机制**（第二个图）：部署视角看“同一画面、两套套路”；训练视角看 RECAP 的关键取舍——不混桶、不删数据，而是把坏轨迹收进 I=0 回收桶贴上 A<0 标签，让小脑既长记性又不污染高分输出。这与论文口径一致：好坏数据全用，只告诉模型哪些是好哪些是坏（[PI 官方博客](https://www.pi.website/blog/pistar06)、论文 arXiv:2511.14759）。

原图里具体数字（45%、2.2x、90%+）沿用了演示稿的呈现，方向与论文一致，精确值以官方博客为准。


---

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


---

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


---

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


---

## 第 6 轮 · 提问 · 2026-12-26 14:11:15

注意一下公式Latex和排版啊

### 回答 · gemini-4-hydrogen · 2026-12-26 14:11:15 → 2026-12-26 14:27:57 · 出错

（本次回答出错，无内容）


### 回答 · gemini-4-hydrogen · 2026-12-26 14:28:00 → 2026-12-26 14:28:36 · 已中止

（本次回答已中止，无内容）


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


---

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


---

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


---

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


---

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


---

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


---

## 第 12 轮 · 提问 · 2026-12-26 17:15:45

OK 把第一步加上形成一个完整闭环

### 回答 · gemini-4-hydrogen · 2026-12-26 17:15:45 → 2026-12-26 17:33:18 · 已中止

（本次回答已中止，无内容）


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


### 回答 · gemini-4-hydrogen · 2026-12-26 17:33:28 → 2026-12-26 17:36:10

已把**第 1～6 步完整闭环**接起来了，全套使用标准数学排版，且保留每一阶段最核心的可交互控制：

1. **① 示范与攒录像（第 1–2 步）**：上方可切换「**第 0 轮（人类示范打底，约 45%）**」与「**第 $k$ 轮（新版回流跑批，90%+）**」，展示 4B 大脑 $\mathbf{h}_\phi$ + 860M 小脑 $\pi_\theta$ 前向控臂（无梯度），把成败、救场与逐帧成本 $r_k$ 存入经验池 $\mathcal{D}$。
2. **② 倒推教裁判 $V$（第 3–4.1 步）**：拖动帧号 $t$ 滑杆，看如何从第 1000 帧结局“上帝视角”倒推标准答案 $b_t^*$，只喂单帧 $\mathbf{o}_t$ 训 670M 裁判做“201 选 1”，再通过加权平均算出连续进度分 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)$。
3. **③ 对账贴标签（第 4.2–4.3 步）**：看混合录像如何经过 $A_t = \sum r_k + \Delta V$ 与门槛 $\epsilon_\ell$，被粒子流劈进 $I_t=1$ 纯净正样本池与 $I_t=0$ 错题回收桶。
4. **④ 分流离线重训（第 5 步）**：对比「普通模仿」「直接删坏数据」「RECAP」的本质差异，红叉 $\operatorname{sg}[\cdot]$ 阻断梯度使 $\nabla_\phi \mathcal{L} = \mathbf{0}$，护住 4B 大脑只更新 860M 小脑参数 $\theta$。
5. **⑤ 部署与飞轮回流（第 6 步 → ①）**：锁死 $I=1$、裁判退场、拖动 $\beta$ 看 CFG 如何把速度场推离 $I=0$ 坏动作区；最后点右下角的「**带新版策略回到 ① 继续攒新录像 ↻**」，会自动切到「第 $k$ 轮回流模式」回到第一步，真正跑通整个闭环。

本轮生成的交互图：

- [pi06_recap_full_closed_loop](widgets/14_pi06_recap_full_closed_loop.html)


---

## 第 13 轮 · 提问 · 2026-12-26 17:33:28

你想多了 我的意思是 你再把4.1加进来就行

![msg27_1_f193995c.png](attachments/msg27_1_f193995c.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 17:35:03 → 2026-12-26 17:37:14

明白！就是保留你截图里那个**精华三阶段闭环图**的画风和公式排版，把 **第 4.1 步（$p_b \to V$）** 直接加到第 1 步，变成下面这 **四阶段无缝闭环**：

1. **4.1 求重心（$p_b \to V$）**：裁判 $V_\varphi$ 对单帧 $\mathbf{o}_t$ 投 201 档概率票，按刻度 $v(b) = \frac{b}{200}-1$ 加权求重心成唯一实数 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t,\ell)$；可拖左峰翻车风险 $p_{\mathrm{fail}}$ 对比重心与 $\mathrm{argmax}$ 的断崖区别。
2. **4.2–4.3 打标（$V \to A_t \to I_t$）**：把两帧之差 $\Delta V$ 与 50 帧实际成本 $\sum r_k$ 合并成 $A_t$，与门槛 $\epsilon_\ell$ 对比劈成 $I_t=1$ 正样本池和 $I_t=0$ 错题回收桶（人工救场强制进 $I=1$）。
3. **第 5 步重训（护大脑改小脑）**：保留好坏两路数据，用 $\mathrm{sg}[\mathbf{h}_\phi]$ 阻断梯度保住 4B VLM，只更新 860M 小脑动作专家 $\theta$（支持对比普通模仿 / 删坏数据 / RECAP）。
4. **第 6 步部署（锁 $I=1$ + CFG）**：裁判 $V$ 下班零延迟，锁死 $I=1$ 且拖 $\beta$ 可调 CFG 推离 $I=0$ 坏动作流场，新录像再回流刷新 $V_\varphi$（回到 4.1）。

本轮生成的交互图：

- [pi06_step4_to_6_complete_loop](widgets/13_pi06_step4_to_6_complete_loop.html)


---

## 第 14 轮 · 提问 · 2026-12-26 17:39:34

给我变成Latex形式

![msg30_1_81506789.png](attachments/msg30_1_81506789.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 17:39:34 → 2026-12-26 17:40:57

已把你截图里那张流程图的全部变量与公式（原本的 `o_t`、`A_t`、`ε_ℓ`、`Σr_k`、`I_t`）全部重排为规范的数学排版，并补上了对应符号（如冻结梯度 $\nabla_\phi \mathcal{L} = \mathbf{0}$、止梯度 $\mathrm{sg}[\cdot]$、前向特征 $\mathbf{h}_\phi$ 与参数 $\theta$）：

- **4.1 → 4.3 汇总贴标**：将起点估值 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_t, \ell)$、$1$ 秒后估值 $V^{\pi_{\mathrm{ref}}}(\mathbf{o}_{t+50}, \ell)$ 与 $50$ 帧累计成本 $\sum_{k=t}^{t+49} r_k$ 对账算出 $A_t$，对照 $\epsilon_\ell$ 生成 $I_t \in \{0, 1\}$。
- **第 5 步离线重训**：带着 $(\mathbf{o}_t, \ell, I_t, \mathbf{a}_t)$ 同时喂入正负样本，利用 $\mathrm{sg}[\cdot]$ 阻断梯度保住 $4\text{B}$ 大脑 VLM（$\nabla_\phi \mathcal{L} = \mathbf{0}$），只更新 $860\text{M}$ 小脑参数 $\theta$。
- **第 6 步与循环**：锁死 $I = 1$ 上机以 $50\,\text{Hz}$ 执行（裁判 $V$ 退场），新版策略 $\pi_{j+1}$ 跑出的新录像再回流刷新 $V$ 与小脑。

本轮生成的交互图：

- [pi06_after_step4_1_flow_latex](widgets/15_pi06_after_step4_1_flow_latex.html)
---

## 第 15 轮 · 提问 · 2026-12-26 18:07:29

讲讲这两个4.1 4.2的流程 详细讲解

![msg32_1_95dce5c3.png](attachments/msg32_1_95dce5c3.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 18:07:29 → 2026-12-26 18:08:32

先用一张时间轴对照图把 **4.1** 和 **4.2** 的分工与对齐关系摆清楚，再逐条拆解每一步的细节。

```html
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
```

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


---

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


---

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


---

## 第 18 轮 · 提问 · 2026-12-26 19:38:36

这个怎么算的呢

![msg38_1_be852d17.png](attachments/msg38_1_be852d17.png)

### 回答 · gemini-4-hydrogen · 2026-12-26 19:38:36 → 2026-12-26 19:45:21 · aborted

（本次回答已中止，无内容）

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
