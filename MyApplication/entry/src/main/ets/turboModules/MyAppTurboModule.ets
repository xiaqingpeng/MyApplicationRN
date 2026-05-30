import { UITurboModule, UITurboModuleContext } from '@rnoh/react-native-openharmony/ts';
import { TM } from '../generated';

export class MyAppTurboModule extends UITurboModule implements TM.MyApp.Spec {
  public static readonly NAME = TM.MyApp.NAME;

  public constructor(ctx: UITurboModuleContext) {
    super(ctx);
  }

  add(a: number, b: number): number {
    return a + b;
  }

  subtract(a: number, b: number): number {
    return a - b;
  }

  multiply(a: number, b: number): number {
    return a * b;
  }

  async divide(a: number, b: number): Promise<number> {
    if (b === 0) {
      throw new Error('除数不能为零');
    }
    return a / b;
  }

  async getGreeting(name: string): Promise<string> {
    return `Hello ${name}, this message is from HarmonyOS ArkTS through RN Codegen.`;
  }
}
