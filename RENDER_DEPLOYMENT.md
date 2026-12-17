# 免费公网演示

使用后端仓库的 [render-free.yaml](https://github.com/gaoshou001/EchoMind/blob/main/render-free.yaml) 可一次创建免费 API 和本 Vue 站点。操作步骤见 [免费部署说明](https://github.com/gaoshou001/EchoMind/blob/main/RENDER_FREE_DEPLOYMENT.md)。

手动创建 Static Site 时设置 `VITE_DEMO_MODE=true`、`VITE_DEFAULT_BACKEND=python` 和 `VITE_PYTHON_API_URL=免费后端的HTTPS根地址`，然后构建。此模式使用服务端签发的临时访客身份，支持冷启动等待和会话失效恢复；不需要访客填写模型 Key 或管理员 Token。界面保留对话、只读知识检索和 Skills，关闭文档写入、评测、Skills 热加载及 Java 切换。未开启该变量时维持原完整后端的调用方式。

# 在 Render 展示原 Vue 页面

前端仓库为 `gaoshou001/EchoMindFrontend`，使用 Static Site。页面能打开与聊天可用是两项独立的检查：聊天还需要已部署并验证成功的 Python 后端。

推荐在后端仓库使用完整 Blueprint：[EchoMind Render 部署说明](https://github.com/gaoshou001/EchoMind/blob/main/RENDER_DEPLOYMENT.md)。它会同时创建本前端和三个后端服务，并自动设置 API 地址。使用 Blueprint 时不需要重复手动创建下面的前端站点。

## 创建前端站点

Render Dashboard → New → Static Site → 选择 EchoMindFrontend。

| 字段 | 填写值 |
| --- | --- |
| Name | echomind-frontend（名称被占用时加个人后缀） |
| Branch | main |
| Root Directory | 留空 |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |

环境变量：

| 名称 | 值 |
| --- | --- |
| VITE_DEFAULT_BACKEND | python |
| VITE_PYTHON_API_URL | Python 后端的 HTTPS 根地址，例如 `https://your-backend.onrender.com`；不要添加 `/chat` |

所有 `VITE_` 变量都会编译到浏览器代码中，只用于公开配置。模型 API Key 只填写在后端的环境变量中。

后端地址未确定时，可以先部署页面。此时显示“未连接”、聊天失败是预期状态，尚未完成整个项目上线。确认后端地址后再填写 `VITE_PYTHON_API_URL`，保存并重新部署。

前端设置弹窗中手动保存的地址优先于部署默认值；如果此前填写过错误地址，请在页面“连接配置”中更新。

## 上线检查

1. 后端 `/health` 返回正常，再在后端验证一次真实模型对话。
2. 后端允许前端站点的来源访问（CORS），并配置适合公网访客的身份隔离和权限。不要把管理员令牌放进前端环境变量。
3. 打开 Render 提供的前端 HTTPS 地址，选择 Python，检查已连接状态和一次真实聊天。
4. 若后端使用 Render Free，闲置后首次请求需要等待唤醒；可先打开后端 `/health`，就绪后重试。

原版后端入口为 `api.main:app`，依赖文件为 `requirements-backend.txt`，并依赖 Redis、ChromaDB 和模型服务。仓库根目录 `requirements.txt`、`app.py` 对应另一个 Gradio 演示入口，不能作为原后端的默认部署参数。

当前 Vue 页面使用内部视图切换，不依赖前端 URL 路由。如果后续增加 Vue Router 的 history 路由，可在 Render Redirects/Rewrites 添加 `/*` → `/index.html`，Action 为 Rewrite。

官方说明：[Vue 部署](https://render.com/docs/deploy-vue-js)、[免费服务限制](https://render.com/docs/free)。
