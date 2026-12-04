# 《页面验收清单》（在业务端照着点）

> 用途：AI 生成页面后，你在真实业务项目里逐条验收。检测项都是**能用眼睛看或一条命令查**的，不依赖我的判断。
> 用法：复制这份清单到 issue/任务里，逐条打勾；任一条不通过就退回重做，不要"先合再改"。

## 0. 先跑命令（30 秒，客观判定）

```bash
# ⓿ 还原 / 迁移类任务（照原型或业务端重画）先清点，产出清单交人确认
npm run skills:inventory -- --src <原型或业务端目录>

# ⓿ 存量页面原地改先审计（分级报告，不是通过/失败）—— 新页面不用跑这两条
npm run skills:audit -- --dir <存量页面目录> --md audit.md

# ① 一条命令查完：组件真实 / 属性真实 / 插槽真实 / 类名存在 / 图标名存在 / 无硬编码色值 /
#    var(--*) 变量真实 / 圆角·间距·阴影·字体族不写死 / 没用禁用件 / 根为 .page
#    路径可直接指目录，也可指单个 .vue
npm run skills:check-page -- --dir vue/src/examples

# ①-b 有清点表时加 --against：缺页 / 缺按钮 / 缺页签 / 缺表格 / 缺分页 / 缺宫格 / 缺导航分组
npm run skills:check-page -- --dir <交付页面目录> --against .page-inventory/inventory.json --shell <外壳文件>

# ② 真实类型检查（页面放在 vue/src/examples/ 就会被这条覆盖）
cd vue && npx vue-tsc --noEmit -p tsconfig.examples.json

# ③ 人工补两条 grep（命令只查「名字在不在」，查不出「语义对不对」）
grep -n 'class="ds-btn\|class="inp\|class="sel\|class="mdl-' <生成的页面>
grep -noE 'icon="[a-z0-9-]+"' <生成的页面>      # 逐个对照 icons.md
```

①②全绿 + ③无输出 = 自动项通过。剩下的是肉眼项（下面 1–10 组）。

> ①现在还会打印 **⚠ 提示**（如「用了第三方组件 el-input」）——不影响退出码，但看到就要按 `tb-ds-components` §4 裁决表确认是「回退」还是「整页替换」，并写注释。
> 用 `--against` 时还会打印「原型标题是动态值，无法自动核对」的提示——去清点表里人工确认这一页到底交没交。

## 0.5 重建 / 迁移类（照原型重画）额外验

- [ ] 清点表「本次交付」列每行都填了；写 ✗ 的行有理由，且用户确认过。
- [ ] 数量对账四行核过：源 .vue / 页面 / **弹层组件** / 路由。弹层那行是 0 就说明工具没扫到，先修清点再动手。
- [ ] `--against` 0 error，且**带了 `--route`**（不给会拿整个模块的原型来比，把别条路由的按钮算成缺口）。
- [ ] 「挂多条路由」的条目的提示逐条看过：那些是先按钮并集，哪些属于本次交付要心里有数。
- [ ] 外壳层一个没漏：顶栏一级目录、侧栏分组与子项、页头动作、面包屑分组前缀。
- [ ] 形态照抄：原型宫格→还是宫格，原型整页详情→不是弹窗，原型页签→不是下拉。
- [ ] 没有原型里不存在的模块（统计卡、概览图、多出来的筛选下拉）。
- [ ] 骨架 CSS 里**没有手抄 reset**（reset 由 `ds-vue.css` 提供；抄一半校验器会报，见 SKILL §0.4）。

## 0.6 弹层（弹窗 / 抽屉）专项

- [ ] **页签面板常驻**：逐个页签点一遍，在某个页签里填一半表单 / 翻到第 2 页表格 / 滚到中段，切走再切回——内容还在原样。切页签时弹窗高度、底栏位置、内容区宽度全程不变。
- [ ] **键盘 Tab 走一遍**：焦点不会跑进非活动面板（`display:none` / `opacity:0` 都会漏）。
- [ ] **非活动面板仍占位**：在最高页签里增删一行，弹窗高度跟着变、其余页签不塌。
- [ ] **二级页签同口径**：弹窗里再嵌分段页签（成员角色 / 发布授权 / 管理员这类），同样验一遍上面三条。
- [ ] **宽度照原型**：量实际像素宽度对得上原型；抽屉 / 弹窗里放表格时，最后一列（状态、操作）完整可见，没有横向滚动条。
- [ ] **表单标签在上**：截图看标签与控件是上下关系，不是「固定宽度左列 + 控件」；最长的那条标签不换行，控件不被挤到 200px 出头，右侧没有莫名空白。
- [ ] 窄弹窗（≤ 640px）里字段是一行一个；宽弹窗（≥ 720px）才两列。

## 1. 通用（每页都要）

- [ ] 筛选区：**查询**是蓝实底主按钮、**重置**是灰描边默认按钮，**两者都没有图标**（只有文字）。
- [ ] 根节点是 `.page`，内容分块是 `.card` + `.section-head`（没有自写 `padding: 24px` 的 div）。
- [ ] 页面自己的布局（筛选控件宽度之类）写在自己的 `<style scoped>` 类里或模板 `style=` 上都可以；但**颜色、字号、圆角、阴影不许**出现在这两处。
- [ ] 色块、文字、边框、阴影全部来自 `var(--*)`；**没有** `#1966FF` 这类字面值。
- [ ] 按钮/输入/选择/表格/弹窗都是 `<Button>` `<Input>` `<Select>` `<DataTable>` `<Modal>`，不是手写类名。
- [ ] **实测字体族**：在浏览器里对 3 个元素取 `getComputedStyle(el).fontFamily` —— 一个 ds 组件（`Button`/`Select`）、一个用原生 `<button>` 做的容器（磁贴 / 卡片入口）、一个表格单元格。三者都必须回 `"PingFang SC", "Microsoft YaHei", system-ui, sans-serif`；出现 `Arial` / `Times New Roman` 就是 reset 漏了表单控件那一条（§0.4）。
- [ ] **实测同组控件同高**：分页器、工具栏这类一组小方盒，逐个 `getComputedStyle(el).height`；页码、箭头、省略号、每页条数选择器、跳页输入必须数字相同（28 或 24，不能 28 与 24 混排）。
- [ ] **间距体检 0 处**：跑下面的脚本，输出必须 `[]`。出现条目就是「两个内容块贴死 0px」——多是父容器没 `gap`，或者多列布局的列内部忘了再套 `.stack-tight`（§0.6）。
- [ ] **应用 / 产品图标是渐变磁贴**：取一个图标元素的 `getComputedStyle(el).backgroundImage`，必须是 `linear-gradient(...)` 且 `color` 是白；尺寸 40 / 48 的圆角 12、24 / 28 的圆角 8。出现「浅色底 + 同色图标」或纯色底，就是没按 `tb-ds-tokens` §1.1.1 画。
- [ ] **图标与文本按行盒对齐**：取图标容器的 `height` 与对应文本的 `lineHeight`（`.alert-icon` ↔ `.alert-title`、`.msg-icon` ↔ `.msg-text`、`.mdl-icon` ↔ `.mdl-title`），两者必须相等（或差 ≤ 0.5px）；只有一行的形态容器 `alignItems` 必须是 `center`。**不要用文字墨迹（canvas `actualBoundingBox`）当基准**：含标点的长串墨迹中心天然低 0.5px 左右，按它调会把伪差当成 bug。
- [ ] **浮层选项的文字与悬停底**：展开一个下拉，取 `.sel-option`（或 `.ds-dropdown-item`）的 `color` 必须等于 `--color-text-1`（#1e1f24），把鼠标移到某一项上，`backgroundColor` 必须是 `--color-fill-2`（#eff0f3）；**已选中的项悬停时 `backgroundColor` 必须仍是它自己的选中底 `--color-primary-bg-subtle`**（既不翻成灰、也不加深），加深就会出现同一列两种蓝。
- [ ] 编译通过：`pnpm ts:check`（或 `vue-tsc --noEmit`）0 error。
- [ ] 暗色下无白块：把 `<html data-theme="light">` 改成 `dark`，页面全部可读，没有亮底白字/纯黑块。
- [ ] 窄屏（1024 / 1280 两个宽度）下不出现横向滚动条；表格该横滚就横滚，不是把文字挤成竖排。

## 2. 列表页

- [ ] 首次进入无数据时显示 `Empty`（不是空白行）。
- [ ] 加载中：表格有遮罩或骨架，不是"闪一下空白"。
- [ ] 筛选后行数变化正确；点「重置」回到全量。
- [ ] 分页切换后表格回到顶部；分页只有**一种**（内建 pager 或独立 `Pagination`，不要两个都出现）。
- [ ] 状态列是 `Tag`，颜色与该状态语义一致（启用=绿、停运=红、待审=琥珀）。
- [ ] 行操作超过 3 个时收进 `Dropdown`；危险操作有 `Popconfirm` 二次确认。

## 3. 筛选 / 查询页

- [ ] 「更多条件」展开/收起不跳位；收起后已选条件仍以 `Tag` 回显。
- [ ] 校验失败的字段在控件下方给**文字原因**（不是只有红框）。
- [ ] 重置会把所有字段清空（包括日期区间）。

## 4. 新增 / 编辑表单

- [ ] 字段 ≤ 8 个用 `Modal`，> 8 个用 `Drawer`。
- [ ] 必填项留空提交 → 出现错误文案，焦点/滚动能定位到第一个错误。
- [ ] 提交中按钮 `loading` 且不可重复点；提交成功后弹 `message.success`。
- [ ] 关闭再打开，表单值已重置（不是残留上次输入）。
- [ ] 有未保存内容时关闭 → 弹 `Popconfirm` 确认，不是直接关掉。
- [ ] 弹窗高度：切换页签时**不跳**（有页签时才检查这条）。

## 5. 详情页

- [ ] 字段缺失显示「—」，不留空白。
- [ ] 长文本不撑破卡片；超长时有换行或「展开更多」。
- [ ] 加载中给骨架（`Skeleton`），不是白屏。
- [ ] 返回列表后筛选条件还在（若产品要求保留）。

## 6. 统计看板

- [ ] 一屏不超过三种图形（趋势 + 构成 + 排行）。
- [ ] 图表空数据时显示空态，不是只有坐标轴的空图。
- [ ] 切换时间范围时有 loading，且不会同时出现旧数据和新数据。
- [ ] 暗色下图表文字、网格线可读。
- [ ] 单位写在标题或轴上，不是只写在图例里。

## 7. 配置管理页

- [ ] 左侧分组切换后右侧表单内容正确，不串组。
- [ ] 有未保存修改时切换分组 → 有提示或拦截。
- [ ] 只读态下所有控件不可编辑（不只是看起来灰）。

## 8. 多步骤页

- [ ] 每步单独校验，未通过不能进下一步。
- [ ] 「上一步」在第一步禁用；最后一步按钮文案是「提交」类动作。
- [ ] 中途「放弃」需要确认；确认后回到第一步且数据清空。
- [ ] 顶部步骤条状态（完成/进行中/等待）与当前位置一致。

## 9. 弹窗里有页签时（对照 AGENTS.md H1–H6）

- [ ] 逐个页签点一遍：弹窗高度、底栏位置、内容区宽度全程不变。
- [ ] 在内容最多的页签里增删一行，弹窗高度跟着变，其余页签不塌。
- [ ] 键盘 Tab 走一遍，焦点不会跑进隐藏页签。
- [ ] 切页签前后，页签里的表单值 / 表格分页 / 滚动位置保持原样（面板没有销毁重建）。
- [ ] 抽屉（Drawer）与弹窗内的二级页签同样满足上面四条——不是只管居中弹窗。

## 10. 回退 Element Plus 的地方

- [ ] 每处回退都有注释说明原因（如"需要列排序，自研 DataTable 无 sortable"）。
- [ ] 回退组件的外观没有靠改 `el-*` 样式去"假装中台"——若必须改，记录进项目规范。

---

## 11. 间距体检（粘进 DevTools Console 就能跑）

**用途**：机器找「两个内容块之间贴死 0px」。人眼扫一屏只能看到显眼的那两三处，弹窗里一列四块、翻两页就漏了。

**怎么用**：打开要验的页面 → 把要扫的弹窗 / 抽屉 / 卡片逐个打开（脚本扫的是当前 DOM，非活动页签因 `visibility: hidden` 会被跳过，所以每个页签都要点一遍）→ 粘进 Console 回车 → 输出必须是 `[]`。

```js
(() => {
  const ROOTS = '.mdl-body, .drw-body, .ct-ws-panel, .ct-card-body, .ct-frm, .ct-flow-props, .stack, .stack-tight, .stack-loose, .ct-stack';
  const CONTENTY = /^(H[1-6]|P|PRE|LABEL|TEXTAREA|INPUT|SELECT|UL|OL|DL|BLOCKQUOTE)$/;
  const isInline = (el) => /inline/.test(getComputedStyle(el).display);
  const found = [];
  for (const root of new Set(document.querySelectorAll(ROOTS))) {
    for (const el of [root, ...root.querySelectorAll('*')]) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (/flex/.test(cs.display) && cs.flexDirection !== 'column') continue;
      if (cs.gap && cs.gap !== '0px' && cs.gap !== 'normal') continue;   // 父级已经有 gap，安全
      const kids = [...el.children].filter((k) => k.getBoundingClientRect().height > 0 && !isInline(k));
      for (let i = 1; i < kids.length; i++) {
        const a = kids[i - 1].getBoundingClientRect(), b = kids[i].getBoundingClientRect();
        if (b.top - a.bottom > 0.5 || b.top < a.top) continue;            // 有间距 / 不是上下相邻
        const contenty = (k) => CONTENTY.test(k.tagName) || /foot|hint|code|field|row|block|desc|title/.test(k.className);
        if (!contenty(kids[i - 1]) && !contenty(kids[i])) continue;        // 两边都不是内容块，跳过（布局骨架）
        found.push(`${el.className || el.tagName} | ${kids[i - 1].tagName}.${kids[i - 1].className} → ${kids[i].tagName}.${kids[i].className}`);
      }
    }
  }
  console.table([...new Set(found)]);
  return [...new Set(found)];
})()
```

**读结果**：

| 输出 | 说明 | 怎么修 |
| --- | --- | --- |
| `xxx-card ct-card-panel \| tabs-bar → ct-card-body` | 卡片头页签贴正文，**这是设计意图**（通栏分割线由页签条画） | 不用改 |
| `xxx-grid2 > div \| h3 → div.ds-textarea-wrap` / `div.ct-ws-panel-foot → pre` | 父容器没 gap，靠 margin 顶 | 给容器加 `class="stack-tight"`（§0.6） |
| `xxx-panel \| label → button` | 扁平结构里混进了按钮 | 按钮包一层 `.xxx-foot`，外层用 `.stack` |

**注意**：脚本刻意只看「内容块」，`ct-app / ct-hostbar / ct-body / ct-main / ds-overlay / drw / mdl 的 head-body 段` 这类**布局骨架**本来就该 0 间距（由各自 `padding` 分隔），不在检查范围内。这份 ROOTS 白名单本身就是答案：**只有内容区才需要 gap**。

---

## 12. 外壳滚动归属与滚动条稳定

**要的效果**：顶栏、侧栏、面包屑**永远不动**，只有内容区滚；开/关弹窗时背景宽度**一像素都不变**。

### 12.1 三层缺一层就整页滚

| 层 | 必须写 | 写错的后果 |
| --- | --- | --- |
| 外壳（`.app-shell` / `.xx-app`） | `height: 100vh; height: 100dvh; overflow: hidden` | 写成 `min-height: 100vh` → 内容把外壳撑高，`document` 接管滚动，顶栏侧栏一起滚走（**这是最常见的错法**） |
| 中间 flex 层（body / main） | `min-height: 0`（必要时加 `overflow: hidden`） | flex 子项默认 `min-height: auto` 不收缩，内容照样把外壳撑开 |
| 内容区（唯一滚动容器） | `flex: 1 1 auto; min-height: 0; overflow-y: auto; scrollbar-gutter: stable` | 缺 `gutter` → 筛选后列表变短、开弹窗时卡片横向跳 15px |

### 12.2 实测脚本（粘进 Console）

```js
(() => {
  const pick = (s) => { const el = document.querySelector(s); return el ? Math.round(el.getBoundingClientRect().top) : null; };
  const scroller = [...document.querySelectorAll('*')].find((el) => {
    const cs = getComputedStyle(el);
    return /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1 && el.clientHeight > 200;
  });
  if (!scroller) return '⚠️ 找不到内容区滚动容器：滚动多半落在 document 上';
  const before = { docScrollH: document.documentElement.scrollHeight, docClientH: document.documentElement.clientHeight, topbar: pick('header, .topbar, .ct-hostbar, .st-header'), aside: pick('aside, .ct-aside, .st-side'), crumb: pick('.ct-main-head, .st-crumb') };
  scroller.scrollTop = 800;
  const after = { topbar: pick('header, .topbar, .ct-hostbar, .st-header'), aside: pick('aside, .ct-aside, .st-side'), crumb: pick('.ct-main-head, .st-crumb'), width: scroller.clientWidth };
  const docScrolls = before.docScrollH > before.docClientH + 1;
  const fixed = after.topbar === before.topbar && after.aside === before.aside && after.crumb === before.crumb;
  return { docScrolls, fixed, before, after, gutter: getComputedStyle(scroller).scrollbarGutter };
})()
```

**判定**：
- `docScrolls` 必须是 **false**（整页不滚）；
- `fixed` 必须是 **true**（顶栏 / 侧栏 / 面包屑 top 不变）；
- `gutter` 必须是 `stable`。

### 12.3 弹窗开关不抖动

打开任意弹窗，再关掉，两次都取 `document.body.clientWidth` 与主内容容器的 `clientWidth` + 子卡片 `left`：**三个数必须完全一致**。

- 内容区已 `scrollbar-gutter: stable`，且外壳锁高（document 不滚）→ 锁 body 不会让任何东西变宽。
- **不要**给 `html` 加 `scrollbar-gutter: stable`：整屏不滚的外壳会被它永久挤窄 15px（本仓库踩过，见 `global.css` 该位置的注释）。
- 页面**不要**自己写 `body { overflow: hidden }` 锁滚动：`OverlayShell` 已经按 `innerWidth - clientWidth` 补 `padding-right`，自己再写一套会和它打架。

### 12.4 已知反例（照抄就会错）

```css
/* ❌ 外壳被内容撑高，滚动条跑到 document 上 */
.xx-app { min-height: 100vh; }

/* ❌ 中间层没写 min-height: 0，flex 不收缩 */
.xx-main { flex: 1 1 auto; }

/* ❌ 内容区会滚，但滚动条出现/消失时宽度会跳 */
.xx-main-body { overflow-y: auto; }
```

---

## 13. 满屏弹层、页签单线、占位文字居中（三个「看起来没问题其实错位」的项）

### 13.1 满屏弹层必须留边

```js
// 弹层打开后跑：左右各留 60、上下各留 45 是基准（原平台 st-modal 最终口径）；圆角 12、有阴影、外面有遮罩
(() => {
  const box = document.querySelector('.ct-designer, .st-modal, [class*="-modal"]:not([class*="mask"]):not([class*="layer"])');
  if (!box) return '没找到弹层容器';
  const r = box.getBoundingClientRect();
  const cs = getComputedStyle(box);
  const layer = box.parentElement;
  const mask = layer?.querySelector('[class*="mask"]');
  return {
    gapX: Math.round((innerWidth - r.width) / 2),
    gapY: Math.round((innerHeight - r.height) / 2),
    radius: cs.borderRadius,
    shadow: cs.boxShadow !== 'none',
    mask: mask ? getComputedStyle(mask).backgroundColor : '无遮罩',
  };
})()
```

判定：`gapX = 60`、`gapY = 45`、`radius = 12px`、`shadow = true`、有遮罩。
**`gapX / gapY` 为 0 就是纯满屏**——用户明确否掉这种形态（「以后请不要出现纯满屏不留空隙的设计」）。

### 13.2 页签条只能有一条线

```js
// 任取一个页签容器：容器有 1px 下边框，且内部 .tabs 的下边框必须是 0
(() => {
  const wrap = document.querySelector('.tabs-bar, .ct-editor-tabs, .ct-prop-tabs, .ct-design-tabs, .sc-prop-tabs, .sc-editor-tabs');
  if (!wrap) return '没找到页签容器';
  const tabs = wrap.querySelector('.tabs');
  return {
    wrapBorder: getComputedStyle(wrap).borderBottomWidth,
    tabsBorder: tabs ? getComputedStyle(tabs).borderBottomWidth : 'n/a',
  };
})()
```

判定：`wrapBorder = '1px'` 且 `tabsBorder = '0px'`。两个都是 1px 就是双线——视觉上表现为「页签下面有一条明显的线，往右突然变浅」。

### 13.3 模拟输入框的占位文字要居中

```js
// 取一个「假输入框」（预览里用 div 画的），比对盒中心与文字行盒中心
(() => {
  const box = [...document.querySelectorAll('*')].find(
    (el) => el.children.length === 0 && /^请输入/.test(el.textContent?.trim() ?? ''),
  );
  if (!box) return '没找到占位文字';
  const r = box.getBoundingClientRect();
  const rng = document.createRange();
  rng.selectNodeContents(box);
  const t = rng.getBoundingClientRect();
  return {
    display: getComputedStyle(box).display,
    boxCenter: Math.round((r.top + r.height / 2) * 10) / 10,
    textCenter: Math.round((t.top + t.height / 2) * 10) / 10,
  };
})()
```

判定：`display = 'flex'`，且两个中心相差 **≤ 1px**。差到 5px 以上就是 `display: block` + 固定高 + `line-height` 的老写法（行盒贴顶，文字看着偏上）。

### 13.4 带蒙层的弹层必须锁住背景滚动

```js
// 弹层打开状态下跑：把鼠标放在蒙层/弹层上滚轮，背景的滚动容器不许动
(async () => {
  const box = document.querySelector('.ct-main-body') ?? document.scrollingElement;
  const before = box.scrollTop;
  box.scrollTop = before; // 先归位
  // 手动派发一次滚轮不会真的滚（合成事件不触发默认行为），所以这里看两个 overflow 是否被锁
  return {
    bodyOverflow: getComputedStyle(document.body).overflow,
    boxOverflow: getComputedStyle(box).overflowY,
    scrollTopBefore: before,
  };
})()
```

再配合**真实滚轮**（DevTools 里在蒙层上滚一下，或 Playwright `mouse.wheel`）：判定 `bodyOverflow = 'hidden'`、`boxOverflow = 'hidden'`，且滚轮后背景容器的 `scrollTop` **不变**；关闭弹层后两者恢复原值、背景能正常滚。

常见错法：只写 `document.body.style.overflow = 'hidden'`。本项目外壳是 `.ct-app`（100vh + overflow hidden）+ `.ct-main-body`（唯一滚动容器），**锁 body 完全拦不住 `.ct-main-body`**。

注意：`overflow: hidden` 的元素仍可被 `el.scrollTop = 400` 程序化滚动，所以「设 scrollTop 看变不变」不能作为判定依据，必须用真实滚轮。

---

## 14. 大弹窗里再打开弹窗：层级必须压得住

**要的效果**：全屏工作区里点任何按钮打开的 `Modal`/`Drawer` 都在工作区**之上**，可点、可关；工作区自己压在中台浮层**之下**。

### 14.1 量层级

```js
// 工作区打开 + 里面再开一个弹窗时跑
(() => {
  const designer = document.querySelector('.ct-designer-layer, .st-modal-layer, [class*="designer-layer"]');
  const overlay = document.querySelector('.ds-overlay-layer');
  const mdl = document.querySelector('.mdl');
  const z = (e) => (e ? getComputedStyle(e).zIndex : 'n/a');
  const rect = mdl?.getBoundingClientRect();
  const hit = rect ? document.elementFromPoint(rect.left + rect.width / 2, rect.top + 20) : null;
  return {
    designerZ: z(designer),
    modalOverlayZ: z(overlay),
    topElement: hit ? `${hit.tagName}.${String(hit.className).slice(0, 30)}` : null,
  };
})()
```

判定：`designerZ` 必须是 `var(--z-mask)` 解析值 **1000**，`modalOverlayZ` = **1010**，`topElement` 必须落在弹窗内部（`.mdl` / `.mdl-body` / 输入框等）。

`designerZ` 是 1300、1400 这类手写大数字 → 里面所有弹窗都被盖住（界面上表现为「点了按钮什么都没出现，其实它开着、在下面」）。

### 14.2 层级 token 表（不要再自己发明数字）

| token | 值 | 用途 |
| --- | --- | --- |
| `--z-dropdown` | 100 | 菜单 / 下拉 |
| `--z-mask` | 1000 | 页面级遮罩、**全屏工作区外壳** |
| `--z-modal` | 1010 | `Modal` / `Drawer` 浮层 |
| `--z-message` | 1200 | 全局提示、气泡提示 |

---

## 不通过时怎么反馈（给我 / 给 AI）

把这条贴回去即可：

```
页面：<路径>
不通过项：<清单编号，如 4-3>
现象：<看到什么>
期望：<按清单应该是什么>
```
