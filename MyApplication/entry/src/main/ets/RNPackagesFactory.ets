import { RNPackageContext, RNPackage } from '@rnoh/react-native-openharmony/ts';
import { MyAppPackage } from './packages/MyAppPackage';

export function createRNPackages(ctx: RNPackageContext): RNPackage[] {
  return [
    new MyAppPackage(ctx),
  ];
}