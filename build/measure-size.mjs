import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

export function measureSize(data) {
  return {
    minified: data.length,
    gzip: gzipSync(data, { level: 9 }).length,
    brotli: brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
  };
}
