# MyApplicationRN - React Native for HarmonyOS

This is a [**React Native**](https://reactnative.dev) project for HarmonyOS, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli) with HarmonyOS support.

## 项目概述

本项目是基于 React Native 0.77.1 的鸿蒙应用，集成了 React Navigation 导航功能，支持 Bottom Tabs、Stack、Material Top Tabs 和 Drawer 导航器。

## 版本信息

| 名称 | 版本号 |
|------|--------|
| react-native | 0.77.1 |
| @react-native-oh/react-native-harmony | 0.77.40 |
| DevEco Studio | 6.0.1.248SP2 |
| HarmonyOS SDK | 6.0.1.112(SP32) |

## 鸿蒙环境搭建指南

### 前置条件

- **操作系统**: macOS 10.15+ 或 Windows 10+
- **Node.js**: 版本 18 或更高
- **DevEco Studio**: 最新版本
- **OpenHarmony SDK**: API 21
- **React Native**: 0.77.1 版本

### 环境变量配置

#### 1. 配置 HDC 工具路径

在 `~/.zshrc` 或 `~/.bash_profile` 中添加：

```bash
# 添加 HDC 工具路径到 PATH（根据实际 SDK 路径修改）
export PATH="/Users/jianguo/Library/OpenHarmony/Sdk/20/openharmony/toolchains:$PATH"

# 设置 HDC 服务器端口
HDC_SERVER_PORT=7035
launchctl setenv HDC_SERVER_PORT $HDC_SERVER_PORT
export HDC_SERVER_PORT
```

#### 2. 配置 CAPI 版本环境变量

```bash
export RNOH_C_API_ARCH=1
```

#### 3. 使配置生效

```bash
# zsh 用户
source ~/.zshrc

# bash 用户
source ~/.bash_profile
```

#### 4. 验证配置

```bash
echo $RNOH_C_API_ARCH
echo $HDC_SERVER_PORT
```

### 鸿蒙依赖安装

项目已配置好鸿蒙依赖，包括：

- `@react-native-oh/react-native-harmony@0.77.40`
- `@react-native-oh/react-native-harmony-cli@0.77.40`

### 生成 Bundle 文件

```bash
npm run dev
```

成功后会在 `harmony/entry/src/main/resources/rawfile/` 目录下生成 `bundle.harmony.js` 文件。

### 鸿蒙原生工程配置

#### CPP 侧配置

- `MyApplication/entry/src/main/cpp/CMakeLists.txt` - CMake 构建配置
- `MyApplication/entry/src/main/cpp/PackageProvider.cpp` - 原生包提供者

#### ArkTS 侧配置

- `MyApplication/entry/src/main/ets/EntryAbility.ets` - 应用入口能力
- `MyApplication/entry/src/main/ets/RNPackagesFactory.ets` - RN 包工厂
- `MyApplication/entry/src/main/ets/pages/Index.ets` - 主页面

### 加载 Bundle 包

#### 1. 拷贝 Bundle 文件

将 RN 侧的 rawfile 文件拷贝到鸿蒙侧的 rawfile 目录：

- 源路径：`MyApplicationRN/harmony/entry/src/main/resources/rawfile/`
- 目标路径：`MyApplication/entry/src/main/resources/rawfile/`

#### 2. 连接设备并设置端口转发

```bash
# 列出已连接设备
hdc list targets

# 端口转发
hdc rport tcp:8081 tcp:8081
```

#### 3. 启动 Metro 服务器

```bash
npm run start
```

#### 4. 运行鸿蒙应用

在 DevEco Studio 中点击运行按钮，选择连接的设备运行应用。

## React Navigation 集成

项目已集成以下 React Navigation 导航器：

### 已安装的导航包

- `@react-navigation/native@7.1.6` - 核心导航库
- `@react-navigation/bottom-tabs@7.3.10` - 底部标签导航
- `@react-navigation/material-top-tabs@6.6.13` - 顶部标签导航
- `@react-native-ohos/stack@7.2.11` - 堆栈导航
- `@react-native-oh-tpl/react-native-safe-area-context@latest` - 安全区域

### 导航器示例

- `src/navigation/StackNavigator.tsx` - Stack Navigator 示例
- `src/navigation/BottomTabNavigator.tsx` - Bottom Tab Navigator 示例
- `src/navigation/TopTabsNavigator.tsx` - Material Top Tabs Navigator 示例
- `src/navigation/DrawerNavigator.tsx` - Drawer Navigator 示例

### 示例屏幕

- `src/screens/HomeScreen.tsx` - 首页
- `src/screens/ProfileScreen.tsx` - 个人资料页
- `src/screens/SettingsScreen.tsx` - 设置页
- `src/screens/FeedScreen.tsx` - 信息流页
- `src/screens/ExploreScreen.tsx` - 探索页
- `src/screens/NetworkScreen.tsx` - 网络页
- `src/screens/CodegenScreen.tsx` - Codegen 页
- `src/screens/NotificationsScreen.tsx` - 通知页

## 标准 React Native 开发

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

### Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

### Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

#### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

#### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

### Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## 常见问题排查

### 鸿蒙相关问题

#### 问题 1: unknown command 'bundle-harmony'

**解决方案**: 安装 CLI 包

```bash
npm install --save-dev @react-native-oh/react-native-harmony-cli@0.77.40
```

#### 问题 2: hdc rport 端口监听失败

**解决方案**: 清除现有转发规则

```bash
hdc kill
hdc start
hdc rport tcp:8081 tcp:8081
```

或使用其他端口：

```bash
hdc rport tcp:8082 tcp:8082
npm run start -- --port 8082
```

#### 问题 3: DevEco Studio 中应用白屏

**可能原因**:
- appKey 不匹配：检查 Index.ets 中 RNApp 的 appKey 是否与 index.js 中一致
- Bundle 文件未正确加载：确认 bundle.harmony.js 已拷贝到正确目录
- Metro 服务器未启动：确保执行了 npm run start 并且端口转发正常

#### 问题 4: Metro 打包时提示模块找不到

**解决方案**:

```bash
npm cache clean --force
rm -rf node_modules
rm -f package-lock.json
npm install
npx react-native start --reset-cache
```

### 标准 React Native 问题

If you're having issues getting the standard React Native steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

## 快速命令参考

### 鸿蒙开发命令

```bash
# 启动 Metro 服务器
npm run start

# 生成鸿蒙 Bundle
npm run dev

# 清理缓存重新打包
npm run start -- --reset-cache

# 查看已连接设备
hdc list targets

# 端口转发
hdc rport tcp:8081 tcp:8081

# 查看端口转发列表
hdc fport ls

# 查看设备日志
hdc hilog

# 运行 Codegen
npm run codegen:harmony
```

### 标准 React Native 命令

```bash
# Android
npm run android

# iOS
npm run ios

# Lint
npm run lint

# Test
npm test
```

## 项目结构

```
MyApplicationRN/
├── src/
│   ├── components/
│   │   └── TabBarIcon.tsx
│   ├── navigation/
│   │   ├── types.ts
│   │   ├── StackNavigator.tsx
│   │   ├── BottomTabNavigator.tsx
│   │   ├── TopTabsNavigator.tsx
│   │   └── DrawerNavigator.tsx
│   └── screens/
│       ├── HomeScreen.tsx
│       ├── ProfileScreen.tsx
│       ├── SettingsScreen.tsx
│       ├── FeedScreen.tsx
│       ├── ExploreScreen.tsx
│       ├── NetworkScreen.tsx
│       ├── CodegenScreen.tsx
│       └── NotificationsScreen.tsx
├── App.tsx
├── package.json
├── metro.config.js
├── react-navigation适配/
│   ├── react-navigation-core.md
│   ├── react-navigation-bottom-tabs.md
│   ├── react-navigation-drawer.md
│   ├── react-navigation-material-top-tabs.md
│   ├── react-navigation-native.md
│   ├── react-navigation-stack.md
│   └── react-native-safe-area-context.md
└── MyApplication/
    └── entry/
        ├── src/main/
        │   ├── cpp/
        │   │   ├── CMakeLists.txt
        │   │   └── PackageProvider.cpp
        │   └── ets/
        │       ├── EntryAbility.ets
        │       ├── RNPackagesFactory.ets
        │       └── pages/
        │           └── Index.ets
        └── oh-package.json5
```

## Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.

## 鸿蒙相关资源

- [React Native for HarmonyOS](https://gitee.com/react-native-oh-library/react-native-harmony)
- [DevEco Studio](https://developer.harmonyos.com/cn/develop/deveco-studio)
- [HarmonyOS 开发者文档](https://developer.harmonyos.com/cn/docs)
