# 鲸鱼事务所 4.12.12

## 本地构建

用 Python 3 在源码根目录运行 `python3 build.py`。构建只读取本地文件，生成的内容都保存在 `dist/`。

- `studio.html` 是可双击打开的独立演示。点主管气泡结束开场，再点「下一幕」。点主管电脑切换投屏，点员工查看详情，点桌上的留言簿看对话。第六幕有八名员工。这里使用的是演示数据。
- `dsh-pixel-office-4.12.12.zip` 是插件包，内含单独的使用说明。
- `client.js` 是插件加载的完整脚本，供回放测试使用。

## 代码

- `studio.js` 负责场景、投屏和对话。静态背景按场景变化重绘。小屏按需排版，短命令保持静止。对话保留未变的段落，纯文本续写只追加变化内容，涉及 Markdown 格式变化时重新解析。
- `host.js` 负责 DSH 事件订阅。每个会话在一帧内最多安排一次快照读取，切换会话和卸载时取消排队的读取。
- `demo.js` 只用于独立演示。`plugin/` 保存插件元数据和静态文件。`assets/` 沿用上版打包的字体、Markdown 渲染库和许可声明。

## 回归测试

准备 Node.js、Google Chrome 和 Python 3。在源码根目录运行 `npm install` 安装开发依赖，再运行 `npm test`。测试在本地 Chrome 回放模拟的会话事件，不需要 DSH 账号或 API Key。测试截图写到 `dist/`。

用 `STRESS=1 npm test` 可以加入同一轮中已有的 200 组工具调用与返回。长对话测试每帧追加 8 片文字，连续 48 帧，检查末尾内容、段落身份、选区和滚动位置。员工测试同时给 8 名员工各推送 40 批更新，检查详情区、最终步数和会话释放。小屏测试跟踪上滑过程中两页的实际绘制坐标，并检查短命令停止滑动。

如需对比旧包，在构建后把旧版 client.js 的路径传给 `BASELINE=1 STRESS=1 node tests/bench.cjs /path/to/client.js` 和 `BASELINE=1 node tests/team-bench.cjs /path/to/client.js`。BASELINE 会关闭仅新版预期通过的断言。时间指标单位为毫秒，受浏览器、设备和负载影响。
