# 革命与帝国 · 1789—1815

一幅可离线浏览的欧洲历史地图。沿时间轴查看法国大革命与拿破仑时代的政权更替、参战阵营、军事占领和战役。

## 打开地图

下载仓库并解压，双击 **index.html**。也可以单独下载这一份 HTML，用桌面版 Edge 或 Chrome 打开。浏览地图无需安装依赖。

- 默认展示 1812 年 9 月。点击左下角年月跳转，空格播放或暂停，左右键逐月查看。
- 悬停查看执政者，单击锁定地区。拖动平移，滚轮缩放。对比模式可选择基准月份。
- 右栏可切换战区、查看双方当月与累计死伤，以及资料来源。导出功能将当前视野录制为 WebM 视频。

![地图预览](tools/verification/preview.png)

## 文件

| 文件 | 内容 |
| --- | --- |
| [使用说明](使用说明.md) | 操作方法和数据局限 |
| [演示视频](1789-1815.webm) | 324 个月的动态演示 |
| [逐月参战与已录死伤](逐月参战与已录死伤.csv) | 按月分战区统计，另附汇总行 |
| [战役资料](战役死伤资料.csv) | 战事、死伤估算和来源 |
| [需求设计](需求设计.md) | 原始设计目标，部分仍待完善 |

## 历史资料的范围

时间轴覆盖 1789 年 1 月至 1815 年 12 月。地图根据历史底图和已收录事件分段更新。部分小邦与占领区经过简化，未确认的月份沿用前次状态。39 条战事记录中有 12 场可按同一口径累计双方死伤，空白代表缺少数据。累计值只涵盖这些会战，不能当作战争总损失。

## 从源码重新打包

修改 data/history.js、data/events.js 或 tools 中的页面与脚本后，在仓库根目录运行以下命令。使用 Python 3 即可。

~~~sh
python tools/pack.py
~~~

仓库已附 data/map.js。仅在重新处理地理数据时，才需要以下额外步骤。建议在单独的 Python 虚拟环境中执行。

~~~sh
python -m pip install numpy pillow shapely
python -m pip download --no-deps --dest tools basemap-data==2.0.0
python tools/build.py
python tools/pack.py
~~~

测试和视频生成脚本使用 Node.js、Playwright 和本机 Edge。运行 tools/audit.cjs 会重新生成 CSV 文件。

## 数据致谢

- [A. Ourednik · Historical Basemaps](https://github.com/aourednik/historical-basemaps)，1783、1800、1815 年图幅。
- [Natural Earth](https://www.naturalearthdata.com/)，陆地、河流及湖泊。
- [Matplotlib Basemap](https://matplotlib.org/basemap/stable/)，地形阴影。
- 其他史料见地图内的资料说明和战役资料表。第三方数据适用各自的使用条款。
