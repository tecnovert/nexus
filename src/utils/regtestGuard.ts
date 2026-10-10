import DeviceInfo from 'react-native-device-info';

const bundleId = DeviceInfo.getBundleId();
if (!__DEV__ || !bundleId.endsWith('.regtest')) {
  throw new Error(
    `This is mbsx_debug's regtest JavaScript running in ${bundleId}: serve mbsx_main from Metro, or install the .regtest debug build.`,
  );
}
