import {
  RNPackage,
  UITurboModule,
  UITurboModuleContext,
} from '@rnoh/react-native-openharmony/ts';
import { MyAppTurboModule } from '../turboModules/MyAppTurboModule';

export class MyAppPackage extends RNPackage {
  override getUITurboModuleFactoryByNameMap(): Map<
    string,
    (ctx: UITurboModuleContext) => UITurboModule | null
  > {
    return new Map<string, (ctx: UITurboModuleContext) => UITurboModule>()
      .set(MyAppTurboModule.NAME, (ctx) => new MyAppTurboModule(ctx));
  }
}
