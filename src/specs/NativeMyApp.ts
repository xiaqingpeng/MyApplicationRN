import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  // 示例方法
  add(a: number, b: number): number;
  getGreeting(name: string): Promise<string>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('MyApp');
