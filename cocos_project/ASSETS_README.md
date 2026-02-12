# 游戏资源说明

## 概述
本项目使用SVG矢量图作为占位资源，你可以随时替换为更高质量的PNG图片。

---

## 背景图 (assets/texture/bg/)

| 文件名 | 用途 | 尺寸 |
|--------|------|------|
| bg_bootstrap.svg | 启动加载背景 | 750x1334 |
| bg_mainmenu.svg | 主菜单背景 | 750x1334 |
| bg_gameplay.svg | 游戏场景背景 | 750x1334 |

**替换建议**：
- 使用节日氛围的图片（红色、金色主题）
- 保持16:9或9:16比例
- 建议分辨率：750x1334（iPhone标准）

---

## 角色立绘 (assets/texture/characters/)

| 文件名 | 角色 | 特征 |
|--------|------|------|
| uncle1.svg | 大伯 | 严肃中年男性 |
| aunt2.svg | 三姑 | 八卦中年女性 |
| cousin3.svg | 表弟 | 狡猾年轻人 |

**已有角色（第1章）**：
- 大伯 (uncle1)
- 三姑 (aunt2)
- 表弟 (cousin3)

**需要补充的角色（第2-4章）**：
- aunt1.svg - 大姑
- aunt2.svg - 二姨（已存在，需重命名区分）
- uncle3.svg - 三舅
- cousin_male.svg - 表哥
- cousin_female.svg - 表妹
- grandpa.svg - 爷爷
- grandma.svg - 奶奶
- father.svg - 爸爸
- mother.svg - 妈妈

**替换建议**：
- 使用卡通风格或国风插画
- 统一尺寸：200x200像素
- 透明背景（PNG格式）

---

## UI图标 (assets/texture/ui/)

### 状态图标
| 文件名 | 用途 | 说明 |
|--------|------|------|
| icon_reputation.svg | 声望 | 金色皇冠 |
| icon_sanity.svg | 理智 | 紫色大脑+闪电 |
| icon_redpacket.svg | 红包 | 红色红包+福字 |

### 稀有度边框
| 文件名 | 用途 | 颜色 |
|--------|------|------|
| frame_common.svg | 普通祝福 | 灰色 |
| frame_rare.svg | 稀有祝福 | 蓝色 |
| frame_epic.svg | 史诗祝福 | 紫色 |
| frame_legend.svg | 传说祝福 | 金色 |

**替换建议**：
- 图标尺寸：64x64像素
- 边框尺寸：150x200像素（祝福卡片）
- 保持风格统一

---

## 如何替换资源

### 方法1：直接替换文件
1. 准备新的PNG图片
2. 删除对应的SVG文件
3. 将PNG文件放入相同目录
4. 保持文件名一致（只改扩展名）

### 方法2：在Cocos Creator中替换
1. 打开Cocos Creator
2. 在资源管理器中找到对应文件
3. 右键 → "重新指定资源"
4. 选择新的图片文件

---

## 免费资源网站推荐

如需更高质量的资源，可从以下网站获取：

### 图片素材
- **Unsplash** (unsplash.com) - 免费高清图片
- **Pexels** (pexels.com) - 免费图片和视频
- **Pixabay** (pixabay.com) - 免费矢量图

### 游戏素材
- **itch.io** (itch.io/game-assets/free) - 免费游戏资源
- **OpenGameArt** (opengameart.org) - 开源游戏素材
- **Kenney.nl** (kenney.nl/assets) - 免费游戏资源包

### 中文字体
- **Google Fonts** - Noto Serif SC（已用于HTML版本）
- **阿里巴巴普惠体** - 免费商用字体
- **思源宋体/黑体** - Adobe开源字体

---

## 注意事项

1. **命名规范**：保持文件名与代码中引用的一致
2. **格式支持**：Cocos Creator支持PNG、JPG、SVG、WebP
3. **内存优化**：移动端建议使用压缩后的PNG或WebP
4. **版权注意**：商用游戏请确保资源有合法授权

---

## 当前资源状态

✅ 已创建：
- 3个背景图（SVG）
- 3个角色立绘（SVG）
- 3个状态图标（SVG）
- 4个稀有度边框（SVG）

⏳ 待补充：
- 9个角色立绘（第2-4章）
- 祝福图标（可选）
- 商店物品图标（可选）
- 特效图片（可选）

---

这些SVG资源足够让游戏运行起来，你可以随时替换为更精美的素材！
