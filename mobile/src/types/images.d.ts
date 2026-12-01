// Lets TypeScript accept `import icon from './icon.png'` (Metro turns it into an image source).
// Same declaration Expo Router ships in expo-router/build/ts-declarations/assets.d.ts.
declare module '*.png' {
  import type { ImageSourcePropType } from 'react-native';
  const value: ImageSourcePropType;
  export default value;
}
