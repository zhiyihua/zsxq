# 星球问答系统

一个基于 Node.js + React 的全栈问答系统，支持创建星球、加入星球、设置解答人、提问和回答等功能。

## 技术栈

### 后端
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT 认证
- bcryptjs 密码加密

### 前端
- React 18
- TypeScript
- Vite
- React Router
- Axios

## 项目结构

```
zsxq/
├── backend/           # 后端项目
│   ├── src/
│   │   ├── models/    # 数据模型
│   │   ├── routes/    # 路由
│   │   ├── middleware/ # 中间件
│   │   └── index.ts   # 入口文件
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
└── frontend/          # 前端项目
    ├── src/
    │   ├── api/       # API 接口
    │   ├── context/   # 上下文
    │   ├── pages/     # 页面组件
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    ├── vite.config.ts
    └── index.html
```

## 功能特性

### 用户认证
- 用户注册
- 用户登录
- JWT 鉴权
- 获取当前用户信息

### 星球管理
- 创建星球
- 加入星球
- 查看创建的星球列表
- 查看加入的星球列表
- 设置星球解答人
- 进入星球详情

### 问答功能
- 发起提问（指定解答人）
- 查看星球内所有问题
- 解答人回答问题
- 查看我的提问
- 查看收到的提问

## 快速开始

### 1. 环境准备

请先在本机安装好：

- Node.js：推荐 16 或更高版本
- MongoDB：本地社区版或远程实例均可

安装完成后可以简单检查：

```bash
node -v
npm -v
mongod --version
```

### 2. 克隆项目

```bash
git clone <your-repo-url>
cd zsxq
```

将 `<your-repo-url>` 替换为你的实际仓库地址。

### 3. 安装依赖

后端：

```bash
cd backend
npm install
```

前端（新开终端或返回项目根目录）：

```bash
cd frontend
npm install
```

### 4. 配置后端环境变量

在 `backend` 目录下创建 `.env` 文件：

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/zsxq
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRE=7d
```

说明：

- `MONGODB_URI` 默认连接本地未开启认证的 MongoDB 实例
- `JWT_SECRET` 为 JWT 签名密钥，生产环境请改为复杂随机值

### 5. 启动 MongoDB

确保 MongoDB 正在运行，本地示例：

```bash
# Windows
mongod

# macOS / Linux
mongod
```

如果你使用的是图形化工具或 Docker，只要确保 Mongo 实例监听在 `mongodb://localhost:27017` 即可。

### 6. 启动后端服务

在 `backend` 目录：

```bash
cd backend
npm run dev
```

看到终端输出类似：

```text
Connected to MongoDB
Server is running on port 3000
```

说明后端启动成功，监听在 `http://localhost:3000`。

### 7. 启动前端服务

在 `frontend` 目录：

```bash
cd frontend
npm run dev
```

Vite 启动成功后会输出类似：

```text
Local:   http://localhost:5173/
```

### 8. 在浏览器访问

打开浏览器，访问：

```text
http://localhost:5173
```

注册一个账号后即可体验完整功能（创建星球、加入星球、提问、回答等）。

## API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 星球接口
- `POST /api/planets` - 创建星球
- `GET /api/planets/created` - 获取创建的星球列表
- `GET /api/planets/joined` - 获取加入的星球列表
- `POST /api/planets/:id/join` - 加入星球
- `PUT /api/planets/:id/answerers` - 设置解答人
- `GET /api/planets/:id` - 获取星球详情

### 问答接口

- `POST /api/questions` - 发起提问  
  - 说明：在指定星球中，向指定解答人发起提问（前提：提问者是星球成员，且目标用户在该星球的解答人列表中）
  - 请求体：
    ```json
    {
      "planetId": "星球ID",
      "answererId": "解答人用户ID",
      "content": "问题内容"
    }
    ```

- `GET /api/questions/planet/:planetId` - 获取星球内的问题列表  
  - 说明：按创建时间倒序返回该星球下的所有问题（包含提问者与解答人基本信息）

- `GET /api/questions/asked` - 获取我的提问  
  - 说明：当前登录用户作为提问者时发起的所有问题列表

- `GET /api/questions/received` - 获取当前用户未回答的问题  
  - 说明：只返回「当前登录用户是解答人」且「还没有 answer 字段」的问题，相当于待办问题列表
  - 鉴权：需要登录（携带 JWT），在请求头添加 `Authorization: Bearer <JWT>`
  - 响应示例（数组）：
    ```json
    [
      {
        "_id": "问题ID",
        "planet": { "_id": "星球ID", "name": "星球名称" },
        "asker": { "_id": "用户ID", "username": "提问者昵称", "email": "..." },
        "answerer": "解答人用户ID",
        "content": "问题内容",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
    ```

- `GET /api/questions/planet/:planetId/received` - 获取当前用户在某个星球未回答的问题  
  - 说明：在指定星球内，筛选出「当前登录用户是解答人」且「还没有 answer 字段」的问题
  - 鉴权：需要登录（携带 JWT），在请求头添加 `Authorization: Bearer <JWT>`

- `PUT /api/questions/:id/answer` - 回答某个未回答的问题  
  - 说明：由当前登录用户为自己负责的问题填写回答内容，只能回答分配给自己的问题
  - 请求体：
    ```json
    {
      "answer": "回答内容（支持 Markdown）"
    }
    ```
  - 鉴权与权限：
    - 需要登录（携带 JWT），在请求头添加 `Authorization: Bearer <JWT>`
    - 只有该问题的 `answerer` 本人可以回答，否则返回 403
  - 典型前端调用方式：
    - 获取待回答问题：`GET /api/questions/received`
    - 用户在前端填写回答后，调用：`PUT /api/questions/:id/answer`

## 数据模型

### User (用户)
- username: 用户名
- email: 邮箱
- password: 密码（加密存储）
- createdAt: 创建时间

### Planet (星球)
- name: 星球名称
- description: 星球描述
- creator: 创建者（用户ID）
- members: 成员列表（用户ID数组）
- answerers: 解答人列表（用户ID数组）
- createdAt: 创建时间

### Question (问题)
- planet: 所属星球（星球ID）
- asker: 提问者（用户ID）
- answerer: 解答人（用户ID）
- content: 问题内容
- answer: 回答内容
- answeredAt: 回答时间
- createdAt: 创建时间

## 开发说明

### 后端开发
- 使用 `npm run dev` 启动开发服务器（支持热重载）
- 使用 `npm run build` 构建生产版本
- 使用 `npm start` 运行生产版本

### 前端开发
- 使用 `npm run dev` 启动开发服务器（支持热重载）
- 使用 `npm run build` 构建生产版本
- 使用 `npm run preview` 预览生产构建

## 注意事项

1. 请确保在生产环境中修改 `JWT_SECRET` 为强密码
2. 建议在生产环境中使用环境变量管理敏感信息
3. MongoDB 连接字符串请根据实际情况修改
4. 前端 API 代理配置在 `vite.config.ts` 中

## 许可证

ISC
