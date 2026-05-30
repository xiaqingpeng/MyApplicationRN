# React Native for 鸿蒙 0.77.1 环境搭建指南 - 核心内容

## 版本信息

| 名称 | 版本号 |
|------|--------|
| react-native-harmony.tgz | 0.77.33 |
| react-native-harmony-cli.tgz | 0.77.33 |
| DevEco Studio | 6.0.1.248SP2 |
| HarmonyOS SDK | 6.0.1.112(SP32) |
| 手机ROM | ALN-AL00/ALN-AL80/BRA-AL00 206.0.0.112(SP7) |

## 前置条件

- **操作系统**: macOS 10.15+ 或 Windows 10+
- **Node.js**: 版本 18 或更高
- **DevEco Studio**: 最新版本
- **OpenHarmony SDK**: API 21
- **React Native**: 0.77.1 版本

## 环境变量配置

### 1. 配置 HDC 工具路径

在 `~/.zshrc` 或 `~/.bash_profile` 中添加：

```bash
# 添加 HDC 工具路径到 PATH（根据实际 SDK 路径修改）
export PATH="/Users/jianguo/Library/OpenHarmony/Sdk/20/openharmony/toolchains:$PATH"

# 设置 HDC 服务器端口
HDC_SERVER_PORT=7035
launchctl setenv HDC_SERVER_PORT $HDC_SERVER_PORT
export HDC_SERVER_PORT
```

### 2. 配置 CAPI 版本环境变量

```bash
export RNOH_C_API_ARCH=1
```

### 3. 使配置生效

```bash
# zsh 用户
source ~/.zshrc

# bash 用户
source ~/.bash_profile
```

### 4. 验证配置

```bash
echo $RNOH_C_API_ARCH
echo $HDC_SERVER_PORT
```

## 创建 React Native 项目

```bash
npx @react-native-community/cli init RnDemo771 --version 0.77.1 --skip-install
```

## 安装鸿蒙依赖包

### 1. 修改 package.json

在 `scripts` 下添加：

```json
"scripts": {
  "dev": "react-native bundle-harmony --dev true"
}
```

在 `dependencies` 中添加：

```json
"@react-native-oh/react-native-harmony": "^0.77.40"
```

在 `devDependencies` 中添加：

```json
"@react-native-oh/react-native-harmony-cli": "^0.77.40"
```

### 2. 安装依赖

```bash
npm install @react-native-oh/react-native-harmony@0.77.40
npm install --save-dev @react-native-oh/react-native-harmony-cli@0.77.40
```

### 3. 生成 Bundle 文件

```bash
npm run dev
```

成功后会在 `harmony/entry/src/main/resources/rawfile/` 目录下生成 `bundle.harmony.js` 文件。

### 4. 添加 Metro 配置

创建 `metro.config.js`：

```javascript
const {mergeConfig, getDefaultConfig} = require('@react-native/metro-config');
const {createHarmonyMetroConfig} = require('@react-native-oh/react-native-harmony/metro.config');

const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};

module.exports = mergeConfig(
  getDefaultConfig(__dirname), 
  createHarmonyMetroConfig({
    reactNativeHarmonyPackageName: '@react-native-oh/react-native-harmony',
  }), 
  config
);
```

### 5. 添加 React Native 配置到 Harmony 工程

```bash
cd harmony/entry
ohpm i @rnoh/react-native-openharmony@0.77.40
cd ../..
```

## 原生工程集成 RNOH

### 1. 配置 CPP 侧代码

#### 创建 CMakeLists.txt

在 `MyApplication/entry/src/main/cpp/CMakeLists.txt`：

```cmake
project(rnapp)
cmake_minimum_required(VERSION 3.4.1)
set(CMAKE_SKIP_BUILD_RPATH TRUE)
set(OH_MODULE_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../../../oh_modules")
set(RNOH_APP_DIR "${CMAKE_CURRENT_SOURCE_DIR}")

set(RNOH_CPP_DIR "${OH_MODULE_DIR}/@rnoh/react-native-openharmony/src/main/cpp")
set(RNOH_GENERATED_DIR "${CMAKE_CURRENT_SOURCE_DIR}/generated")
set(CMAKE_ASM_FLAGS "-Wno-error=unused-command-line-argument -Qunused-arguments")
set(CMAKE_CXX_FLAGS "-fstack-protector-strong -Wl,-z,relro,-z,now,-z,noexecstack -s -fPIE -pie")
add_compile_definitions(WITH_HITRACE_SYSTRACE)
set(WITH_HITRACE_SYSTRACE 1)

add_subdirectory("${RNOH_CPP_DIR}" ./rn)

add_library(rnoh_app SHARED
    "./PackageProvider.cpp"
    "${RNOH_CPP_DIR}/RNOHAppNapiBridge.cpp"
)

target_link_libraries(rnoh_app PUBLIC rnoh)
```

#### 创建 PackageProvider.cpp

在 `MyApplication/entry/src/main/cpp/PackageProvider.cpp`：

```cpp
#include "RNOH/PackageProvider.h"

using namespace rnoh;

std::vector<std::shared_ptr<Package>> PackageProvider::getPackages(Package::Context ctx) {
    return {};
}
```

#### 配置 build-profile.json5

在 `MyApplication/entry/build-profile.json5` 中添加：

```json5
{
  "apiType": "stageMode",
  "buildOption": {
    "externalNativeOptions": {
      "path": "./src/main/cpp/CMakeLists.txt",
      "arguments": "",
      "cppFlags": ""
    }
  },
  // ... 其他配置
}
```

### 2. 配置 ArkTS 侧代码

#### 修改 EntryAbility.ets

```typescript
import { AbilityConstant, ConfigurationConstant, UIAbility, Want } from '@kit.AbilityKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { window } from '@kit.ArkUI';
import { RNAbility } from '@rnoh/react-native-openharmony';

const DOMAIN = 0x0000;

export default class EntryAbility extends RNAbility {
  getPagePath() {
    return 'pages/Index';
  }

  onDestroy(): void {
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onDestroy');
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onWindowStageCreate');

    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        hilog.error(DOMAIN, 'testTag', 'Failed to load the content. Cause: %{public}s', JSON.stringify(err));
        return;
      }
      hilog.info(DOMAIN, 'testTag', 'Succeeded in loading the content.');
    });
  }

  onWindowStageDestroy(): void {
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onWindowStageDestroy');
  }

  onForeground(): void {
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onForeground');
  }

  onBackground(): void {
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onBackground');
  }
}
```

#### 创建 RNPackagesFactory.ets

在 `MyApplication/entry/src/main/ets/RNPackagesFactory.ets`：

```typescript
import { RNPackageContext, RNPackage } from '@rnoh/react-native-openharmony/ts';

export function createRNPackages(ctx: RNPackageContext): RNPackage[] {
  return [];
}
```

#### 修改 Index.ets

在 `MyApplication/entry/src/main/ets/pages/Index.ets`：

```typescript
import {
  AnyJSBundleProvider,
  ComponentBuilderContext,
  FileJSBundleProvider,
  MetroJSBundleProvider,
  ResourceJSBundleProvider,
  RNApp,
  RNOHErrorDialog,
  RNOHLogger,
  TraceJSBundleProviderDecorator,
  RNOHCoreContext
} from '@rnoh/react-native-openharmony';
import { createRNPackages } from '../RNPackagesFactory';

@Builder
export function buildCustomRNComponent(ctx: ComponentBuilderContext) {}

const wrappedCustomRNComponentBuilder = wrapBuilder(buildCustomRNComponent)

@Entry
@Component
struct Index {
  @StorageLink('RNOHCoreContext') private rnohCoreContext: RNOHCoreContext | undefined = undefined
  @State shouldShow: boolean = false
  private logger!: RNOHLogger

  aboutToAppear() {
    this.logger = this.rnohCoreContext!.logger.clone("Index")
    const stopTracing = this.logger.clone("aboutToAppear").startTracing();
    this.shouldShow = true
    stopTracing();
  }

  onBackPress(): boolean | undefined {
    this.rnohCoreContext!.dispatchBackPress()
    return true
  }

  build() {
    Column() {
      if (this.rnohCoreContext && this.shouldShow) {
        if (this.rnohCoreContext?.isDebugModeEnabled) {
          RNOHErrorDialog({ ctx: this.rnohCoreContext })
        }
        RNApp({
          rnInstanceConfig: {
            createRNPackages,
            enableNDKTextMeasuring: true,
            enableBackgroundExecutor: false,
            enableCAPIArchitecture: true,
            arkTsComponentNames: []
          },
          initialProps: { "foo": "bar" } as Record<string, string>,
          appKey: "RnDemo771", // 必须与 RN 项目名称一致
          wrappedCustomRNComponentBuilder: wrappedCustomRNComponentBuilder,
          onSetUp: (rnInstance) => {
            rnInstance.enableFeatureFlag("ENABLE_RN_INSTANCE_CLEAN_UP")
          },
          jsBundleProvider: new TraceJSBundleProviderDecorator(
            new AnyJSBundleProvider([
              new MetroJSBundleProvider(),
              new FileJSBundleProvider('/data/storage/el2/base/files/bundle.harmony.js'),
              new ResourceJSBundleProvider(this.rnohCoreContext.uiAbilityContext.resourceManager, 'hermes_bundle.hbc'),
              new ResourceJSBundleProvider(this.rnohCoreContext.uiAbilityContext.resourceManager, 'bundle.harmony.js')
            ]),
            this.rnohCoreContext.logger),
        })
      }
    }
    .height('100%')
    .width('100%')
  }
}
```

**重要**: `appKey` 必须与 RN 工程中 `AppRegistry.registerComponent` 注册的 appName 保持一致。

## 加载 Bundle 包

### 1. 拷贝 Bundle 文件

将 RN 侧的 rawfile 文件拷贝到鸿蒙侧的 rawfile 目录：

- 源路径：`RnDemo771/harmony/entry/src/main/resources/rawfile/`
- 目标路径：`MyApplication/entry/src/main/resources/rawfile/`

### 2. 连接设备并设置端口转发

```bash
# 列出已连接设备
hdc list targets

# 端口转发
hdc rport tcp:8081 tcp:8081
```

### 3. 启动 Metro 服务器

```bash
npm run start
```

### 4. 运行鸿蒙应用

在 DevEco Studio 中点击运行按钮，选择连接的设备运行应用。

## 常见问题排查

### 问题 1: unknown command 'bundle-harmony'

**解决方案**: 安装 CLI 包

```bash
npm install --save-dev @react-native-oh/react-native-harmony-cli@0.77.40
```

### 问题 2: hdc rport 端口监听失败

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

### 问题 3: DevEco Studio 中应用白屏

**可能原因**:
- appKey 不匹配：检查 Index.ets 中 RNApp 的 appKey 是否与 index.js 中一致
- Bundle 文件未正确加载：确认 bundle.harmony.js 已拷贝到正确目录
- Metro 服务器未启动：确保执行了 npm run start 并且端口转发正常

### 问题 4: Metro 打包时提示模块找不到

**解决方案**:

```bash
npm cache clean --force
rm -rf node_modules
rm -f package-lock.json
npm install
npx react-native start --reset-cache
```

## 快速命令参考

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
```
