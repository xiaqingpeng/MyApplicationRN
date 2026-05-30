//
// Created on 2026/5/28.
//
// Node APIs are not fully supported. To solve the compilation error of the interface cannot be found,
// please include "napi/native_api.h".



#include "RNOH/PackageProvider.h"
#include "RNOH/Package.h"
#include "RNOH/ArkTSTurboModule.h"
#include "generated/MyApp.h"

using namespace rnoh;

/**
 * Custom package for Codegen-generated TurboModules.
 * When new TurboModules are added via codegen, register them here manually.
 */

// ── TurboModule factory ──────────────────────────────────────────────────────

class AppTurboModuleFactoryDelegate : public TurboModuleFactoryDelegate {
public:
    SharedTurboModule createTurboModule(Context ctx, const std::string &name) const override {
        if (name == "MyApp") {
            return std::make_shared<MyApp>(ctx, name);
        }
        return nullptr;
    }
};

// ── Event handler ─────────────────────────────────────────────────────────────

class AppEventEmitRequestHandler : public EventEmitRequestHandler {
public:
    void handleEvent(Context const &ctx) override {
        // No custom native events registered — nothing to dispatch.
    }
};

// ── Package ──────────────────────────────────────────────────────────────────

class AppPackage : public Package {
public:
    AppPackage(Package::Context ctx) : Package(ctx) {}

    std::unique_ptr<TurboModuleFactoryDelegate> createTurboModuleFactoryDelegate() override {
        return std::make_unique<AppTurboModuleFactoryDelegate>();
    }

    std::vector<facebook::react::ComponentDescriptorProvider> createComponentDescriptorProviders() override {
        return {};
    }

    ComponentJSIBinderByString createComponentJSIBinderByName() override {
        return {};
    }

    EventEmitRequestHandlers createEventEmitRequestHandlers() override {
        return {
            std::make_shared<AppEventEmitRequestHandler>(),
        };
    }
};

// ── Entry point ──────────────────────────────────────────────────────────────

std::vector<std::shared_ptr<Package>> PackageProvider::getPackages(Package::Context ctx) {
    return {
        std::make_shared<AppPackage>(ctx),
    };
}
