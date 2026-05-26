# PE Monitor — 选股看板

基于 Vue3 的 A 股 + 公募基金 PE 估值监控看板。输入股票/基金代码即可查看当前 PE 和历史分位点。

## 功能

- **PE 看板** — 自选列表卡片展示：当前 PE、5Y/3Y 分位点、迷你走势图
- **历史分位点** — 近 5 年 PE 历史曲线 + 分位点分布直方图
- **自动更新** — 后端定时拉取东方财富数据，缓存到本地 SQLite
- **基金支持** — ETF/LOF 净值跟踪 + 标的指数 PE 参考

## 技术栈

| 层 | 技术 |
|---|------|
| 前端 | Vue 3 + Vite + TypeScript + Pinia + TailwindCSS |
| 图表 | lightweight-charts (走势图) + ECharts (直方图) |
| 后端 | Node.js + Express |
| 数据库 | SQLite (better-sqlite3) |
| 调度 | node-cron |
| 数据源 | 东方财富公开 API |

## 快速开始

```bash
# 安装依赖
npm install

# 同时启动前后端
npm run dev

# 或分别启动
npm run dev:server   # http://localhost:3001
npm run dev:client   # http://localhost:5173
```

## 项目结构

```
compute-pe/
├── shared/          # 前后端共享类型定义
├── server/          # Express 后端
│   └── src/
│       ├── db/          # SQLite 数据库 + 迁移 + Repository
│       ├── services/    # 东方财富 API、PE 计算、分位点、定时调度
│       └── routes/      # RESTful API (securities, funds, admin)
└── client/          # Vue3 前端
    └── src/
        ├── api/         # Axios API 调用层
        ├── stores/      # Pinia 状态管理 (watchlist, security-data, app)
        ├── composables/ # Vue3 组合式函数
        ├── components/  # 看板卡片、走势图、直方图、通用组件
        └── views/       # DashboardView、DetailView
```

## API 端点

| Method | Endpoint | 说明 |
|--------|----------|------|
| GET | `/api/v1/securities/:code` | 证券概览 (PE + 分位点) |
| GET | `/api/v1/securities/:code/pe-history` | PE 历史时序数据 |
| GET | `/api/v1/securities/:code/percentile-distribution` | PE 分布直方图数据 |
| POST | `/api/v1/securities/batch` | 批量查询 |
| POST | `/api/v1/securities/refresh` | 手动刷新指定证券 |
| GET | `/api/v1/funds/:code` | 基金概览 |
| GET | `/api/v1/funds/:code/nav-history` | 基金净值历史 |
| GET | `/api/v1/admin/status` | 系统状态 |
| POST | `/api/v1/admin/refresh-all` | 强制全量刷新 |

## 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3001` | 服务端端口 |
| `DB_PATH` | `./data/pe-monitor.db` | SQLite 数据库路径 |
| `CRON_SCHEDULE` | `0 */1 * * *` | 自动刷新 cron 表达式 |
| `LOG_LEVEL` | `info` | 日志级别 |

## 数据说明

- **PE_TTM** = 当前价格 / 近 4 个季度每股收益之和
- **分位点** = 当前 PE_TTM 在历史 PE 数据中的百分位排名
- 分位点 < 20% 绿色 (相对低估)，20-80% 灰色 (合理)，> 80% 红色 (相对高估)
- 数据来源于东方财富公开 API，缓存 1 小时自动刷新

## License

MIT
