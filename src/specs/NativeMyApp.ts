import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  // 计算器四则运算
  add(a: number, b: number): number;
  subtract(a: number, b: number): number;
  multiply(a: number, b: number): number;
  divide(a: number, b: number): Promise<number>;
  getGreeting(name: string): Promise<string>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('MyApp');
