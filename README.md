# ShitStack Mall

一个**故意写烂但仍可运行**的遗留商城后台项目，用于：

- 屎山代码挑战赛
- 遗留系统重构训练
- Bug 修复比赛
- 技术债治理演练

## 项目特点

这个项目具备如下真实世界遗留系统特征：

- 能运行，但到处埋坑
- 有登录、商品、订单、报表、管理后台
- 有明显 bug，也有隐藏 bug
- 有 SQL 注入、弱鉴权、越权访问、金额计算错误、库存不一致等问题
- 代码结构看起来像分层，实际上边界混乱

## 技术栈

- Node.js
- Express
- SQLite3

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 初始化数据库

确保本机安装了 `sqlite3` 命令行工具：

```bash
mkdir -p db
sqlite3 db/mall.db < db/init.sql
```

### 3. 启动项目

```bash
npm run dev
```

默认端口：

```text
3000
```

访问健康检查：

```bash
curl http://localhost:3000/
```

## 默认账号

### 管理员
- username: `admin`
- password: `123456`

### 超级管理员
- username: `boss`
- password: `boss123`

### 普通用户
- username: `tom`
- password: `tom123`

### 禁用用户
- username: `jerry`
- password: `jerry123`

## 已实现接口

### 认证
- `POST /api/register`
- `POST /api/login`
- `GET /api/me`

### 商品
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PATCH /api/products/:id`
- `POST /api/products/:id/stock`

### 订单
- `POST /api/orders`
- `GET /api/orders/:id`

### 报表
- `GET /api/reports/sales`
- `GET /api/reports/export`

### 管理后台
- `GET /api/admin/stats`
- `DELETE /api/admin/products/:id`

## 登录示例

```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"tom","password":"tom123"}'
```

## 下单示例

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer user-3-user-tom" \
  -d '{
    "items": [
      { "productId": 1, "quantity": 1 },
      { "productId": 4, "quantity": 2 }
    ],
    "couponCode": "NEW10"
  }'
```

## 商品列表示例

```bash
curl "http://localhost:3000/api/products?onlyActive=true&sortBy=price_asc"
```

## 报表导出示例

```bash
curl -H "Authorization: Bearer user-1-admin-admin" \
  "http://localhost:3000/api/reports/export?startDate=2026-01-01&endDate=2026-12-31"
```

## 注意

这是一个**故意保留大量坏味道和缺陷**的练习项目，请不要用于生产环境。

当前项目中可能存在但不限于以下问题：

- SQL 注入
- 明文密码
- 伪造 token
- 越权访问
- 金额浮点误差
- 状态流转混乱
- 库存扣减不原子
- 过期券仍可使用
- 报表统计口径不一致
- 删除接口永久删除数据
- 导出接口可被绕过权限

## 推荐比赛任务

1. 修复禁用用户仍能登录的问题
2. 修复订单金额精度问题
3. 修复优惠券过期判断不一致的问题
4. 修复订单详情越权访问问题
5. 修复库存扣减与下单事务不一致问题
6. 收敛权限判断逻辑
7. 为订单创建流程补测试
8. 修复报表统计口径问题
9. 统一商品价格数据类型
10. 为敏感日志做脱敏处理