# 2026-12-13 交接

## 优化器页（大模型 / 机器学习 / 优化器）
- 页面：`leetcode/assets/ml/optimizers.html?v=20261213-1`
- 由 6 卡改 7 卡、两列网格：SGD / 动量法 / AGD(Nesterov) / **AdaGrad（新增）** / RMSProp / Adam（重写）/ AdamW（重写）
- 数值验证参数：梯度 `[(x-1), 8(y-0.8)]`，起点 (4,2)，N=30；AdaGrad η=0.8；Adam η=0.18，β1=0.9，β2=0.999，ε=1e-8；AdamW 同 Adam，λ=0.15
- 底部统一「播放 / 单步 / t 滑杆 / 速度」条，三张轨迹图同步推进
- 校验：线上 data.js 含 `optimizers.html?v=20261213-1`，页面含 AdaGrad / AdamW / `owv-play`

## 备注
- 提交：44f2f2d
