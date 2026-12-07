# 把 esri-package-unpack 发布到 PyPI：你要自己做的 3 步

背景：代码这边已经准备好了（pyproject.toml、README 里的安装说明、自动发布的 GitHub Actions 工作流），已推到
https://github.com/shenjiayi692-maker/esri-package-unpack 的 main 分支。
发布用的是 PyPI 的"可信发布"（Trusted Publishing）：**不需要密码或 API Token**，GitHub 发布版本时会自动把包传到 PyPI。
名字 `esri-package-unpack` 在 2026-12-07 查过，PyPI 上还没人用。

发布成功后，任何人都可以用 `pip install esri-package-unpack` 安装，然后在命令行用 `esri-unpack`。

---

## 第 1 步：注册 PyPI 账号（约 10 分钟）

1. 打开 https://pypi.org/account/register/ ，填用户名、邮箱、密码，注册。
2. 去邮箱点确认链接（不确认邮箱就不能发布）。
3. 开两步验证（2FA，PyPI 强制要求）：登录后打开 https://pypi.org/manage/account/ ，在 "Two factor authentication" 里选
   **Add 2FA with authentication application**，用手机上的验证器 App（Google Authenticator、1Password、Authy 等）扫码。
4. PyPI 会给你一组**恢复码**（recovery codes），存到密码管理器或打印出来。手机丢了只能靠它登录。

## 第 2 步：添加"待定的可信发布者"（pending trusted publisher，约 3 分钟）

这一步是告诉 PyPI："以后由这个 GitHub 仓库的这个工作流来发布 esri-package-unpack"。因为包还没发布过，所以叫"待定"。

1. 打开 https://pypi.org/manage/account/publishing/
2. 在 "Add a new pending publisher" 下面选 **GitHub** 标签页，**一字不差**地填：

| 栏目 | 填什么 |
|---|---|
| PyPI Project Name | `esri-package-unpack` |
| Owner | `shenjiayi692-maker` |
| Repository name | `esri-package-unpack` |
| Workflow name | `publish.yml` |
| Environment name | `pypi` |

3. 点 **Add**。下面的列表里会出现这一条。

注意：待定发布者不会"占住"名字。如果别人在你第 3 步之前抢先发布了同名包，这条就失效。所以第 2 步做完后尽快做第 3 步。

（可选，更安全）在 GitHub 仓库里建同名环境：打开
https://github.com/shenjiayi692-maker/esri-package-unpack/settings/environments ，点 **New environment**，名字填 `pypi`，保存。
不建也行，第一次运行时 GitHub 会自动建。

## 第 3 步：在 GitHub 创建版本 v0.1.0（约 3 分钟）

1. 打开 https://github.com/shenjiayi692-maker/esri-package-unpack/releases/new
2. **Choose a tag**：输入 `v0.1.0`，点下面出现的 "Create new tag: v0.1.0 on publish"。Target 保持 `main`。
3. **Release title**：`v0.1.0`
4. 说明（可以直接复制）：
   ```
   First release on PyPI.

   pip install esri-package-unpack
   esri-unpack --help

   Needs 7-Zip and GDAL (ogr2ogr/ogrinfo) on PATH; see the README.
   ```
5. 点 **Publish release**。

然后：
- 打开 https://github.com/shenjiayi692-maker/esri-package-unpack/actions ，会看到 "Publish to PyPI" 在运行（先跑 26 个测试、打包、检查，再上传），一般 1–2 分钟，变成绿色对勾就成功了。
- 打开 https://pypi.org/project/esri-package-unpack/ ，能看到页面就说明发布好了。
- 如果变成红叉，把出错的那一步截图或复制日志发给 Claude。最常见的原因是第 2 步的五个值有一个打错（大小写、`.yml` 后缀、环境名 `pypi`）。

以后发新版本：让 Claude 改版本号（`esri_unpack.py` 里的 `__version__`），你再建一个新的 release（如 `v0.1.1`）即可。同一个版本号在 PyPI 上只能发一次，不能覆盖。
