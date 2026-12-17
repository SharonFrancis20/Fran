import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampBorderWidth,
  computeAppearanceTokens,
  GALLERY_BACKGROUND_PRESETS,
  getRadiusPx,
  isLightColor,
} from './appearance';
import type { AppearanceSettings } from '../types/afflatus';

const baseAppearance: AppearanceSettings = {
  theme: 'dark',
  accentColor: '#4f46e5',
  backgroundMode: 'solid',
  backgroundColor: '#0D0E12',
  backgroundImage: GALLERY_BACKGROUND_PRESETS[0].id,
  iconColor: '#a1a1aa',
  borderRadiusStyle: 'rounded',
  borderWidthPx: 1,
  hideLikeAndShareCounts: false,
  privateAccount: false,
  allowCommentsFrom: 'everyone',
  allowStoryShares: true,
  pushNotifications: true,
  emailNotifications: false,
};

test('isLightColor distinguishes dark obsidian from ivory/pastel colors', () => {
  assert.equal(isLightColor('#0D0E12'), false);
  assert.equal(isLightColor('#141936'), false);
  assert.equal(isLightColor('#FAFAFA'), true);
  assert.equal(isLightColor('#EBF2FF'), true);
});

test('getRadiusPx maps sharp, soft, and rounded to 0px, 8px, and 16px', () => {
  assert.equal(getRadiusPx('sharp').card, '0px');
  assert.equal(getRadiusPx('soft').card, '8px');
  assert.equal(getRadiusPx('rounded').card, '16px');
});

test('clampBorderWidth bounds thickness between 0px and 4px', () => {
  assert.equal(clampBorderWidth(-2), 0);
  assert.equal(clampBorderWidth(0), 0);
  assert.equal(clampBorderWidth(2.6), 3);
  assert.equal(clampBorderWidth(9), 4);
});

test('computeAppearanceTokens adjusts background foreground contrast for light solid colors', () => {
  const tokens = computeAppearanceTokens({
    ...baseAppearance,
    theme: 'dark',
    backgroundMode: 'solid',
    backgroundColor: '#EBF2FF',
    iconColor: '#ec4899',
    borderRadiusStyle: 'sharp',
    borderWidthPx: 3,
  });

  assert.equal(tokens.cssVars['--app-bg'], '#EBF2FF');
  assert.equal(tokens.cssVars['--app-bg-fg'], '#111318');
  assert.equal(tokens.cssVars['--app-radius'], '0px');
  assert.equal(tokens.cssVars['--app-border-width'], '3px');
  assert.equal(tokens.cssVars['--app-icon-color'], '#ec4899');
  assert.equal(tokens.resolvedBgImageUrl, null);
});

test('computeAppearanceTokens resolves gallery preset URL when backgroundMode is gallery', () => {
  const tokens = computeAppearanceTokens({
    ...baseAppearance,
    backgroundMode: 'gallery',
    backgroundImage: 'starry-night',
  });

  assert.ok(tokens.resolvedBgImageUrl?.startsWith('data:image/svg+xml'));
  assert.equal(tokens.bgIsLight, false);
});
