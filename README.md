# 停在水上

纯静态网页，没有后端、没有数据库，也不需要编译。把整个文件夹传到任何静态空间就能用。

## 先在电脑上看一眼

直接双击 `index.html` 打不开（浏览器不允许从本地文件加载模块），要起一个小服务器。在这个文件夹里运行其中一条：

```bash
python3 -m http.server 8080
# 或者
npx serve .
```

然后打开 `python3` 那条对应的 http://localhost:8080 ，或 `npx serve` 显示的地址。

## 部署

**Netlify（最省事）**：打开 https://app.netlify.com/drop ，把解压后的文件夹拖进去。

**Vercel**：在这个文件夹里运行 `npx vercel --prod`，框架选 Other，编译命令留空。

**Cloudflare Pages**：新建项目，选直接上传，上传这个文件夹。

**GitHub Pages**：把所有文件放在仓库根目录，Settings → Pages → 选 main 分支、`/ (root)`。放在子路径下也能正常运行。

**自己的服务器（nginx）**：

```nginx
server {
  listen 80;
  server_name 你的域名;
  root /var/www/lantern;
  index index.html;
  gzip on;
  gzip_types text/css application/javascript text/javascript;
  location ~* \.(woff2|jpg)$ { expires 30d; }
  location ~* \.(js|css)$ { add_header Cache-Control "no-cache"; }
}
```

国内服务器绑定域名需要先备案；没有备案的话，用海外或香港的节点。

## 注意

- 要用 https（上面几个平台自带），否则部分手机不能全屏。
- `.js` 文件必须以 `text/javascript` 或 `application/javascript` 类型返回，否则页面会停在加载。
- 需要支持 WebGL 2 的浏览器（近几年的手机和电脑都可以）。
- 看过哪些剧情、性别和画质的选择、写在灯上的话，都只存在玩家自己的浏览器里，不会上传。
- 没有任何外部请求，字体也在包里。

## 文件

| 文件 | 内容 |
| --- | --- |
| `index.html` | 页面、按钮、文字样式 |
| `main.js` | 启动、镜头、点击、界面 |
| `game.js` | 主流程：漂流、点灯、结尾 |
| `stories.js` `stories2.js` | 全部剧情和结尾，改台词就改这里 |
| `when.js` | 每段剧情发生的时间和排序 |
| `sex.js` | 男女称呼 |
| `minis.js` | 20 种互动 |
| `souls.js` | 光点人物和动作 |
| `sets.js` `places.js` | 剧情里的地点、水面上的远景和物件 |
| `road.js` `talk.js` | 路上的特殊场景（概率在 `talk.js` 的 `roll`）、台词的显示方式 |
| `moods.js` | 每种关系的天色和氛围 |
| `light.js` `world.js` `flora.js` `post.js` | 光照、水和树、花海、后期 |
| `quality.js` | 画质自动调节 |
| `audio.js` | 声音（实时合成，没有音频文件） |
| `vendor/` | three.js r180 |
| `fonts/` | 思源宋体，已裁剪 |

## 加一段剧情

打开 `stories2.js`，照着已有的格式加一行，例如 `family` 的 `a`（小时候）：

```js
['名字', 7, '七岁 · 地点', '第一行，/第二行。', '结尾第一行，/第二行。', '提示后半句', '动作', '地点 人物', '玩法'],
```

`/` 是换行；`{儿子|闺女}` 会按玩家性别显示；`TA` 会变成他或她。动作、地点和玩法用文件里已经出现过的组合最稳妥。

## 第三方

- three.js — MIT（`vendor/three-LICENSE.txt`）
- 思源宋体 Noto Serif SC — SIL OFL 1.1（`fonts/OFL.txt`）

天空、花、树、水、人物和声音都由程序生成，没有使用外部素材。
