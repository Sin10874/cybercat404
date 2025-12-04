# CyberCat 404 - 科幻风格小猫跑酷游戏

一款基于HTML5 Canvas开发的科幻风格跑酷游戏，主角是一只可爱的小猫，躲避障碍物获得高分。

## 游戏特性

- 🎮 **流畅的游戏体验**：基于Canvas的高性能渲染
- 🎨 **科幻视觉风格**：深蓝色星空背景、金属质感地面和发光效果
- 🐱 **可爱主角**：一只可以跳跃的小猫角色
- 🚀 **完整游戏机制**：障碍物生成、碰撞检测、分数系统
- 🎵 **音效和视觉效果**：跳跃音效、粒子效果、分数里程碑提示
- 📱 **响应式设计**：支持键盘和触摸屏操作

## 技术栈

- **HTML5**：游戏结构和Canvas画布
- **CSS3**：科幻风格样式和响应式设计
- **JavaScript**：游戏逻辑和交互

## 快速开始

### 本地运行

1. 克隆项目
```bash
git clone https://github.com/Sin10874/cybercat404.git
cd cybercat404
```

2. 启动本地服务器
```bash
# 使用Python 3
python3 -m http.server 8080

# 或使用Node.js
npx serve .

# 或使用PHP
php -S localhost:8080
```

3. 在浏览器中访问 `http://localhost:8080`

### 部署到Vercel

1. 确保项目已推送到GitHub

2. 登录Vercel (https://vercel.com) 并连接GitHub账号

3. 导入项目 `Sin10874/cybercat404`

4. 配置部署设置：
   - 框架预设：选择 `Static HTML`
   - 根目录：保持为空 (使用项目根目录)
   - 无需构建命令
   - 无需输出目录

5. 点击「Deploy」部署项目

6. 部署完成后，Vercel会提供一个URL访问您的游戏

## 游戏操作

- **键盘**：按下空格键让小猫跳跃
- **触摸屏**：点击屏幕让小猫跳跃

## 项目结构

```
├── index.html      # 游戏主页面
├── game.js         # 游戏逻辑代码
├── .gitignore      # Git忽略文件
└── README.md       # 项目说明文档
```

## 开发说明

### 游戏核心类

- **Cat**：小猫角色类，处理跳跃、动画和绘制
- **Obstacle**：障碍物类，处理生成、移动和碰撞检测
- **Particle**：粒子效果类，处理视觉特效

### 游戏状态管理

- `gameState` 对象管理游戏的主要状态
- `startGame()` 开始或重启游戏
- `gameLoop()` 主游戏循环，处理更新和绘制

## 未来改进

- [ ] 添加更多角色皮肤
- [ ] 实现游戏难度等级
- [ ] 添加更多障碍物类型
- [ ] 实现本地排行榜
- [ ] 添加背景音乐

## 许可证

MIT License

## 作者

Xinze Chao - [GitHub](https://github.com/Sin10874)

---

享受游戏！🚀🐱