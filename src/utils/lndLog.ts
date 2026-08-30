import * as RNFS from '@dr.pogodin/react-native-fs';
import {v4 as uuid} from 'uuid';
import {logDir} from './network';

export function lndLogPath() {
  return RNFS.DocumentDirectoryPath
    ? `${logDir(RNFS.DocumentDirectoryPath)}/lnd.log`
    : '';
}

// LND can keep writing or rotate the original while it is being shared.
export async function copyLndLog() {
  const path = `${RNFS.CachesDirectoryPath}/nexus_logs_${uuid()}.txt`;
  try {
    await RNFS.copyFile(lndLogPath(), path);
    return path;
  } catch (error) {
    await RNFS.unlink(path).catch(() => {});
    throw error;
  }
}
