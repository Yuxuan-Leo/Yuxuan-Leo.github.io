# LaTeX 排版符号速查

> 香港中文大学（深圳）AI 服务平台 <https://ai.cuhk.edu.cn/chat/> 对话存档  
> 对话 ID：`6f4fe0a5-49d6-4e20-b543-7a3f06b71f22`  
> 导出时间：2027-01-02 20:16:40（北京时间）  
> 最后更新：2027-01-02 19:11:15（北京时间）  
> 16 轮提问、16 次回答、57 个交互图、8 个附件

---

## 第 1 轮 · 提问 · 2027-01-02 14:57:51

给文件的每一页都翻译成中文 格式尽可能贴近原版 html 形式，标注图 1 图 2......按顺序给我

- 附件：[03_cs224r_policy_gradients_2025.pdf](attachments/note_4201ac8c.html)

### 回答 · gemini-4-hydrogen · 2027-01-02 14:57:51 → 2027-01-02 15:00:56 · aborted

以下为您按原版幻灯片顺序（第 1 页至第 28 页）逐页翻译并还原排版的中文 HTML 文件。

> **说明**：我已对照原 PDF 渲染图像修正了文本层解析中的几处错漏（包括第 5、27 页嵌入截图造成的杂乱识别文本，第 17 页的分段奖励公式，第 20、24 页被识别乱码的梯度更新步骤，以及第 25 页末缺失的 $\delta$ 符号），并将全篇图片与示意图按顺序统一标注为 **图 1** 至 **图 17**。

您可以直接将下面的代码保存为 `.html` 文件并在浏览器中打开（支持离线查看与直接打印为 PDF）：

```html title="03_cs224r_policy_gradients_2025_zh.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>策略梯度（Policy Gradients）— CS 224R（中文翻译版）</title>
  <style>
    :root {
      --bg-page: #eef1f5;
      --slide-bg: #ffffff;
      --text-main: #1f2328;
      --text-muted: #59636e;
      --accent-blue: #2563eb;
      --accent-blue-soft: #cfe2f3;
      --accent-pink-soft: #f4dce6;
      --accent-pink-text: #8b2656;
      --accent-green: #1f883d;
      --accent-red: #b42318;
      --accent-orange: #d95f43;
      --accent-teal: #1d7a8c;
      --box-gray: #efefef;
      --box-yellow: #fdf3d7;
      --box-pink: #fde8e8;
      --box-green: #d9f2d9;
      --highlight-cyan: #c8ebee;
      --border-light: #d0d7de;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 28px 16px 60px;
      background: var(--bg-page);
      color: var(--text-main);
      font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.55;
    }

    .deck-header {
      max-width: 1080px;
      margin: 0 auto 24px;
      padding: 14px 20px;
      background: #fff;
      border-radius: 10px;
      border: 1px solid var(--border-light);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }

    .deck-header h1 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .deck-header span {
      font-size: 13px;
      color: var(--text-muted);
    }

    .deck {
      max-width: 1080px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 28px;
    }

    .slide {
      position: relative;
      background: var(--slide-bg);
      border-radius: 8px;
      box-shadow: 0 4px 18px rgba(15, 23, 42, 0.08);
      border: 1px solid #e2e8f0;
      aspect-ratio: 16 / 9;
      padding: 40px 54px 44px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      overflow: hidden;
    }

    .slide-badge {
      position: absolute;
      top: 10px;
      right: 14px;
      font-size: 11px;
      color: #8b949e;
      background: #f6f8fa;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid #e5e7eb;
    }

    .slide-title {
      font-size: 34px;
      font-weight: 400;
      margin: 0 0 14px 0;
      letter-spacing: -0.01em;
      color: #111;
    }

    .slide-subtitle {
      font-size: 20px;
      color: var(--text-muted);
      margin: -6px 0 18px 0;
      font-weight: 400;
    }

    .slide-center {
      justify-content: center;
      align-items: center;
      text-align: center;
    }

    .slide-footer-num {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 13px;
      color: #555;
    }

    .slide-footnote {
      position: absolute;
      bottom: 12px;
      left: 20px;
      font-size: 12px;
      color: #666;
    }

    .two-col {
      display: grid;
      grid-template-columns: 1.25fr 0.95fr;
      gap: 28px;
      align-items: start;
      flex: 1;
    }

    .two-col-even {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      align-items: start;
      flex: 1;
    }

    .two-col-img-left {
      display: grid;
      grid-template-columns: 0.72fr 1.48fr;
      gap: 28px;
      align-items: start;
      flex: 1;
    }

    p {
      margin: 8px 0;
      font-size: 18px;
    }

    ul, ol {
      margin: 8px 0;
      padding-left: 26px;
      font-size: 18px;
    }

    li {
      margin: 6px 0;
    }

    .small {
      font-size: 15px;
    }

    .muted {
      color: var(--text-muted);
    }

    .green { color: var(--accent-green); }
    .red { color: var(--accent-red); }
    .orange { color: var(--accent-orange); }
    .blue { color: var(--accent-blue); }
    .teal { color: var(--accent-teal); }
    .pink-text { color: var(--accent-pink-text); }

    .hl-cyan {
      background: var(--highlight-cyan);
      padding: 2px 6px;
      border-radius: 6px;
      display: inline-block;
    }

    .hl-green {
      background: var(--box-green);
      padding: 3px 8px;
      border-radius: 8px;
      display: inline-block;
    }

    .box-gray {
      background: var(--box-gray);
      border-radius: 12px;
      padding: 14px 20px;
    }

    .box-yellow {
      background: var(--box-yellow);
      border-radius: 12px;
      padding: 14px 20px;
    }

    .box-pink {
      background: var(--box-pink);
      border-radius: 12px;
      padding: 16px 20px;
    }

    .box-green {
      background: var(--box-green);
      border-radius: 12px;
      padding: 12px 18px;
    }

    .box-red-outline {
      background: #fff5f5;
      border: 2.5px solid #ef6c57;
      padding: 14px 18px;
    }

    .figure-card {
      border: 1.5px dashed #94a3b8;
      background: #f8fafc;
      border-radius: 10px;
      padding: 12px 14px;
      text-align: center;
    }

    .figure-label {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      color: #1e3a8a;
      background: #dbeafe;
      padding: 2px 9px;
      border-radius: 999px;
      margin-bottom: 6px;
    }

    .figure-desc {
      font-size: 13px;
      color: #475569;
      margin: 4px 0 0;
      text-align: left;
      line-height: 1.45;
    }

    .math-block {
      margin: 10px 0;
      font-size: 18px;
      overflow-x: auto;
    }

    math {
      font-family: "Cambria Math", "Latin Modern Math", "STIX Two Math", "Times New Roman", serif;
      font-size: 1.05em;
    }

    .strike-red {
      position: relative;
      display: inline-block;
    }

    .strike-red::after {
      content: "";
      position: absolute;
      left: -2px;
      right: -2px;
      top: 50%;
      border-top: 2.5px solid #dc2626;
      transform: rotate(-12deg);
    }

    .cycle-box-blue {
      background: var(--accent-blue-soft);
      color: #1b4f8c;
      border-radius: 14px;
      padding: 14px 20px;
      text-align: center;
      font-size: 18px;
      font-weight: 500;
    }

    .cycle-box-pink {
      background: var(--accent-pink-soft);
      color: var(--accent-pink-text);
      border-radius: 14px;
      padding: 14px 20px;
      text-align: center;
      font-size: 18px;
      font-weight: 500;
    }

    .check-green { color: #2da44e; font-weight: bold; }
    .check-lightgreen { color: #82c91e; font-weight: bold; }
    .check-yellow { color: #f59f00; font-weight: bold; }
    .cross-orange { color: #e8590c; font-weight: bold; }

    .underline-blue {
      border-bottom: 3px solid #3b82f6;
      padding-bottom: 2px;
    }

    .underline-pink {
      border-bottom: 3px solid #c026d3;
      padding-bottom: 2px;
    }

    .underline-green {
      border-bottom: 3px solid #22c55e;
      padding-bottom: 2px;
    }

    .underline-amber {
      border-bottom: 3px solid #f59e0b;
      padding-bottom: 2px;
    }

    @media (max-width: 900px) {
      .slide {
        aspect-ratio: auto;
        padding: 28px 22px 42px;
      }
      .two-col, .two-col-even, .two-col-img-left {
        grid-template-columns: 1fr;
      }
      .slide-title { font-size: 26px; }
      p, ul, ol { font-size: 16px; }
    }

    @media print {
      body { background: #fff; padding: 0; }
      .deck-header { display: none; }
      .deck { gap: 0; }
      .slide {
        box-shadow: none;
        border: none;
        border-radius: 0;
        page-break-after: always;
        height: 100vh;
      }
    }
  </style>
</head>
<body>

  <header class="deck-header">
    <h1>CS 224R：策略梯度（Policy Gradients）— 逐页中文翻译（HTML 还原版）</h1>
    <span>共 28 页 · 按原版顺序标注 图 1 — 图 17</span>
  </header>

  <main class="deck">

    <!-- 第 1 页 -->
    <section class="slide slide-center" id="page-1">
      <span class="slide-badge">第 1 页</span>
      <div style="font-size: 56px; font-weight: 400; margin-bottom: 18px;">策略梯度</div>
      <div style="font-size: 28px; color: var(--text-muted); margin-bottom: 14px;">Policy Gradients</div>
      <div style="font-size: 30px; color: #333;">CS 224R</div>
      <div class="slide-footer-num">1</div>
    </section>

    <!-- 第 2 页 -->
    <section class="slide slide-center" id="page-2">
      <span class="slide-badge">第 2 页</span>
      <h2 class="slide-title" style="margin-bottom: 28px;">课程提醒</h2>
      <ul style="text-align: left; font-size: 22px; line-height: 1.8;">
        <li>开始组建期末项目小组（分组意向问卷下周三截止）</li>
        <li>第一次作业（Homework 1）已发布，4 月 18 日（周五）截止</li>
      </ul>
      <div class="slide-footer-num">2</div>
    </section>

    <!-- 第 3 页 -->
    <section class="slide" id="page-3">
      <span class="slide-badge">第 3 页</span>
      <h2 class="slide-title" style="text-align: center;">回顾（Recap）</h2>
      <div style="font-size: 19px; line-height: 1.7;">
        <p><em>状态</em> <strong>s</strong><sub><em>t</em></sub> —— 时刻 <em>t</em> 时的“世界”状态</p>
        <p><em>动作</em> <strong>a</strong><sub><em>t</em></sub> —— 在时刻 <em>t</em> 采取的决策</p>
        <p><em>轨迹</em> <em>τ</em> —— 状态/观测与动作的序列</p>
        <p style="margin-left: 72px;"><strong>(s<sub>1</sub>, a<sub>1</sub>, s<sub>2</sub>, a<sub>2</sub>, …, s<sub><em>T</em></sub>, a<sub><em>T</em></sub>)</strong></p>
        <p><em>奖励函数</em> <em>r</em>(<strong>s</strong>, <strong>a</strong>) —— 状态-动作对 (<strong>s</strong>, <strong>a</strong>) 有多好？</p>
        <p><em>策略</em> <em>π</em>(<strong>a</strong>|<strong>s</strong>) 或 <em>π</em>(<strong>a</strong>|<strong>o</strong>) —— 行为模式，通常是我们试图学习的对象</p>
      </div>
      <div style="text-align: center; margin-top: 10px;">
        <p style="font-size: 20px;"><strong>目标：</strong>学习策略 <em>π<sub>θ</sub></em>，以最大化奖励总和的<em>期望</em>：</p>
        <div class="math-block">
          <math display="block">
            <munder><mi>max</mi><mi>θ</mi></munder>
            <msub><mi mathvariant="double-struck">E</mi><mrow><mi>τ</mi><mo>∼</mo><msub><mi>p</mi><mi>θ</mi></msub><mo>(</mo><mi>τ</mi><mo>)</mo></mrow></msub>
            <mfenced open="[" close="]">
              <mrow>
                <munderover><mo>∑</mo><mi>t</mi><mi>T</mi></munderover>
                <mi>r</mi><mo>(</mo><msub><mi mathvariant="bold">s</mi><mi>t</mi></msub><mo>,</mo><msub><mi mathvariant="bold">a</mi><mi>t</mi></msub><mo>)</mo>
              </mrow>
            </mfenced>
          </math>
        </div>
        <div class="math-block" style="font-size: 17px;">
          其中&nbsp;
          <math>
            <mi>p</mi><mo>(</mo><msub><mi mathvariant="bold">s</mi><mn>1</mn></msub><mo>,</mo><msub><mi mathvariant="bold">a</mi><mn>1</mn></msub><mo>,</mo><mo>…</mo><mo>,</mo><msub><mi mathvariant="bold">s</mi><mi>T</mi></msub><mo>,</mo><msub><mi mathvariant="bold">a</mi><mi>T</mi></msub><mo>)</mo>
            <mo>=</mo>
            <mi>p</mi><mo>(</mo><msub><mi mathvariant="bold">s</mi><mn>1</mn></msub><mo>)</mo>
            <munder><mo>∏</mo><mi>t</mi></munder>
            <msub><mi>π</mi><mi>θ</mi></msub><mo>(</mo><msub><mi mathvariant="bold">a</mi><mi>t</mi></msub><mo>|</mo><msub><mi mathvariant="bold">s</mi><mi>t</mi></msub><mo>)</mo>
            <mi>p</mi><mo>(</mo><msub><mi mathvariant="bold">s</mi><mrow><mi>t</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>|</mo><msub><mi mathvariant="bold">s</mi><mi>t</mi></msub><mo>,</mo><msub><mi mathvariant="bold">a</mi><mi>t</mi></msub><mo>)</mo>
          </math>
        </div>
      </div>
      <div class="slide-footer-num">3</div>
    </section>

    <!-- 第 4 页 -->
    <section class="slide" id="page-4">
      <span class="slide-badge">第 4 页</span>
      <h2 style="text-align: center; font-weight: 400; font-size: 26px; margin-top: 8px;">基于示教数据的模仿学习（Imitation learning from demonstrations <math><mi mathvariant="script">D</mi></math>）</h2>
      <div class="math-block" style="text-align: center; margin: 10px 0 22px;">
        <math display="block">
          <munder><mi>min</mi><mi>θ</mi></munder>
          <mo>−</mo>
          <msub><mi mathvariant="double-struck">E</mi><mrow><mo>(</mo><mi mathvariant="bold">s</mi><mo>,</mo><mi mathvariant="bold">a</mi><mo>)</mo><mo>∼</mo><mi mathvariant="script">D</mi></mrow></msub>
          <mo>[</mo><mi>log</mi><msub><mi>π</mi><mi>θ</mi></msub><mo>(</mo><mi mathvariant="bold">a</mi><mo>∣</mo><mi mathvariant="bold">s</mi><mo>)</mo><mo>]</mo>
        </math>
      </div>
      <div style="text-align: center; font-size: 21px; line-height: 1.8; margin-bottom: 26px;">
        <div class="green">+ 简单、可扩展的方法，用于学习高性能行为</div>
        <div class="red">- 无法超越示教者，也不能从实际练习中持续改进</div>
      </div>
      <div class="box-red-outline" style="width: 460px; margin: 0 auto;">
        <div class="orange" style="font-size: 14px; margin-bottom: 6px;">定义（Definitions）</div>
        <p style="font-size: 18px; margin: 6px 0;"><strong><em>离线（offline）</em>：</strong>仅使用已有数据集，不使用来自所学策略的新数据</p>
        <p style="font-size: 18px; margin: 6px 0;"><strong><em>在线（online）</em>：</strong>使用来自所学策略的新采集数据</p>
      </div>
      <div class="slide-footer-num">4</div>
    </section>

    <!-- 第 5 页 -->
    <section class="slide" id="page-5">
      <span class="slide-badge">第 5 页</span>
      <h2 class="slide-title" style="text-align: center;">今日课程计划</h2>
      <div class="two-col" style="grid-template-columns: 1.45fr 0.75fr; margin-top: 6px;">
        <div>
          <p style="font-size: 20px;"><strong>策略梯度（Policy gradients）：</strong>我们的第一个<strong>在线强化学习（online RL）</strong>算法</p>
          <ol style="font-size: 19px; line-height: 1.65;">
            <li>同策略（On-policy）策略梯度
              <ol type="a">
                <li>策略梯度的推导与直觉理解</li>
                <li>完整算法流程</li>
                <li>如何改进——因果性（causality）与基线（baselines）</li>
              </ol>
            </li>
            <li>异策略（Off-policy）策略梯度
              <ol type="a">
                <li>重要性采样（Importance sampling）</li>
                <li>KL 散度约束（KL constraints）</li>
              </ol>
            </li>
          </ol>
          <div style="margin-top: 18px; margin-left: 72px;">
            <p style="font-size: 19px; font-weight: 600;">核心学习目标：</p>
            <ul style="font-size: 18px;">
              <li>理解策略梯度背后的核心直觉</li>
              <li>掌握如何实现策略梯度，以及何时使用它</li>
            </ul>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <div style="font-size: 18px;">以下应用的基础：</div>
          <div class="figure-card">
            <span class="figure-label">图 1</span>
            <svg viewBox="0 0 240 110" width="100%" height="96" aria-label="宇树人形机器人示意图">
              <rect width="240" height="110" rx="6" fill="#cbd5e1" />
              <rect x="0" y="75" width="240" height="35" fill="#94a3b8" />
              <circle cx="135" cy="24" r="10" fill="#1e293b" />
              <rect x="131" y="21" width="8" height="4" rx="2" fill="#38bdf8" />
              <rect x="122" y="36" width="26" height="30" rx="5" fill="#e2e8f0" stroke="#334155" stroke-width="2" />
              <line x1="122" y1="40" x2="108" y2="62" stroke="#334155" stroke-width="5" stroke-linecap="round" />
              <line x1="148" y1="40" x2="162" y2="62" stroke="#334155" stroke-width="5" stroke-linecap="round" />
              <line x1="128" y1="66" x2="122" y2="96" stroke="#334155" stroke-width="6" stroke-linecap="round" />
              <line x1="142" y1="66" x2="148" y2="96" stroke="#334155" stroke-width="6" stroke-linecap="round" />
            </svg>
            <p class="figure-desc"><strong>照片：</strong>宇树科技（Unitree）双足人形机器人在室内行走演示（原标注：Source: Unitree）。</p>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: center;">
            <div style="font-size: 17px; text-align: center;">+ 默认项目（default project）的一部分</div>
            <div class="figure-card" style="padding: 8px 10px;">
              <span class="figure-label">图 2</span>
              <p class="figure-desc" style="font-size: 12px;"><strong>界面截图：</strong>大语言模型（ChatGPT）推理与编写 Python/NumPy 向量化代码的对话界面（体现 RLHF/策略梯度是推理大模型训练的基础）。</p>
            </div>
          </div>
        </div>
      </div>
      <div class="slide-footer-num">5</div>
    </section>

    <!-- 第 6 页 -->
    <section class="slide" id="page-6">
      <span class="slide-badge">第 6 页</span>
      <h2 class="slide-title" style="text-align: center;">在线强化学习（Online RL）流程概览</h2>
      <p style="font-size: 21px; margin-bottom: 24px;">首先：初始化策略 <span class="small">（随机初始化、通过模仿学习初始化、或采用启发式规则）</span></p>

      <div class="figure-card" style="flex: 1; display: flex; flex-direction: column; justify-content: center; background: #fff; border-color: #cbd5e1;">
        <div><span class="figure-label">图 3</span></div>
        <div style="display: grid; grid-template-columns: 1.05fr 2fr; gap: 18px; align-items: center; padding: 8px;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px;">
            <svg viewBox="0 0 36 160" width="28" height="140">
              <path d="M 30 30 Q 4 80 30 130" fill="none" stroke="#555" stroke-width="2" />
              <polygon points="30,30 22,34 27,40" fill="#555" />
            </svg>
            <div style="display: flex; flex-direction: column; gap: 34px; width: 210px;">
              <div class="cycle-box-blue">运行策略以收集<br/>一批数据</div>
              <div class="cycle-box-pink">利用这批数据<br/>改进策略</div>
            </div>
            <svg viewBox="0 0 36 160" width="28" height="140">
              <path d="M 6 30 Q 32 80 6 130" fill="none" stroke="#555" stroke-width="2" />
              <polygon points="6,130 14,126 9,120" fill="#555" />
            </svg>
          </div>

          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; text-align: center;">
            <div>
              <div style="font-size: 18px; margin-bottom: 6px;">第 1 轮迭代（iteration 1）</div>
              <svg viewBox="0 0 180 140" width="100%">
                <ellipse cx="90" cy="70" rx="84" ry="64" fill="#ebebeb" />
                <path d="M 28 115 C 45 95, 75 75, 70 30" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 36 118 C 60 110, 90 80, 118 35" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 32 108 C 5 80, 75 45, 145 75" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 42 124 C 85 128, 120 110, 142 90" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <text x="64" y="25" fill="#e8590c" font-size="16" font-weight="bold">✗</text>
                <text x="115" y="28" fill="#f59f00" font-size="16" font-weight="bold">✓</text>
                <text x="148" y="75" fill="#f59f00" font-size="16" font-weight="bold">✓</text>
                <text x="145" y="96" fill="#e8590c" font-size="16" font-weight="bold">✗</text>
              </svg>
            </div>
            <div>
              <div style="font-size: 18px; margin-bottom: 6px;">第 2 轮迭代（iteration 2）</div>
              <svg viewBox="0 0 180 140" width="100%">
                <ellipse cx="90" cy="70" rx="84" ry="64" fill="#ebebeb" />
                <path d="M 25 112 C 55 85, 80 65, 108 32" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 30 116 C 65 92, 95 70, 122 36" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 35 120 C 75 100, 105 78, 138 48" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 40 124 C 82 108, 118 85, 145 60" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <text x="104" y="28" fill="#e8590c" font-size="16" font-weight="bold">✗</text>
                <text x="122" y="32" fill="#f59f00" font-size="16" font-weight="bold">✓</text>
                <text x="138" y="45" fill="#82c91e" font-size="16" font-weight="bold">✓</text>
                <text x="146" y="58" fill="#82c91e" font-size="16" font-weight="bold">✓</text>
              </svg>
            </div>
            <div>
              <div style="font-size: 18px; margin-bottom: 6px;">第 3 轮迭代（iteration 3）</div>
              <svg viewBox="0 0 180 140" width="100%">
                <ellipse cx="90" cy="70" rx="84" ry="64" fill="#ebebeb" />
                <path d="M 25 114 C 65 105, 100 62, 144 38" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 30 116 C 70 108, 106 68, 146 44" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 35 118 C 75 110, 112 74, 148 52" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <path d="M 40 120 C 82 114, 118 82, 152 62" fill="none" stroke="#1d6fa5" stroke-width="2.2" />
                <text x="142" y="35" fill="#82c91e" font-size="16" font-weight="bold">✓</text>
                <text x="146" y="43" fill="#82c91e" font-size="16" font-weight="bold">✓</text>
                <text x="149" y="52" fill="#82c91e" font-size="16" font-weight="bold">✓</text>
                <text x="153" y="61" fill="#82c91e" font-size="16" font-weight="bold">✓</text>
              </svg>
            </div>
          </div>
        </div>
        <p class="figure-desc"><strong>示意图：</strong>左侧为“运行策略采集批量数据 ↔ 利用该批数据改进策略”的在线闭环；右侧展示策略经 3 轮迭代后，采样轨迹由分散和失败（橙叉/黄勾）逐步集中为高奖励成功轨迹（绿勾）。</p>
      </div>
      <div class="slide-footer-num">6</div>
    </section>

    <!-- 第 7 页 -->
    <section class="slide" id="page-7">
      <span class="slide-badge">第 7 页</span>
      <h2 class="slide-title">评估强化学习目标函数（Evaluating the RL objective）</h2>
      <div class="two-col" style="margin-top: 10px;">
        <div>
          <div class="math-block" style="margin-bottom: 26px;">
            <math display="block">
              <msup><mi>θ</mi><mo>⋆</mo></msup>
              <mo>=</mo>
              <mi>arg</mi><munder><mi>max</mi><mi>θ</mi></munder>
              <munder>
                <munder>
                  <mrow>
                    <msub><mi>E</mi><mrow><mi>τ</mi><mo>∼</mo><msub><mi>p</mi><mi>θ</mi></msub><mo>(</mo><mi>τ</mi><mo>)</mo></mrow></msub>
                    <mfenced open="[" close="]">
                      <mrow><munder><mo>∑</mo><mi>t</mi></munder><mi>r</mi><mo>(</mo><msub><mi mathvariant="bold">s</mi><mi>t</mi></msub><mo>,</mo><msub><mi mathvariant="bold">a</mi><mi>t</mi></msub><mo>)</mo></mrow>
                    </mfenced>
                  </mrow>
                  <mo>⏟</mo>
                </munder>
                <mrow><mi>J</mi><mo>(</mo><mi>θ</mi><mo>)</mo></mrow>
              </munder>
            </math>
          </div>
          <div class="math-block">
            <math display="block">
              <mi>J</mi><mo>(</mo><mi>θ</mi><mo>)</mo>
              <mo>=</mo>
              <msub><mi>E</mi><mrow><mi>τ</mi><mo>∼</mo><msub><mi>p</mi><mi>θ</mi></msub><mo>(</mo><mi>τ</mi><mo>)</mo></mrow></msub>
              <mfenced open="[" close="]">
                <mrow><munder><mo>∑</mo><mi>t</mi></munder><mi>r</mi><mo>(</mo><msub><mi mathvariant="bold">s</mi><mi>t</mi></msub><mo>,</mo><msub><mi mathvariant="bold">a</mi><mi>t</mi></msub><mo>)</mo></mrow>
              </mfenced>
              <mo>≈</mo>
              <mfrac><mn>1</mn><mi>N</

## 第 2 轮 · 提问 · 2027-01-02 15:00:57

直接渲染出来

### 回答 · gemini-4-hydrogen · 2027-01-02 15:00:57 → 2027-01-02 15:01:57 · aborted

### 回答 · gemini-4-hydrogen · 2027-01-02 15:01:55 → 2027-01-02 15:04:09

已将 `03_cs224r_policy_gradients_2025.pdf` 的全部 28 页幻灯片直接渲染在上方，并支持**全部浏览**、**单页翻页**以及**按页码跳转**。

### 还原与校对说明
1. **图片顺序标注**：全篇插图与示意图已严格按页面出现顺序标注为 **图 1** 至 **图 17**（对应第 5、6、7、10、11、12、13、14、15、16、17、19、24、26、27 页的图像及流程图）。
2. **公式与 OCR 乱码修正**：我已逐页核对原 PDF 渲染图，补全并修正了文本层提取时的缺漏与乱码，主要包括：
   - **第 5 页与第 27 页**：原文件文本层混入了右侧 ChatGPT 截图内的无关代码文字，渲染版已按原版幻灯片排版将其归位为 **图 2** 和 **图 17** 的图片说明。
   - **第 17 页**：修正了折夹克衫任务的奖励分段函数（1 / 0.5 / 0）。
   - **第 20 页与第 24 页**：修复了算法第 2 步中被误识别为乱码的 $\nabla_\theta J(\theta)$ 与 $\{\tau^i\}$。
   - **第 25 页**：补全了底部 KL 散度约束公式缺失的右端符号 $\delta$，即 $\mathbb{E}_{\mathbf{s}\sim\pi_\theta}[D_{KL}(\pi_{\theta'}(\cdot|\mathbf{s})\|\pi_\theta(\cdot|\mathbf{s}))]\le \delta$。

本轮生成的交互图：

- [cs224r_policy_gradients_slides_zh](widgets/01_cs224r_policy_gradients_slides_zh.html)

## 第 3 轮 · 提问 · 2027-01-02 15:07:06

Latex 排版 符号

### 回答 · gemini-4-hydrogen · 2027-01-02 15:07:06 → 2027-01-02 15:09:56

已将全部 28 页幻灯片更新为**规范数学符号与公式排版**并重新渲染在上方（由于内联渲染环境不支持外链脚本，已采用原生 MathML 精确排版分式 $\frac{\cdot}{\cdot}$、上下标求和 $\sum_{t=1}^T$、连乘 $\prod_{t=1}^T$、期望 $\mathbb{E}$、梯度算子 $\nabla_\theta$、积分 $\int$、分段大括号以及约去项的斜线标记）。

如果你需要**直接包含原始 LaTeX 语法（如 `$$\nabla_\theta J(\theta)$$` + KaTeX 渲染）的可下载 `.html` 文件**以便在本地浏览器打开或打印成 PDF，告诉我一声，我可以直接为你输出完整源码。

本轮生成的交互图：

- [cs224r_policy_gradients_slides_zh_latex](widgets/02_cs224r_policy_gradients_slides_zh_latex.html)

## 第 4 轮 · 提问 · 2027-01-02 15:12:14

每一张是单独一个 html

### 回答 · gemini-4-hydrogen · 2027-01-02 15:12:14 → 2027-01-02 15:12:24 · aborted

## 第 5 轮 · 提问 · 2027-01-02 15:12:28

每一张是单独一个 html   按顺序

### 回答 · gemini-4-hydrogen · 2027-01-02 15:12:28 → 2027-01-02 15:14:29

以下为您按原版顺序生成的 **28 个独立 HTML 文件**（`slide_01.html` 至 `slide_28.html`），每页均包含完整的 HTML5 结构、贴近原版 16:9 幻灯片的排版样式、规范的 **LaTeX 数学公式（KaTeX 自动渲染）**，以及按顺序标注的 **图 1 — 图 17**：

```html title="slide_01.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 1 页 - 策略梯度（Policy Gradients）</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
    h1{font-size:52px;font-weight:400;margin:0 0 18px;color:#111}
    .sub{font-size:28px;color:#444;margin:6px 0}
    .num{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h1>策略梯度（Policy Gradients）</h1>
    <div class="sub">CS 224R</div>
    <div class="num">1</div>
  </div>
</body>
</html>
```

```html title="slide_02.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 2 页 - 课程提醒</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);display:flex;flex-direction:column;justify-content:center;align-items:center;padding:48px 72px;box-sizing:border-box}
    h2{font-size:40px;font-weight:400;margin:0 0 32px;color:#111}
    ul{font-size:22px;line-height:1.9;color:#222;text-align:left}
    .num{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>课程提醒（Course reminders）</h2>
    <ul>
      <li>开始组建期末项目小组（分组调查问卷下周三截止）</li>
      <li>第一次作业（Homework 1）已发布，4 月 18 日（周五）截止</li>
    </ul>
    <div class="num">2</div>
  </div>
</body>
</html>
```

```html title="slide_03.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 3 页 - 回顾</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 56px;box-sizing:border-box;color:#1f2328}
    h2{font-size:36px;font-weight:400;text-align:center;margin:0 0 14px}
    p{margin:7px 0;font-size:18px;line-height:1.5}
    .center{text-align:center}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>回顾（Recap）</h2>
    <p><em>状态</em> \(\mathbf{s}_t\) —— 时刻 \(t\) 时的“世界”状态</p>
    <p><em>动作</em> \(\mathbf{a}_t\) —— 在时刻 \(t\) 采取的决策</p>
    <p><em>轨迹</em> \(\tau\) —— 状态/观测与动作的序列：</p>
    <p style="margin-left:72px;">\((\mathbf{s}_1, \mathbf{a}_1, \mathbf{s}_2, \mathbf{a}_2, \ldots, \mathbf{s}_T, \mathbf{a}_T)\)</p>
    <p><em>奖励函数</em> \(r(\mathbf{s}, \mathbf{a})\) —— 状态-动作对 \((\mathbf{s}, \mathbf{a})\) 有多好？</p>
    <p><em>策略</em> \(\pi(\mathbf{a}|\mathbf{s})\) 或 \(\pi(\mathbf{a}|\mathbf{o})\) —— 行为模式，通常是我们试图学习的对象</p>
    <div class="center" style="margin-top:12px;">
      <p style="font-size:19px;"><strong>目标：</strong>学习策略 \(\pi_\theta\)，以最大化奖励总和的<em>期望</em>：</p>
      <div>$$\max_\theta \mathbb{E}_{\tau \sim p_\theta(\tau)}\left[\sum_{t=1}^{T} r(\mathbf{s}_t, \mathbf{a}_t)\right]$$</div>
      <div style="font-size:16px;">其中 \(p(\mathbf{s}_1, \mathbf{a}_1, \ldots, \mathbf{s}_T, \mathbf{a}_T) = p(\mathbf{s}_1) \prod_t \pi_\theta(\mathbf{a}_t|\mathbf{s}_t) p(\mathbf{s}_{t+1}|\mathbf{s}_t, \mathbf{a}_t)\)</div>
    </div>
    <div class="num">3</div>
  </div>
</body>
</html>
```

```html title="slide_04.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 4 页 - 基于示教数据的模仿学习</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:42px 60px;box-sizing:border-box;text-align:center;color:#1f2328}
    h2{font-size:28px;font-weight:400;margin:0 0 12px}
    .pro{color:#1f883d;font-size:21px;margin:10px 0}
    .con{color:#b42318;font-size:21px;margin:10px 0 28px}
    .def{width:480px;margin:0 auto;text-align:left;background:#fff5f5;border:2.5px solid #ef6c57;padding:16px 20px;font-size:18px;line-height:1.6}
    .def-title{color:#d95f43;font-size:14px;margin-bottom:6px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>基于示教数据 \(\mathcal{D}\) 的模仿学习</h2>
    <div style="font-size:20px;margin:12px 0 22px;">$$\min_\theta -\mathbb{E}_{(\mathbf{s},\mathbf{a})\sim \mathcal{D}}[\log \pi_\theta(\mathbf{a}\mid \mathbf{s})]$$</div>
    <div class="pro">+ 简单、可扩展的方法，用于学习高性能行为</div>
    <div class="con">- 无法超越示教者，也不能从实际练习中持续改进</div>
    <div class="def">
      <div class="def-title">定义（Definitions）</div>
      <div><em>离线（offline）</em>：仅使用已有数据集，不使用来自所学策略的新数据</div>
      <div style="margin-top:8px;"><em>在线（online）</em>：使用来自所学策略的新数据</div>
    </div>
    <div class="num">4</div>
  </div>
</body>
</html>
```

```html title="slide_05.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 5 页 - 今日课程计划</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:32px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;text-align:center;margin:0 0 16px}
    .cols{display:grid;grid-template-columns:1.45fr 0.75fr;gap:28px;align-items:start}
    p,ol,ul{font-size:18px;line-height:1.55;margin:6px 0}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:10px;text-align:center;margin-bottom:10px}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px}
    .desc{font-size:12px;color:#475569;text-align:left;margin:4px 0 0}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>今日课程计划（The plan for today）</h2>
    <div class="cols">
      <div>
        <p><strong>策略梯度（Policy gradients）：</strong>我们的第一个<strong>在线强化学习（online RL）</strong>算法</p>
        <ol>
          <li>同策略（On-policy）策略梯度
            <ol type="a">
              <li>策略梯度的推导与直觉理解</li>
              <li>完整算法</li>
              <li>如何改进——因果性与基线</li>
            </ol>
          </li>
          <li>异策略（Off-policy）策略梯度
            <ol type="a">
              <li>重要性采样</li>
              <li>KL 散度约束</li>
            </ol>
          </li>
        </ol>
        <p style="margin-top:16px;margin-left:56px;"><strong>核心学习目标：</strong></p>
        <ul style="margin-left:56px;">
          <li>理解策略梯度背后的核心直觉</li>
          <li>掌握如何实现，以及何时使用策略梯度</li>
        </ul>
      </div>
      <div>
        <div style="font-size:17px;margin-bottom:8px;">以下应用的基础：</div>
        <div class="fig">
          <span class="tag">图 1</span>
          <svg viewBox="0 0 220 90" width="100%" height="84">
            <rect width="220" height="90" rx="6" fill="#cbd5e1"/><rect y="64" width="220" height="26" fill="#94a3b8"/>
            <circle cx="115" cy="22" r="8" fill="#1e293b"/><rect x="103" y="32" width="24" height="24" rx="4" fill="#e2e8f0" stroke="#334155"/>
            <line x1="109" y1="56" x2="104" y2="80" stroke="#334155" stroke-width="5"/><line x1="121" y1="56" x2="126" y2="80" stroke="#334155" stroke-width="5"/>
          </svg>
          <p class="desc">宇树科技（Unitree）双足人形机器人行走照片（来源：Unitree）。</p>
        </div>
        <div class="fig">
          <span class="tag">图 2</span>
          <p class="desc"><strong>+ 默认项目（default project）的一部分：</strong>大语言模型（ChatGPT）推理与 Python/NumPy 向量化代码生成界面截图。</p>
        </div>
      </div>
    </div>
    <div class="num">5</div>
  </div>
</body>
</html>
```

```html title="slide_06.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 6 页 - 在线强化学习流程概览</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;text-align:center;margin:0 0 18px}
    .fig{border:1.5px dashed #94a3b8;background:#fff;border-radius:10px;padding:16px;margin-top:16px}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:8px}
    .grid{display:grid;grid-template-columns:1fr 2fr;gap:20px;align-items:center}
    .blue{background:#cfe2f3;color:#1b4f8c;border-radius:14px;padding:14px;text-align:center;font-size:17px}
    .pink{background:#f4dce6;color:#8b2656;border-radius:14px;padding:14px;text-align:center;font-size:17px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>在线强化学习（Online RL）流程概览</h2>
    <p style="font-size:20px;">首先：初始化策略 <span style="font-size:16px;color:#555;">（随机初始化、通过模仿学习初始化、或采用启发式规则）</span></p>
    <div class="fig">
      <div style="text-align:center;"><span class="tag">图 3</span></div>
      <div class="grid">
        <div style="display:flex;flex-direction:column;gap:14px;align-items:center;">
          <div class="blue" style="width:190px;">运行策略以收集<br/>一批数据</div>
          <div style="font-size:13px;color:#555;">↑ 闭环迭代 ↓</div>
          <div class="pink" style="width:190px;">利用这批数据<br/>改进策略</div>
        </div>
        <svg viewBox="0 0 540 160" width="100%">
          <text x="90" y="18" text-anchor="middle" font-size="15">第 1 轮迭代</text>
          <ellipse cx="90" cy="92" rx="78" ry="56" fill="#ebebeb"/>
          <path d="M35 128 Q68 95 66 44" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="62" y="42" fill="#e8590c" font-size="14">✗</text>
          <path d="M42 132 Q86 98 114 48" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="114" y="46" fill="#f59f00" font-size="14">✓</text>
          <path d="M48 136 Q102 120 144 96" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="145" y="98" fill="#e8590c" font-size="14">✗</text>

          <text x="270" y="18" text-anchor="middle" font-size="15">第 2 轮迭代</text>
          <ellipse cx="270" cy="92" rx="78" ry="56" fill="#ebebeb"/>
          <path d="M214 128 Q250 96 286 48" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="284" y="45" fill="#e8590c" font-size="14">✗</text>
          <path d="M220 132 Q262 102 308 58" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="310" y="58" fill="#82c91e" font-size="14">✓</text>
          <path d="M226 136 Q274 112 320 72" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="322" y="73" fill="#82c91e" font-size="14">✓</text>

          <text x="450" y="18" text-anchor="middle" font-size="15">第 3 轮迭代</text>
          <ellipse cx="450" cy="92" rx="78" ry="56" fill="#ebebeb"/>
          <path d="M396 130 Q442 108 492 54" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="494" y="54" fill="#82c91e" font-size="14">✓</text>
          <path d="M400 132 Q446 112 496 62" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="498" y="64" fill="#82c91e" font-size="14">✓</text>
          <path d="M404 134 Q450 116 500 72" fill="none" stroke="#1d6fa5" stroke-width="2.2"/><text x="502" y="74" fill="#82c91e" font-size="14">✓</text>
        </svg>
      </div>
    </div>
    <div class="num">6</div>
  </div>
</body>
</html>
```

```html title="slide_07.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 7 页 - 评估强化学习目标函数</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:36px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 20px}
    .cols{display:grid;grid-template-columns:1.3fr 0.9fr;gap:24px;align-items:start}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:12px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:6px}
    .foot{position:absolute;bottom:12px;left:22px;font-size:12px;color:#666}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>评估强化学习目标函数（Evaluating the RL objective）</h2>
    <div class="cols">
      <div>
        <div style="font-size:19px;">$$\theta^\star = \arg\max_\theta \underbrace{E_{\tau \sim p_\theta(\tau)}\left[\sum_t r(\mathbf{s}_t, \mathbf{a}_t)\right]}_{J(\theta)}$$</div>
        <div style="font-size:19px;margin-top:26px;">$$J(\theta) = E_{\tau \sim p_\theta(\tau)}\left[\sum_t r(\mathbf{s}_t, \mathbf{a}_t)\right] \approx \frac{1}{N} \sum_i \sum_t r(\mathbf{s}_{i,t}, \mathbf{a}_{i,t})$$</div>
        <div style="margin-left:220px;font-size:16px;color:#1d4ed8;">↳ 对来自 \(\pi_\theta\) 的采样轨迹求和</div>
      </div>
      <div class="fig">
        <span class="tag">图 4</span>
        <svg viewBox="0 0 240 120" width="100%">
          <polygon points="24,84 130,30 222,56 116,110" fill="#f1f5f9" stroke="#cbd5e1"/>
          <path d="M52,84 Q110,68 176,48" fill="none" stroke="#111" stroke-width="2"/>
          <path d="M52,84 Q114,76 188,60" fill="none" stroke="#111" stroke-width="2"/>
          <path d="M52,84 Q118,88 198,76" fill="none" stroke="#111" stroke-width="2"/>
          <text x="116" y="64" fill="#2da44e" font-size="16" font-weight="bold">✓</text>
          <text x="126" y="76" fill="#f59f00" font-size="16" font-weight="bold">✓</text>
          <text x="134" y="88" fill="#e8590c" font-size="16" font-weight="bold">✗</text>
        </svg>
        <div style="font-size:12px;color:#475569;text-align:left;">三维状态网格中从同一起点出发的多条采样轨迹与回报评价。</div>
      </div>
    </div>
    <div class="foot">幻灯片改编自 Sergey Levine</div>
    <div class="num">7</div>
  </div>
</body>
</html>
```

```html title="slide_08.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 8 页 - 我们能求得 RL 目标函数的梯度吗</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 6px}
    .sub{font-size:18px;color:#555;margin-bottom:18px}
    .cols{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:center}
    .gray-box{background:#efefef;border-radius:14px;padding:16px 20px;font-size:17px}
    .foot{position:absolute;bottom:12px;left:22px;font-size:12px;color:#666}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>我们能求得 RL 目标函数的梯度吗？</h2>
    <div class="sub">让我们先从轨迹（trajectories）的角度出发。</div>
    <div class="cols">
      <div>
        <div>$$\theta^\star = \arg\max_\theta \underbrace{E_{\tau \sim p_\theta(\tau)}\left[\sum_t r(\mathbf{s}_t, \mathbf{a}_t)\right]}_{J(\theta)}$$</div>
        <div style="margin-top:14px;">$$J(\theta) = E_{\tau \sim p_\theta(\tau)}\Big[\underbrace{r(\tau)}_{\sum_{t=1}^T r(\mathbf{s}_t,\mathbf{a}_t)}\Big] = \int p_\theta(\tau)r(\tau)\,d\tau$$</div>
      </div>
      <div class="gray-box">
        <div style="margin-bottom:8px;">一个方便的恒等式（对数导数技巧）：</div>
        <div>$$\color{#d97706}\underline{\color{black}p_\theta(\tau)\nabla_\theta \log p_\theta(\tau)} = p_\theta(\tau)\frac{\nabla_\theta p_\theta(\tau)}{p_\theta(\tau)} = \color{#2563eb}\underline{\color{black}\nabla_\theta p_\theta(\tau)}$$</div>
      </div>
    </div>
    <div style="margin-top:20px;font-size:18px;">
      $$\nabla_\theta J(\theta) = \int \color{#2563eb}\underline{\color{black}\nabla_\theta p_\theta(\tau)}\,r(\tau)\,d\tau = \int \color{#d97706}\underline{\color{black}p_\theta(\tau)\nabla_\theta \log p_\theta(\tau)}\,r(\tau)\,d\tau = E_{\tau \sim p_\theta(\tau)}[\nabla_\theta \log p_\theta(\tau) r(\tau)]$$
    </div>
    <div class="foot">幻灯片改编自 Sergey Levine</div>
    <div class="num">8</div>
  </div>
</body>
</html>
```

```html title="slide_09.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 9 页 - 轨迹到最终梯度形式</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 6px}
    .sub{font-size:18px;color:#555;margin-bottom:18px}
    .cols{display:grid;grid-template-columns:1.05fr 0.95fr;gap:24px;align-items:start}
    .foot{position:absolute;bottom:12px;left:22px;font-size:12px;color:#666}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>我们能求得 RL 目标函数的梯度吗？</h2>
    <div class="sub">从轨迹形式推导至最终形式（From trajectories to final form）。</div>
    <div class="cols">
      <div>
        <div>$$\nabla_\theta J(\theta) = E_{\tau \sim p_\theta(\tau)}\left[\nabla_\theta \color{#16a34a}\underline{\color{black}\log p_\theta(\tau)}\,r(\tau)\right]$$</div>
        <div style="margin-top:14px;">$$\nabla_\theta \left[\color{#dc2626}\cancel{\color{black}\log p(\mathbf{s}_1)} + \sum_{t=1}^T \log \pi_\theta(\mathbf{a}_t|\mathbf{s}_t) + \color{#dc2626}\cancel{\color{black}\log p(\mathbf{s}_{t+1}|\mathbf{s}_t, \mathbf{a}_t)}\right]$$</div>
      </div>
      <div>
        <div>$$p_\theta(\tau) = p(\mathbf{s}_1)\prod_{t=1}^T \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)p(\mathbf{s}_{t+1}|\mathbf{s}_t,\mathbf{a}_t)$$</div>
        <div style="margin-top:14px;">$$\color{#16a34a}\underline{\color{black}\log p_\theta(\tau)} = \log p(\mathbf{s}_1) + \sum_{t=1}^T \log \pi_\theta(\mathbf{a}_t|\mathbf{s}_t) + \log p(\mathbf{s}_{t+1}|\mathbf{s}_t,\mathbf{a}_t)$$</div>
      </div>
    </div>
    <div style="margin-top:34px;font-size:19px;">
      $$\nabla_\theta J(\theta) = E_{\tau \sim p_\theta(\tau)}\left[\left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\right)\left(\sum_{t=1}^T r(\mathbf{s}_t, \mathbf{a}_t)\right)\right]$$
    </div>
    <div class="foot">幻灯片改编自 Sergey Levine</div>
    <div class="num">9</div>
  </div>
</body>
</html>
```

```html title="slide_10.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 10 页 - 估计梯度与 REINFORCE 算法</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:30px 48px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 12px}
    .cols{display:grid;grid-template-columns:1.45fr 0.85fr;gap:24px;align-items:start}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:12px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:6px}
    .blue{background:#cfe2f3;color:#1b4f8c;border-radius:12px;padding:10px;font-size:15px;margin:8px 0}
    .pink{background:#f4dce6;color:#8b2656;border-radius:12px;padding:10px;font-size:15px}
    .foot{position:absolute;bottom:12px;left:22px;font-size:12px;color:#666}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>估计梯度（Estimating the gradient）</h2>
    <div class="cols">
      <div>
        <div>$$\nabla_\theta J(\theta) = E_{\tau \sim p_\theta(\tau)}\left[\left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\right)\left(\sum_{t=1}^T r(\mathbf{s}_t,\mathbf{a}_t)\right)\right]$$</div>
        <div>$$\nabla_\theta J(\theta) \approx \frac{1}{N}\sum_{i=1}^N \left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\right)\left(\sum_{t=1}^T r(\mathbf{s}_{i,t},\mathbf{a}_{i,t})\right)$$</div>
        <div style="text-align:left;font-size:17px;margin:6px 0 14px;">\(\color{#c026d3}\underline{\color{black}\theta \leftarrow \theta + \alpha \nabla_\theta J(\theta)}\)</div>
        <div style="font-size:17px;"><strong>完整算法：</strong>
          <ol style="margin:6px 0;line-height:1.8;">
            <li>从 \(\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\) 中采样轨迹集合 \(\{\tau^i\}\)</li>
            <li>\(\nabla_\theta J(\theta) \approx \sum_i \left(\sum_t \nabla_\theta \log \pi_\theta(\mathbf{a}_t^i|\mathbf{s}_t^i)\right)\left(\sum_t r(\mathbf{s}_t^i,\mathbf{a}_t^i)\right)\)</li>
            <li>\(\theta \leftarrow \theta + \alpha \nabla_\theta J(\theta)\) （循环回到第 1 步）</li>
          </ol>
        </div>
        <div style="font-size:17px;margin-top:8px;">“REINFORCE 算法”，基础策略梯度（vanilla policy gradient）</div>
      </div>
      <div class="fig">
        <span class="tag">图 5</span>
        <div style="font-size:12px;color:#475569;margin-bottom:6px;">三维轨迹采样（同图 4）与在线更新闭环：</div>
        <div class="blue">运行策略以收集<br/>一批数据</div>
        <div style="font-size:12px;color:#555;">↑ 循环执行 ↓</div>
        <div class="pink">利用这批数据<br/>改进策略</div>
      </div>
    </div>
    <div class="foot">幻灯片改编自 Sergey Levine</div>
    <div class="num">10</div>
  </div>
</body>
</html>
```

```html title="slide_11.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 11 页 - 策略梯度的含义与直觉</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:30px 48px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 12px}
    .cols{display:grid;grid-template-columns:1.15fr 0.95fr;gap:20px;align-items:start}
    .yellow-box{background:#fdf3d7;border-radius:14px;padding:12px 16px;font-size:16px}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:10px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>这个梯度意味着什么？（What does the gradient mean?）</h2>
    <div class="cols">
      <div>
        <div style="font-size:16px;">$$\nabla_\theta J(\theta) \approx \colorbox{#c8ebee}{$\displaystyle\frac{1}{N}\sum_{i=1}^N \left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\right)$}\left(\sum_{t=1}^T r(\mathbf{s}_{i,t},\mathbf{a}_{i,t})\right)$$</div>
        <p style="font-size:19px;text-align:center;">模仿学习梯度，但按奖励进行加权</p>
      </div>
      <div class="yellow-box">
        <div><strong>回顾：</strong>模仿学习（行为克隆 BC）</div>
        <div style="font-size:15px;">$$\min_\theta -\mathbb{E}_{(\mathbf{s},\mathbf{a})\sim \mathcal{D}}[\log \pi_\theta(\mathbf{a}|\mathbf{s})]$$</div>
        <div style="font-size:15px;">$$\nabla_\theta J_{\mathrm{BC}}(\theta) \approx \colorbox{#c8ebee}{$\displaystyle\frac{1}{N}\sum_{i=1}^N \left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\right)$}$$</div>
      </div>
    </div>
    <div class="cols" style="margin-top:10px;align-items:center;">
      <div style="font-size:18px;line-height:1.65;">
        <div><strong>直觉（Intuition）：</strong></div>
        <div><span style="color:#1f883d;">提高似然度</span>：针对你在高奖励轨迹中采取的动作。</div>
        <div><span style="color:#b42318;">降低似然度</span>：针对你在负奖励轨迹中采取的动作。</div>
        <div>即：多做好的行为，少做坏的行为。</div>
        <div style="margin-left:70px;margin-top:6px;">“试错学习（trial-and-error）”的形式化表达</div>
      </div>
      <div class="fig">
        <span class="tag">图 6</span>
        <svg viewBox="0 0 220 96" width="100%">
          <path d="M14 78 Q72 16 128 48 T206 24 L206 86 L14 86 Z" fill="#fef08a" stroke="#94a3b8"/>
          <path d="M26 72 Q100 40 190 28" fill="none" stroke="#16a34a" stroke-width="2.5"/>
          <path d="M26 72 Q108 58 190 52" fill="none" stroke="#f59f00" stroke-width="2"/>
          <path d="M26 72 Q112 74 190 74" fill="none" stroke="#dc2626" stroke-width="2"/>
        </svg>
        <div style="font-size:12px;color:#475569;text-align:left;">三维奖励地形曲面与采样轨迹示意图。</div>
      </div>
    </div>
    <div class="num">11</div>
  </div>
</body>
</html>
```

```html title="slide_12.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 12 页 - 这个梯度实际在做什么</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:28px 46px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 6px}
    .sub{font-size:19px;margin-bottom:14px}
    .cols{display:grid;grid-template-columns:0.72fr 1.5fr;gap:22px;align-items:start}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:10px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:6px}
    .trajs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 8px 18px;font-size:16px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>这个梯度实际在做什么？（What does the gradient do?）</h2>
    <div class="sub"><strong>示例：</strong>在仿真环境中学习人形机器人行走</div>
    <div class="cols">
      <div class="fig">
        <span class="tag">图 7</span>
        <svg viewBox="0 0 150 150" width="100%">
          <rect width="150" height="150" fill="#f1f5f9" stroke="#cbd5e1"/>
          <circle cx="78" cy="34" r="8" fill="#111"/><line x1="78" y1="42" x2="72" y2="82" stroke="#111" stroke-width="6"/>
          <line x1="75" y1="54" x2="102" y2="62" stroke="#111" stroke-width="4"/><line x1="72" y1="82" x2="54" y2="122" stroke="#111" stroke-width="5"/>
          <line x1="72" y1="82" x2="94" y2="116" stroke="#111" stroke-width="5"/>
        </svg>
        <div style="font-size:12px;color:#475569;text-align:left;">白色网格地面上正在尝试行走的黑色人形机器人。</div>
      </div>
      <div style="font-size:17px;">
        <div>奖励：\(r(\mathbf{s}, \mathbf{a}) =\) 机器人的前进速度</div>
        <div style="text-align:right;font-size:15px;color:#555;"><em>（若机器人向后移动则可能为负）</em></div>
        <div style="margin-top:8px;">1. 从 \(\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\) 中采样 \(\{\tau^i\}\)</div>
        <div class="trajs">
          <div>\(\tau^1\)：向后摔倒 <span style="color:#e8590c;">✗</span></div>
          <div>\(\tau^4\)：向前一小步然后向后摔倒 <span style="color:#e8590c;">✗</span></div>
          <div>\(\tau^2\)：向前摔倒 <span style="color:#2da44e;">✓</span></div>
          <div>\(\tau^5\)：向后退一大步再前进一小步 <span style="color:#e8590c;">✗</span></div>
          <div>\(\tau^3\)：设法原地站立 <span style="color:#f59f00;">✓</span></div>
        </div>
        <div>2. \(\nabla_\theta J(\theta) \approx \sum_i \left(\sum_t \nabla_\theta \log \pi_\theta(\mathbf{a}_t^i|\mathbf{s}_t^i)\right)\left(\sum_t r(\mathbf{s}_t^i,\mathbf{a}_t^i)\right)\)</div>
        <div style="color:#1d7a8c;font-size:18px;margin-top:8px;"><strong>问题：</strong>梯度会鼓励策略做什么？</div>
        <div style="margin-left:20px;">-&gt; 会鼓励策略向前摔倒，而不向前迈步 😨</div>
        <div style="text-align:right;margin-top:8px;">策略梯度是<span style="color:#b42318;">有噪声的 / 高方差的</span></div>
      </div>
    </div>
    <div class="num">12</div>
  </div>
</body>
</html>
```

```html title="slide_13.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 13 页 - 利用因果性改进梯度</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 6px}
    .sub{font-size:18px;color:#555;margin-bottom:20px}
    .top{display:grid;grid-template-columns:1.35fr 0.85fr;gap:20px;align-items:center}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:10px;font-size:14px}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>改进梯度（Improving the gradient）</h2>
    <div class="sub">利用因果性（Using causality）</div>
    <div class="top">
      <div style="font-size:17px;">$$\nabla_\theta J(\theta) \approx \frac{1}{N}\sum_{i=1}^N \left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\right)\left(\sum_{t=1}^T r(\mathbf{s}_{i,t},\mathbf{a}_{i,t})\right)$$</div>
      <div class="fig">
        <span class="tag">图 8</span> 仿真机器人缩略图<br/>
        \(\tau^5\)：向后退一大步再前进一小步 <span style="color:#e8590c;">✗</span>
      </div>
    </div>
    <p style="font-size:20px;margin:26px 0 18px;">策略在时刻 \(t\) 的行为不会影响时刻 \(t' &lt; t\) 的奖励</p>
    <div style="font-size:19px;">$$\nabla_\theta J(\theta) \approx \frac{1}{N}\sum_{i=1}^N \sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\left(\sum_{\color{#0284c7}t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right)$$</div>
    <div style="margin-left:330px;color:#0284c7;font-size:17px;"><em>未来奖励</em>之和（sum of <em>future</em> rewards）</div>
    <div class="num">13</div>
  </div>
</body>
</html>
```

```html title="slide_14.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 14 页 - 这个梯度实际在做什么（续）</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:28px 46px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 6px}
    .sub{font-size:19px;margin-bottom:14px}
    .cols{display:grid;grid-template-columns:0.72fr 1.5fr;gap:22px;align-items:start}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:10px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:6px}
    .trajs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 10px 18px;font-size:17px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>这个梯度实际在做什么？</h2>
    <div class="sub"><strong>示例：</strong>在仿真环境中学习人形机器人行走</div>
    <div class="cols">
      <div class="fig">
        <span class="tag">图 9</span>
        <div style="font-size:12px;color:#475569;text-align:left;">仿真环境中尝试行走的人形机器人画面（同图 7）。</div>
      </div>
      <div style="font-size:17px;">
        <div>奖励：\(r(\mathbf{s}, \mathbf{a}) =\) 机器人的前进速度</div>
        <div style="text-align:right;font-size:15px;color:#555;"><em>（若向后移动则可能为负）</em></div>
        <div style="margin-top:8px;">1. 从 \(\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\) 中采样 \(\{\tau^i\}\)</div>
        <div class="trajs">
          <div>\(\tau^1\)：向前摔倒 <span style="color:#f59f00;">✓</span></div>
          <div>\(\tau^3\)：向前平稳行走 <span style="color:#2da44e;">✓</span></div>
          <div>\(\tau^2\)：向前缓慢蹒跚 <span style="color:#82c91e;">✓</span></div>
          <div>\(\tau^4\)：向前奔跑 <span style="color:#2da44e;">✓</span></div>
        </div>
        <div>2. \(\nabla_\theta J(\theta) \approx \sum_i \left(\sum_t \nabla_\theta \log \pi_\theta(\mathbf{a}_t^i|\mathbf{s}_t^i)\right)\left(\sum_t r(\mathbf{s}_t^i,\mathbf{a}_t^i)\right)\)</div>
        <div style="color:#1d7a8c;font-size:18px;margin-top:8px;"><strong>问题：</strong>梯度会鼓励策略做什么？</div>
        <div style="margin-left:20px;">-&gt; 在部分时间仍会鼓励摔倒、向前蹒跚 😨</div>
        <div style="text-align:right;margin-top:8px;">策略梯度<span style="color:#b42318;">噪声大 / 高方差</span></div>
        <div style="text-align:right;color:#b42318;">对奖励尺度（reward scale）敏感</div>
      </div>
    </div>
    <div class="num">14</div>
  </div>
</body>
</html>
```

```html title="slide_15.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 15 页 - 引入基线</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 6px}
    .sub{font-size:18px;color:#555;margin-bottom:24px}
    .cols{display:grid;grid-template-columns:1.25fr 0.95fr;gap:24px;align-items:center}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:12px;font-size:16px}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:6px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>改进梯度（Improving the gradient）</h2>
    <div class="sub">引入基线（Introducing baselines）</div>
    <div class="cols">
      <div style="font-size:19px;">$$\nabla_\theta J(\theta) = \mathbb{E}_{\tau \sim p_\theta(\tau)}[\nabla_\theta \log p_\theta(\tau)\,r(\tau)]$$</div>
      <div class="fig">
        <span class="tag">图 10</span> 仿真人形机器人缩略图<br/>
        \(\tau^1\)：向前摔倒 <span style="color:#f59f00;">✓</span><br/>
        \(\tau^4\)：向前奔跑 <span style="color:#2da44e;">✓</span>
      </div>
    </div>
    <div class="num">15</div>
  </div>
</body>
</html>
```

```html title="slide_16.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 16 页 - 引入基线与无偏性证明</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:26px 48px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 4px}
    .sub{font-size:17px;color:#555;margin-bottom:10px}
    .cols{display:grid;grid-template-columns:1.2fr 0.9fr;gap:20px;align-items:start}
    .gray-box{background:#efefef;border-radius:12px;padding:10px 14px;font-size:15px}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:8px 10px;font-size:14px;margin-top:8px}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>改进梯度（Improving the gradient）</h2>
    <div class="sub">引入基线（Introducing baselines）</div>
    <div class="cols">
      <div>
        <div style="font-size:17px;">$$\nabla_\theta J(\theta) = \mathbb{E}_{\tau \sim p_\theta(\tau)}\left[\nabla_\theta \log p_\theta(\tau)\,(r(\tau) - \colorbox{#c8ebee}{$b$})\right]$$</div>
        <div style="display:flex;align-items:center;gap:24px;margin-top:6px;">
          <div>$$b = \frac{1}{N}\sum_{i=1}^N r(\tau)$$</div>
          <div style="font-size:16px;color:#555;">减去一个<span style="color:#0f766e;">常数</span>“基线（baseline）”</div>
        </div>
      </div>
      <div>
        <div class="gray-box">一个方便的恒等式：$$p_\theta(\tau)\nabla_\theta \log p_\theta(\tau) = \nabla_\theta p_\theta(\tau)$$</div>
        <div class="fig"><span class="tag">图 11</span> 仿真机器人缩略图：\(\tau^1\) 向前摔倒 / \(\tau^4\) 向前奔跑</div>
      </div>
    </div>
    <div style="font-size:17px;color:#555;margin:10px 0 4px;">如果我们减去平均奖励，低于平均水平的行为就会获得负梯度。🥳 但是，我们能这样做吗？🤔</div>
    <div style="font-size:16px;">$$E[\nabla_\theta \log p_\theta(\tau)b] = \int p_\theta(\tau)\nabla_\theta \log p_\theta(\tau)b\,d\tau = \int \nabla_\theta p_\theta(\tau)b\,d\tau = b\nabla_\theta \int p_\theta(\tau)\,d\tau = b\nabla_\theta 1 = 0$$</div>
    <div style="font-size:18px;margin-top:8px;">减去常数基线在期望意义上不会改变梯度：它是<strong>无偏的（unbiased）</strong>，并且可以降低梯度的<strong>方差（variance）</strong>。</div>
    <div style="font-size:18px;margin-top:6px;">平均奖励是一个相当不错的基线。</div>
    <div class="num">16</div>
  </div>
</body>
</html>
```

```html title="slide_17.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 17 页 - 这个梯度实际在做什么（基线版）</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:26px 44px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 6px}
    .sub{font-size:18px;margin-bottom:12px}
    .cols{display:grid;grid-template-columns:0.72fr 1.55fr;gap:20px;align-items:start}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:10px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:6px}
    .trajs{display:grid;grid-template-columns:0.9fr 1.1fr;gap:6px;margin:6px 0 8px 16px;font-size:16px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>这个梯度实际在做什么？ <span style="font-size:24px;">（基线版 baseline edition）</span></h2>
    <div class="sub"><strong>示例：</strong>学习折叠夹克衫（learning to fold a jacket）</div>
    <div class="cols">
      <div class="fig">
        <span class="tag">图 12</span>
        <svg viewBox="0 0 150 130" width="100%">
          <rect width="150" height="130" fill="#cbd5e1" rx="6"/>
          <rect x="55" y="20" width="40" height="32" rx="6" fill="#334155"/><circle cx="66" cy="32" r="4" fill="#38bdf8"/><circle cx="84" cy="32" r="4" fill="#38bdf8"/>
          <line x1="55" y1="38" x2="26" y2="82" stroke="#475569" stroke-width="6"/><line x1="95" y1="38" x2="124" y2="82" stroke="#475569" stroke-width="6"/>
          <rect x="30" y="82" width="90" height="24" rx="4" fill="#64748b"/>
        </svg>
        <div style="font-size:12px;color:#475569;text-align:left;">双臂机器人站在桌前操作灰色夹克衫的照片。</div>
      </div>
      <div style="font-size:16px;">
        <div>奖励：$$r(\mathbf{s},\mathbf{a}) = \begin{cases} 1 & \text{折叠整齐} \\ 0.5 & \text{折好但有褶皱} \\ 0 & \text{未折叠} \end{cases}$$</div>
        <div>1. 从 \(\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\) 中采样 \(\{\tau^i\}\)</div>
        <div class="trajs">
          <div>\(\tau^1\)：没有碰夹克衫</div><div>\(\tau^3\)：摊平了夹克衫但未折叠</div>
          <div>\(\tau^2\)：只折叠了袖子</div><div>\(\tau^4\)：折好了夹克衫</div>
        </div>
        <div>2. \(\nabla_\theta J(\theta) \approx \sum_i \left(\sum_t \nabla_\theta \log \pi_\theta(\mathbf{a}_t^i|\mathbf{s}_t^i)\right)\left(\sum_t r(\mathbf{s}_t^i,\mathbf{a}_t^i) - b\right)\)</div>
        <div style="color:#1d7a8c;font-size:17px;margin-top:8px;"><strong>问题：</strong>梯度会鼓励策略做什么？</div>
        <div style="margin-left:16px;">-&gt; 会鼓励折叠，但除了一条轨迹外，其余所有轨迹的梯度权重都是相同的常数 😨</div>
        <div style="text-align:right;margin-top:6px;">策略梯度依然<span style="color:#b42318;">噪声大 / 高方差</span></div>
        <div style="text-align:right;">最适合<strong>稠密奖励（dense rewards）</strong>与<strong>大批量（large batches）</strong>。</div>
      </div>
    </div>
    <div class="num">17</div>
  </div>
</body>
</html>
```

```html title="slide_18.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 18 页 - 如何实现策略梯度</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:32px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 14px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>如何实现策略梯度？（How to implement policy gradients?）</h2>
    <p style="font-size:20px;margin:4px 0;">我们的梯度</p>
    <div style="font-size:18px;">$$\nabla_\theta J(\theta) \approx \frac{1}{N}\sum_{i=1}^N \left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\right)\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right) - b\right)$$</div>
    <div style="margin-left:260px;font-size:17px;color:#333;">↳ 逐个单独计算这些梯度非常低效（需要 \(N \times T\) 次反向传播）</div>
    <p style="font-size:21px;margin:26px 0 10px;">我们能否直接对完整目标函数使用<strong>自动微分（automatic differentiation）</strong>？</p>
    <p style="font-size:18px;margin-left:32px;">实现一个梯度与 \(\nabla J\) 相同的“代理目标（surrogate objective）”</p>
    <div style="font-size:18px;display:flex;align-items:center;justify-content:space-between;gap:16px;">
      <div>$$\tilde{J}(\theta) \approx \frac{1}{N}\sum_{i=1}^N \left(\sum_{t=1}^T \colorbox{#cfe2f3}{$\log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})$}\right)\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right) - b\right)$$</div>
      <div style="font-size:17px;white-space:nowrap;"><em>加权最大似然</em></div>
    </div>
    <div style="margin-left:200px;color:#0284c7;font-size:17px;">↑ 离散动作策略采用交叉熵（Cross-entropy），高斯策略采用平方误差（squared error）</div>
    <div class="num">18</div>
  </div>
</body>
</html>
```

```html title="slide_19.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 19 页 - 阶段小结</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 18px}
    .cols{display:grid;grid-template-columns:1.35fr 0.85fr;gap:24px;align-items:center}
    ul{font-size:18px;line-height:1.65;margin:6px 0 14px}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:16px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:8px}
    .blue{background:#cfe2f3;color:#1b4f8c;border-radius:12px;padding:14px;font-size:17px;margin-bottom:8px}
    .pink{background:#f4dce6;color:#8b2656;border-radius:12px;padding:14px;font-size:17px;margin-top:8px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>阶段小结（Summary so far）</h2>
    <div class="cols">
      <div>
        <div style="font-size:19px;"><strong>估计 RL 目标函数的梯度</strong></div>
        <ul>
          <li>对数梯度技巧（log gradient trick）</li>
          <li>用未来奖励对策略似然度进行加权</li>
          <li>减去基线（例如平均奖励）</li>
          <li>即使使用这些技巧，梯度仍然<span style="color:#d95f43;">有很大噪声</span></li>
        </ul>
        <div style="font-size:19px;"><strong>第一个强化学习算法</strong></div>
        <ul>
          <li><span style="color:#1b6ca8;">收集一批数据</span>，<span style="color:#9d2661;">通过应用梯度改进策略</span></li>
          <li>将试错学习形式化</li>
        </ul>
        <div style="font-size:18px;"><strong>核心直觉：</strong>多做高奖励的事，少做低奖励的事</div>
      </div>
      <div class="fig">
        <span class="tag">图 13</span>
        <div class="blue">运行策略以收集<br/>一批数据</div>
        <div style="font-size:13px;color:#555;">↑ 在线强化学习循环 ↓</div>
        <div class="pink">利用这批数据<br/>改进策略</div>
      </div>
    </div>
    <div class="num">19</div>
  </div>
</body>
</html>
```

```html title="slide_20.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 20 页 - 策略梯度还有什么麻烦之处</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:30px 48px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 14px}
    .cols{display:grid;grid-template-columns:1.35fr 0.85fr;gap:24px;align-items:center}
    .def{background:#fff5f5;border:2.5px solid #ef6c57;padding:14px 18px;font-size:17px;line-height:1.55}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>策略梯度还有什么麻烦之处？</h2>
    <div class="cols">
      <div>
        <div style="font-size:19px;">最新版本的梯度：</div>
        <div style="font-size:16px;">$$\nabla_\theta J(\theta) = \mathbb{E}_{\tau \sim \colorbox{#cfe2f3}{$p_\theta(\tau)$}}\left[\left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\right)\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{t'},\mathbf{a}_{t'})\right) - b\right)\right]$$</div>
        <div style="margin-left:70px;color:#0284c7;font-size:16px;">↑ 假设样本来自当前策略 \(\pi_\theta\)</div>
        <div style="font-size:18px;margin-top:14px;"><strong>完整算法：</strong>
          <ol style="margin:6px 0;line-height:1.8;">
            <li>从 \(\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\) 中采样 \(\{\tau^i\}\)</li>
            <li>用 \(\{\tau^i\}\) 计算 \(\nabla_\theta J(\theta)\)</li>
            <li>\(\theta \leftarrow \theta + \alpha \nabla_\theta J(\theta)\) &nbsp;<span style="color:#0284c7;">&lt;- 我们就在这里改变了 \(\theta\)</span></li>
          </ol>
        </div>
        <p style="font-size:19px;margin:12px 0 6px;">每一步梯度更新都需要重新收集数据！😱</p>
        <p style="font-size:19px;margin:0;">基础策略梯度是 <strong>同策略（on-policy）</strong> 的。</p>
      </div>
      <div>
        <div style="color:#d95f43;font-size:16px;font-weight:600;margin-bottom:6px;">在线强化学习算法的属性</div>
        <div class="def">
          <div style="color:#d95f43;font-size:13px;margin-bottom:6px;">定义（Definitions）</div>
          <div><em>同策略（on-policy）</em>：更新仅使用来自当前策略的数据</div>
          <div style="margin-top:10px;"><em>异策略（off-policy）</em>：更新可以复用来自其他、过去策略的数据</div>
        </div>
      </div>
    </div>
    <div class="num">20</div>
  </div>
</body>
</html>
```

```html title="slide_21.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 21 页 - 异策略版本的策略梯度（重要性采样）</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:30px 48px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 4px}
    .sub{font-size:17px;color:#555;margin-bottom:14px}
    .cols{display:grid;grid-template-columns:1.2fr 0.95fr;gap:24px;align-items:start}
    .pink-box{background:#fde8e8;border-radius:14px;padding:16px 20px;font-size:16px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>异策略版本的策略梯度？（Off-policy version of policy gradient?）</h2>
    <div class="sub">重要性采样（Importance sampling）</div>
    <div class="cols">
      <div>
        <div style="font-size:18px;">$$J(\theta) = E_{\tau \sim p_\theta(\tau)}[r(\tau)]$$</div>
        <p style="font-size:18px;margin:10px 0 4px;">如果我们想使用来自 \(\bar{p}(\tau)\) 的样本怎么办？</p>
        <p style="font-size:15px;color:#555;text-align:right;margin:0 20px 8px;">（例如先前的策略）</p>
        <div style="font-size:18px;">$$J(\theta) = E_{\tau \sim \bar{p}(\tau)}\left[\frac{p_\theta(\tau)}{\bar{p}(\tau)}r(\tau)\right]$$</div>
        <div style="font-size:15px;margin-top:12px;">$$\frac{p_\theta(\tau)}{\bar{p}(\tau)} = \frac{\color{#dc2626}\cancel{\color{black}p(\mathbf{s}_1)}\prod_{t=1}^T \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\color{#dc2626}\cancel{\color{black}p(\mathbf{s}_{t+1}|\mathbf{s}_t,\mathbf{a}_t)}}{\color{#dc2626}\cancel{\color{black}p(\mathbf{s}_1)}\prod_{t=1}^T \bar{\pi}(\mathbf{a}_t|\mathbf{s}_t)\color{#dc2626}\cancel{\color{black}p(\mathbf{s}_{t+1}|\mathbf{s}_t,\mathbf{a}_t)}} = \frac{\prod_{t=1}^T \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)}{\prod_{t=1}^T \bar{\pi}(\mathbf{a}_t|\mathbf{s}_t)}$$</div>
      </div>
      <div class="pink-box">
        <div style="color:#d95f43;font-size:19px;margin-bottom:4px;">重要性采样</div>
        <div style="color:#555;font-size:15px;margin-bottom:10px;">使用提议分布 \(q\)</div>
        <div style="font-size:16px;">$$\begin{aligned}
          E_{x\sim p(x)}[f(x)] &= \int p(x)f(x)\,dx \\
          &= \int \frac{q(x)}{q(x)}p(x)f(x)\,dx \\
          &= \int q(x)\frac{p(x)}{q(x)}f(x)\,dx \\
          &= E_{x\sim q(x)}\left[\frac{p(x)}{q(x)}f(x)\right]
        \end{aligned}$$</div>
        <div style="font-size:14px;color:#444;margin-top:8px;"><strong>注：</strong>对于高概率的 \(p(x)\) 区域，\(q\) 必须具有非零支撑（non-zero support），这一点很重要。</div>
      </div>
    </div>
    <div class="num">21</div>
  </div>
</body>
</html>
```

```html title="slide_22.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 22 页 - 异策略策略梯度推导</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:30px 48px;box-sizing:border-box;color:#1f2328}
    .head{display:flex;justify-content:space-between;align-items:flex-start}
    h2{font-size:32px;font-weight:400;margin:0 0 4px}
    .sub{font-size:17px;color:#555;margin-bottom:14px}
    .green-box{background:#d9f2d9;border-radius:12px;padding:8px 14px;font-size:15px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <div class="head">
      <div>
        <h2>异策略版本的策略梯度？</h2>
        <div class="sub">重要性采样（Importance sampling）</div>
      </div>
      <div class="green-box">$$\frac{p_\theta(\tau)}{\bar{p}(\tau)} = \frac{\prod_{t=1}^T \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)}{\prod_{t=1}^T \bar{\pi}(\mathbf{a}_t|\mathbf{s}_t)}$$</div>
    </div>
    <p style="font-size:19px;">假设我们要更新最新策略 \(\pi_{\theta'}\)，但想使用来自 \(\pi_\theta\) 的样本</p>
    <div style="font-size:17px;">$$\nabla_{\theta'} J(\theta') = \mathbb{E}_{\tau \sim \colorbox{#cfe2f3}{$p_{\theta'}(\tau)$}}\left[\left(\sum_{t=1}^T \nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_t|\mathbf{s}_t)\right)\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{t'},\mathbf{a}_{t'})\right)-b\right)\right]$$</div>
    <div style="font-size:17px;">$$\nabla_{\theta'} J(\theta') = \mathbb{E}_{\tau \sim \colorbox{#d9f2d9}{$p_\theta(\tau)$}}\left[\colorbox{#d9f2d9}{$\displaystyle\frac{p_{\theta'}(\tau)}{p_\theta(\tau)}$}\left(\sum_{t=1}^T \nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_t|\mathbf{s}_t)\right)\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{t'},\mathbf{a}_{t'})\right)-b\right)\right]$$</div>
    <div style="font-size:17px;">$$\nabla_{\theta'} J(\theta') = \mathbb{E}_{\tau \sim p_\theta(\tau)}\left[\colorbox{#d9f2d9}{$\displaystyle\prod_{t=1}^T \frac{\pi_{\theta'}(\mathbf{a}_t|\mathbf{s}_t)}{\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)}$}\left(\sum_{t=1}^T \nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_t|\mathbf{s}_t)\right)\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{t'},\mathbf{a}_{t'})\right)-b\right)\right]$$</div>
    <div style="margin-left:240px;color:#15803d;font-size:17px;">↑ 当 \(T\) 较大时，这一项可能会变得非常小或非常大</div>
    <div class="num">22</div>
  </div>
</body>
</html>
```

```html title="slide_23.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 23 页 - 按时间步近似与常见最终形式</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:26px 48px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 4px}
    .sub{font-size:16px;color:#555;margin-bottom:10px}
    .yellow-box{background:#fdf3d7;border-radius:12px;padding:10px 16px;margin-top:8px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>异策略版本的策略梯度？</h2>
    <div class="sub">重要性采样 · 假设要更新最新策略 \(\pi_{\theta'}\)，但想使用来自 \(\pi_\theta\) 的样本</div>
    <div style="font-size:16px;">$$\nabla_{\theta'} J(\theta') = \mathbb{E}_{\tau \sim p_\theta(\tau)}\left[\colorbox{#d9f2d9}{$\displaystyle\prod_{t=1}^T \frac{\pi_{\theta'}(\mathbf{a}_t|\mathbf{s}_t)}{\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)}$}\left(\sum_{t=1}^T \nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_t|\mathbf{s}_t)\right)\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{t'},\mathbf{a}_{t'})\right)-b\right)\right]$$</div>
    <div style="margin-left:220px;color:#15803d;font-size:15px;">↑ 当 \(T\) 较大时，可能会变得非常小或非常大</div>
    <p style="font-size:18px;margin:10px 0 6px;">如果我们改为考虑对<em>时间步（timesteps）</em>而非整条轨迹求期望呢？</p>
    <div style="font-size:16px;">$$\nabla_{\theta'} J(\theta') \approx \frac{1}{N}\sum_{i=1}^N \sum_{t=1}^T \colorbox{#d9f2d9}{$\displaystyle\frac{\pi_{\theta'}(\mathbf{s}_{i,t},\mathbf{a}_{i,t})}{\pi_\theta(\mathbf{s}_{i,t},\mathbf{a}_{i,t})}$}\nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right)-b\right)$$</div>
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:15px;color:#444;">
      <div style="margin-left:180px;">↑ 不太可能爆炸/消失……但很难度量</div>
      <div>\(\dfrac{\pi_{\theta'}(\mathbf{s}_{i,t})}{\pi_\theta(\mathbf{s}_{i,t})}\) 常近似为 \(1\)</div>
    </div>
    <div class="yellow-box">
      <div style="font-size:17px;margin-bottom:4px;">常见最终形式（Common final form）</div>
      <div style="font-size:16px;">$$\nabla_{\theta'} J(\theta') \approx \frac{1}{N}\sum_{i=1}^N \sum_{t=1}^T \frac{\pi_{\theta'}(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})}{\pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})}\nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right)-b\right)$$</div>
    </div>
    <div class="num">23</div>
  </div>
</body>
</html>
```

```html title="slide_24.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 24 页 - 异策略策略梯度算法</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:28px 48px;box-sizing:border-box;color:#1f2328}
    h2{font-size:32px;font-weight:400;margin:0 0 12px}
    .cols{display:grid;grid-template-columns:1.55fr 0.75fr;gap:22px;align-items:center}
    .yellow-box{background:#fdf3d7;border-radius:12px;padding:10px 14px;font-size:15px}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:14px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:8px}
    .blue{background:#cfe2f3;color:#1b4f8c;border-radius:12px;padding:12px;font-size:15px;margin-bottom:8px}
    .pink{background:#f4dce6;color:#8b2656;border-radius:12px;padding:12px;font-size:15px;margin-top:8px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>异策略策略梯度（Off-policy policy gradient）</h2>
    <div class="cols">
      <div>
        <div class="yellow-box">
          <div style="font-size:16px;margin-bottom:4px;">常见最终形式</div>
          <div>$$\nabla_{\theta'} J(\theta') \approx \frac{1}{N}\sum_{i=1}^N \sum_{t=1}^T \frac{\pi_{\theta'}(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})}{\pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})}\nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right)-b\right)$$</div>
        </div>
        <div style="font-size:17px;margin-top:14px;"><strong>完整算法：</strong>
          <ol style="margin:6px 0;line-height:1.8;">
            <li>从 \(\pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\) 中采样 \(\{\tau^i\}\)</li>
            <li>用 \(\{\tau^i\}\) 计算 \(\nabla_\theta J(\theta)\)</li>
            <li>\(\theta \leftarrow \theta + \alpha \nabla_\theta J(\theta)\) <span style="color:#d97706;">（可在同一批数据上执行多步梯度更新）</span></li>
          </ol>
        </div>
        <p style="font-size:18px;margin:12px 0 4px;">如果在采样新数据之前，策略变化<strong>很大（a lot）</strong>怎么办？</p>
        <p style="font-size:17px;margin-left:24px;">数据将不再反映策略会访问的状态，梯度估计变得不准确。</p>
      </div>
      <div class="fig">
        <span class="tag">图 14</span>
        <div class="blue">运行策略以收集<br/>一批数据</div>
        <div style="font-size:12px;color:#555;">↑ 在线循环 ↓</div>
        <div class="pink">利用这批数据<br/>改进策略</div>
      </div>
    </div>
    <div class="num">24</div>
  </div>
</body>
</html>
```

```html title="slide_25.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 25 页 - 异策略策略梯度与 KL 约束</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body);"></script>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:32px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 16px}
    .yellow-box{background:#fdf3d7;border-radius:14px;padding:12px 20px;font-size:17px;margin-bottom:24px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>异策略策略梯度（Off-policy policy gradient）</h2>
    <div class="yellow-box">
      <div style="font-size:18px;margin-bottom:6px;">常见最终形式</div>
      <div>$$\nabla_{\theta'} J(\theta') \approx \frac{1}{N}\sum_{i=1}^N \sum_{t=1}^T \frac{\pi_{\theta'}(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})}{\pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})}\nabla_{\theta'} \log \pi_{\theta'}(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\left(\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right)-b\right)$$</div>
    </div>
    <p style="font-size:20px;margin:10px 0 6px;">如果在采样新数据之前，策略变化<strong>很大（a lot）</strong>怎么办？</p>
    <p style="font-size:19px;margin:0 0 28px 36px;">数据不再反映策略将访问的状态，梯度估计变得不准确。</p>
    <p style="font-size:20px;margin:10px 0 18px;">我们能否在梯度更新期间约束策略不要偏离太远？</p>
    <div style="text-align:center;font-size:20px;">一种常见选择： $$\mathbb{E}_{\mathbf{s}\sim\pi_\theta}\left[D_{KL}\big(\pi_{\theta'}(\cdot\mid\mathbf{s}) \,\|\, \pi_\theta(\cdot\mid\mathbf{s})\big)\right] \le \delta$$</div>
    <div class="num">25</div>
  </div>
</body>
</html>
```

```html title="slide_26.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 26 页 - 总结回顾</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:34px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;margin:0 0 16px}
    .cols{display:grid;grid-template-columns:1.35fr 0.85fr;gap:24px;align-items:center}
    ul{font-size:18px;line-height:1.6;margin:4px 0 12px}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:16px;text-align:center}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:8px}
    .blue{background:#cfe2f3;color:#1b4f8c;border-radius:12px;padding:14px;font-size:17px;margin-bottom:8px}
    .pink{background:#f4dce6;color:#8b2656;border-radius:12px;padding:14px;font-size:17px;margin-top:8px}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>总结回顾（Review）</h2>
    <div class="cols">
      <div>
        <div style="font-size:19px;"><strong>通过策略梯度实现在线强化学习</strong></div>
        <ul>
          <li><span style="color:#d95f43;">同策略算法</span>，对 RL 目标函数求微分</li>
          <li>利用基线与因果性降低梯度方差</li>
          <li><span style="color:#1b6ca8;">收集一批数据</span>，<span style="color:#9d2661;">通过应用梯度改进策略</span></li>
        </ul>
        <div style="font-size:19px;"><strong>推导了<span style="color:#d95f43;">异策略</span>策略梯度</strong></div>
        <ul>
          <li>重要性采样</li>
          <li>对策略施加 KL 散度约束</li>
          <li><span style="color:#1b6ca8;">收集一批数据</span>，<span style="color:#9d2661;">执行多步梯度更新</span></li>
        </ul>
        <div style="font-size:19px;"><strong>直觉（Intuition）</strong></div>
        <ul>
          <li>多做高奖励的事，少做低奖励的事</li>
          <li>梯度噪声依然很大，最适合大批量与稠密奖励</li>
        </ul>
      </div>
      <div class="fig">
        <span class="tag">图 15</span>
        <div class="blue">运行策略以收集<br/>一批数据</div>
        <div style="font-size:13px;color:#555;">↑ 在线强化学习循环 ↓</div>
        <div class="pink">利用这批数据<br/>改进策略</div>
      </div>
    </div>
    <div class="num">26</div>
  </div>
</body>
</html>
```

```html title="slide_27.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 27 页 - 今日课程计划（回顾）</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:32px 52px;box-sizing:border-box;color:#1f2328}
    h2{font-size:34px;font-weight:400;text-align:center;margin:0 0 16px}
    .cols{display:grid;grid-template-columns:1.45fr 0.75fr;gap:28px;align-items:start}
    p,ol,ul{font-size:18px;line-height:1.55;margin:6px 0}
    .fig{border:1.5px dashed #94a3b8;background:#f8fafc;border-radius:8px;padding:10px;text-align:center;margin-bottom:10px}
    .tag{display:inline-block;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px}
    .desc{font-size:12px;color:#475569;text-align:left;margin:4px 0 0}
    .num{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>今日课程计划（The plan for today）</h2>
    <div class="cols">
      <div>
        <p><strong>策略梯度（Policy gradients）：</strong>我们的第一个<strong>在线强化学习</strong>算法</p>
        <ol>
          <li>同策略（On-policy）策略梯度
            <ol type="a">
              <li>策略梯度的推导与直觉理解</li>
              <li>完整算法</li>
              <li>如何改进——因果性与基线</li>
            </ol>
          </li>
          <li>异策略（Off-policy）策略梯度
            <ol type="a">
              <li>重要性采样</li>
              <li>KL 散度约束</li>
            </ol>
          </li>
        </ol>
        <p style="margin-top:16px;margin-left:56px;"><strong>核心学习目标：</strong></p>
        <ul style="margin-left:56px;">
          <li>理解策略梯度背后的核心直觉</li>
          <li>掌握如何实现，以及何时使用策略梯度</li>
        </ul>
      </div>
      <div>
        <div style="font-size:17px;margin-bottom:8px;">以下应用的基础：</div>
        <div class="fig">
          <span class="tag">图 16</span>
          <p class="desc">宇树科技（Unitree）双足人形机器人行走演示照片（同图 1）。</p>
        </div>
        <div class="fig">
          <span class="tag">图 17</span>
          <p class="desc"><strong>+ 默认项目的一部分：</strong>大模型推理与 Python/NumPy 向量化代码生成界面截图（同图 2）。</p>
        </div>
      </div>
    </div>
    <div class="num">27</div>
  </div>
</body>
</html>
```

```html title="slide_28.html"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>第 28 页 - 下节预告与课程提醒</title>
  <style>
    body{margin:0;background:#eef1f5;font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .slide{position:relative;width:960px;height:540px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:42px 68px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#1f2328}
    h2{font-size:36px;font-weight:400;margin:0 0 18px}
    .center{text-align:center;font-size:21px;line-height:1.9;margin-bottom:36px}
    ul{font-size:20px;line-height:1.85;text-align:left}
    .num{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-size:13px;color:#555}
  </style>
</head>
<body>
  <div class="slide">
    <h2>下节预告（Next time）</h2>
    <div class="center">
      <div><em>演员-评论家方法（Actor critic methods）</em></div>
      <div>—&gt; 紧密建立在策略梯度之上！</div>
      <div>—&gt; 是 PPO 等流行算法的基础</div>
    </div>
    <h2>课程提醒（Course reminders）</h2>
    <ul>
      <li>开始组建期末项目小组（分组调查问卷下周三截止）</li>
      <li>第一次作业（Homework 1）已发布，下周五截止</li>
    </ul>
    <div class="num">28</div>
  </div>
</body>
</html>
```

每个文件均已按顺序命名为 `slide_01.html` 至 `slide_28.html`，下载后用任意浏览器打开即可正常渲染全部 LaTeX 数学公式与幻灯片排版。

## 第 6 轮 · 提问 · 2027-01-02 15:13:21

渲染出来

### 回答 · gemini-4-hydrogen · 2027-01-02 15:14:29 → 2027-01-02 15:19:24

已将第 23 页至第 28 页全部按顺序逐张独立渲染完成（连同上一轮的第 1 页至第 22 页，全套 **28 张独立幻灯片**已全部按顺序渲染展示完毕），每张均采用规范数学公式与符号排版，并完整标注了 **图 1** 至 **图 17**。

本轮生成的交互图：

- [slide_01_cover](widgets/03_slide_01_cover.html)
- [slide_03_recap](widgets/04_slide_03_recap.html)
- [slide_05_plan_today](widgets/05_slide_05_plan_today.html)
- [slide_07_evaluating_rl_objective](widgets/06_slide_07_evaluating_rl_objective.html)
- [slide_02_reminders](widgets/07_slide_02_reminders.html)
- [slide_04_imitation_learning](widgets/08_slide_04_imitation_learning.html)
- [slide_06_online_rl_outline](widgets/09_slide_06_online_rl_outline.html)
- [slide_14_reward_scale](widgets/10_slide_14_reward_scale.html)
- [slide_12_humanoid_example](widgets/11_slide_12_humanoid_example.html)
- [slide_13_causality](widgets/12_slide_13_causality.html)
- [slide_11_gradient_meaning](widgets/13_slide_11_gradient_meaning.html)
- [slide_08_gradient_log_trick](widgets/14_slide_08_gradient_log_trick.html)
- [slide_09_trajectory_to_final](widgets/15_slide_09_trajectory_to_final.html)
- [slide_10_reinforce](widgets/16_slide_10_reinforce.html)
- [slide_20_on_vs_off_policy](widgets/17_slide_20_on_vs_off_policy.html)
- [slide_22_offpolicy_derivation](widgets/18_slide_22_offpolicy_derivation.html)
- [slide_18_surrogate_objective](widgets/19_slide_18_surrogate_objective.html)
- [slide_15_baselines_intro](widgets/20_slide_15_baselines_intro.html)
- [slide_19_summary_so_far](widgets/21_slide_19_summary_so_far.html)
- [slide_21_importance_sampling](widgets/22_slide_21_importance_sampling.html)
- [slide_16_baseline_proof](widgets/23_slide_16_baseline_proof.html)
- [slide_17_fold_jacket](widgets/24_slide_17_fold_jacket.html)
- [slide_28_next_time](widgets/25_slide_28_next_time.html)
- [slide_26_review](widgets/26_slide_26_review.html)
- [slide_27_plan_recap](widgets/27_slide_27_plan_recap.html)
- [slide_25_kl_constraint](widgets/28_slide_25_kl_constraint.html)
- [slide_23_timestep_approximation](widgets/29_slide_23_timestep_approximation.html)
- [slide_24_offpolicy_algorithm](widgets/30_slide_24_offpolicy_algorithm.html)

## 第 7 轮 · 提问 · 2027-01-02 15:16:42

渲染出来

## 第 8 轮 · 提问 · 2027-01-02 15:32:12

重画

![msg14_1_af4bb541.png](attachments/msg14_1_af4bb541.png)

### 回答 · gemini-4-hydrogen · 2027-01-02 15:32:12 → 2027-01-02 15:32:48

已按你提供的第 8 页原版截图重新绘制，完整还原了左上方带下括号的 $\theta^\star$ 与 $J(\theta)$ 展开式、右侧灰色卡片中的对数导数恒等式，以及底部对齐的橙色和蓝色双色对应下划线与页脚标注。

如果你还需要按这种**严格对照原图下划线/色块/位置关系**的独立 `.html` 源码（或指定其他哪几页需要继续这样精修重画），告诉我页码即可。

本轮生成的交互图：

- [slide_08_redrawn](widgets/31_slide_08_redrawn.html)

## 第 9 轮 · 提问 · 2027-01-02 15:33:02

中间括号别画那么大

![msg16_1_3caafd15.png](attachments/msg16_1_3caafd15.png)

### 回答 · gemini-4-hydrogen · 2027-01-02 15:33:02 → 2027-01-02 15:37:02

已修正：将原先过大的方括号和圆括号改用 SVG 下括号搭配正常字号的括号排版，现在 $J(\theta) = E_{\tau \sim p_\theta(\tau)}[r(\tau)] = \int p_\theta(\tau)r(\tau)\,d\tau$ 中的括号尺寸已完全恢复正常，与原版幻灯片一致。

如果这一页可以，请告诉我；如果有其他页也有括号拉伸或公式细节需要微调，发截图给我即可。

本轮生成的交互图：

- [slide_08_redrawn_fixed](widgets/32_slide_08_redrawn_fixed.html)
- [slide_08_redrawn_v2](widgets/33_slide_08_redrawn_v2.html)
- [slide_08_redrawn_clean](widgets/34_slide_08_redrawn_clean.html)
- [slide_08_redrawn_perfect](widgets/35_slide_08_redrawn_perfect.html)
- [slide_08_fixed_braces](widgets/36_slide_08_fixed_braces.html)
- [slide_08_fixed_parens](widgets/37_slide_08_fixed_parens.html)
- [slide_08_final_clean](widgets/38_slide_08_final_clean.html)
- [slide_08_final_v2](widgets/39_slide_08_final_v2.html)
- [slide_08_final_v3](widgets/40_slide_08_final_v3.html)
- [slide_08_final_v4](widgets/41_slide_08_final_v4.html)
- [slide_08_redrawn_exact](widgets/42_slide_08_redrawn_exact.html)
- [slide_08_svg_braces](widgets/43_slide_08_svg_braces.html)
- [slide_08_final_fix](widgets/44_slide_08_final_fix.html)

## 第 10 轮 · 提问 · 2027-01-02 18:49:29

下面改进的用红笔表示

![msg18_1_319812b2.png](attachments/msg18_1_319812b2.png)

### 回答 · gemini-4-hydrogen · 2027-01-02 18:49:29 → 2027-01-02 18:55:44 · aborted

本轮生成的交互图：

- [slide_13_red_pen](widgets/45_slide_13_red_pen.html)
- [slide_13_red_pen_v2](widgets/46_slide_13_red_pen_v2.html)
- [slide_13_red_pen_clean](widgets/47_slide_13_red_pen_clean.html)
- [slide_13_red_pen_final](widgets/48_slide_13_red_pen_final.html)

## 第 11 轮 · 提问 · 2027-01-02 18:50:49

这里为啥标红

![msg20_1_568d3548.png](attachments/msg20_1_568d3548.png)

### 回答 · gemini-4-hydrogen · 2027-01-02 18:55:44 → 2027-01-02 18:57:09 · aborted

### 回答 · gemini-4-hydrogen · 2027-01-02 18:57:16 → 2027-01-02 18:57:38

这里标红是因为它与上面的原公式相比，**运算结构发生了变化**（虽然符号本身都叫 $\sum_{t=1}^T$）：

1. **原公式是“各自先求和，再相乘”**
   $$\left(\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\right) \cdot \left(\sum_{t=1}^T r(\mathbf{s}_{i,t},\mathbf{a}_{i,t})\right)$$
   此时 $\sum_{t=1}^T$ 被一对大括号关在前面，意味着**所有时刻 $t$ 的动作梯度都共用同一个整条轨迹总奖励**，两个求和互相独立。

2. **改进后把 $\sum_{t=1}^T$ 提到了外层（拆掉了前面的括号）**
   $$\color{#dc2626}{\sum_{t=1}^T}\; \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t}) \left(\sum_{\color{#dc2626}{t'=t}}^T r(\mathbf{s}_{i,\color{#dc2626}{t'}},\mathbf{a}_{i,\color{#dc2626}{t'}})\right)$$
   因为后面奖励的下限 $\color{#dc2626}{t'=t}$ **依赖于外层的 $t$**，不能再把所有 $\nabla_\theta \log \pi_\theta$ 先加完再乘了，必须展开成逐时刻 $t$ 的循环：时刻 $t$ 的动作，只能乘上从 $t'=t$ 开始的未来奖励。

---

不过你问得很敏锐：**原版第 13 页 PPT 里其实并没有圈出这个 $\sum_{t=1}^T$**，原版只用蓝圈标出了最核心的 **`t'=t`**。

如果你觉得把 $\sum_{t=1}^T$ 标红反而容易分散注意力、希望**只用红笔标出 `t'=t`（或未来奖励求和那一块）**，告诉我一声，我马上帮你改成只标那里。

## 第 12 轮 · 提问 · 2027-01-02 18:58:41

只标出未来将力求和

### 回答 · gemini-4-hydrogen · 2027-01-02 18:58:41 → 2027-01-02 18:59:12

已按要求重绘第 13 页：取消了外层 $\sum_{t=1}^T$ 的红色标记，仅用红笔圈出并标红了 **未来奖励求和** $\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right)$ 以及底部的文字说明。

本轮生成的交互图：

- [slide_13_future_rewards_red](widgets/49_slide_13_future_rewards_red.html)

## 第 13 轮 · 提问 · 2027-01-02 19:04:24

OK 我觉得你可以再强调一下 前面求和的改变 比如👆

![msg25_1_95b5782c.png](attachments/msg25_1_95b5782c.png)

![msg25_2_1872fe6f.png](attachments/msg25_2_1872fe6f.png)

### 回答 · gemini-4-hydrogen · 2027-01-02 19:04:24 → 2027-01-02 19:06:01

因为**白板上写的是“理论期望”，而 PPT 第 13 页写的是“采样估计（蒙特卡洛近似）”**——这两者本质上是同一公式的两种写法：

### 1. 为什么白板写 $E_{\tau\sim p_\theta(\tau)}[\dots]$，而 PPT 写 $\approx \frac{1}{N}\sum_{i=1}^N$？

* **理论期望形式（白板写法，用 `=`）：**
  $$\nabla_\theta J(\theta) = \mathbb{E}_{\tau \sim p_\theta(\tau)}\left[\sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_t|\mathbf{s}_t)\left(\sum_{t'=t}^T r(\mathbf{s}_{t'},\mathbf{a}_{t'})\right)\right]$$
  教授在白板上是从第 9 页的期望定义直接往下推，用**精确的期望**来说明“为什么把 $t' < t$ 的过去奖励去掉在数学期望上也是等价的（无偏的）”。

* **样本均值估计形式（PPT 第 13 页写法，用 `≈`）：**
  $$\nabla_\theta J(\theta) \approx \frac{1}{N}\sum_{i=1}^N \sum_{t=1}^T \nabla_\theta \log \pi_\theta(\mathbf{a}_{i,t}|\mathbf{s}_{i,t})\left(\sum_{t'=t}^T r(\mathbf{s}_{i,t'},\mathbf{a}_{i,t'})\right)$$
  实际写代码训练时算不出积分期望，只能从策略 $\pi_\theta$ 里采样 $N$ 条轨迹 $\{\tau^1, \dots, \tau^N\}$，用这 $N$ 条轨迹的**平均值 $\frac{1}{N}\sum_{i=1}^N$** 来近似期望 $\mathbb{E}_{\tau\sim p_\theta(\tau)}[\dots]$（大数定律）。

> 你看原版 PPT 第 20 页的“Latest version of our gradient”里，就又写回了带 $\mathbb{E}_{\tau\sim p_\theta(\tau)}$ 的理论形式。

---

如果你希望第 13 页幻灯片把**白板上的理论期望写法**也一起补上去（写成 $\nabla_\theta J(\theta) = \mathbb{E}[\dots] \approx \frac{1}{N}\sum_{i=1}^N \dots$ 的对照形式），告诉我一声，我帮你重新渲染一版！

本轮生成的交互图：

- [slide_13_causality_clear](widgets/50_slide_13_causality_clear.html)
- [slide_13_causality_v2](widgets/51_slide_13_causality_v2.html)
- [slide_13_final_board](widgets/52_slide_13_final_board.html)
- [slide_13_causality_polished](widgets/53_slide_13_causality_polished.html)

## 第 14 轮 · 提问 · 2027-01-02 19:05:35

怎么不写E （。。。）

## 第 15 轮 · 提问 · 2027-01-02 19:08:57

那你写上 多一种形式

![msg28_1_a8f6d0c9.png](attachments/msg28_1_a8f6d0c9.png)

### 回答 · glm-5.3-flash · 2027-01-02 19:08:57 → 2027-01-02 19:11:11

已按你的要求在第 13 页新增了**两种形式对照**：

1. **① 理论期望形式（白板写法，等号 =）**：完整还原白板上的 $\mathbb{E}_{\tau\sim p_\theta(\tau)}[\dots]$ 结构，并接着用 $\approx \frac{1}{N}\sum_{i=1}^N$ 衔接到采样近似，说明“期望 → 蒙特卡洛平均”的过渡；
2. **② 采样估计形式（PPT 原版写法）**：即 $\frac{1}{N}\sum_{i=1}^N\sum_{t=1}^T$ 的完整蒙特卡洛形式。

同时保留了之前的双色标注：**蓝框**强调求和结构改变（$\sum_{t=1}^T$ 提到外层），**红圈**强调仅对未来奖励求和（下限 $t'=t$）。

如需其他页面也补充“期望/采样”双形式，或需要把这版导出为独立 HTML 文件，随时告诉我。

本轮生成的交互图：

- [slide_13_expectation_and_sample](widgets/54_slide_13_expectation_and_sample.html)
- [slide_13_expectation_sample_final](widgets/55_slide_13_expectation_sample_final.html)

## 第 16 轮 · 提问 · 2027-01-02 19:11:15

这里换行一下

![msg30_1_e0742372.png](attachments/msg30_1_e0742372.png)

### 回答 · glm-5.3-flash · 2027-01-02 19:11:15 → 2027-01-02 19:13:29

已换行排版完成：**① 理论期望形式**现在分成两行——第一行是带 $\mathbb{E}_{\tau\sim p_\theta(\tau)}[\dots]$ 的完整期望公式（等号），第二行以 $\approx \frac{1}{N}\sum_{i=1}^N$ 开头衔接蓝框求和与红圈未来奖励项，不再挤在同一行，横向溢出问题已解决。② 采样估计形式保持独立一行展示。

如需进一步调整（比如第二行也拆开、或希望整个卡片更紧凑），随时告诉我。

本轮生成的交互图：

- [slide_13_two_line_layout](widgets/56_slide_13_two_line_layout.html)
- [slide_13_two_line_fixed](widgets/57_slide_13_two_line_fixed.html)
