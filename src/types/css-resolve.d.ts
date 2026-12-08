/** Select CSS components and style presets for a single stylesheet. */
export interface CssSelection {
  components?: readonly string[];
  presets?: readonly string[];
  utilities?: 'minimal' | 'all' | readonly string[];
}

export interface CssAsset {
  /** Path relative to the npm package root or its CDN URL. */
  path: string;
  /** Package export to use in a bundler's CSS @import. */
  specifier: string;
}

/** Returns the required CSS files in cascade order, each exactly once. */
export function resolveCss(selection?: CssSelection): CssAsset[];
