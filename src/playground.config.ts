import type { PlaygroundConfig } from './design';

// Add your pages here; URLs may also point to another local development server.
export const playground: PlaygroundConfig = {
  pages: [
    { id: 'dashboard', label: 'ダッシュボード', url: './preview.html' },
    { id: 'landing', label: 'ランディングページ', url: './landing.html' },
  ],
  groups: [
    {
      id: 'button', label: 'ボタン', default: 'solid', presentation: 'button',
      options: [
        { id: 'solid', label: 'Solid' },
        { id: 'outline', label: 'Outline' },
        { id: 'soft', label: 'Soft' },
      ],
    },
    {
      id: 'color', label: '配色', default: 'sage', presentation: 'color',
      options: [
        { id: 'sage', label: 'Sage', swatch: '#677c57' },
        { id: 'indigo', label: 'Indigo', swatch: '#6264c8' },
        { id: 'terracotta', label: 'Clay', swatch: '#b86547' },
      ],
    },
    {
      id: 'style', label: 'デザイン', default: 'soft', presentation: 'type',
      options: [
        { id: 'soft', label: 'Soft' },
        { id: 'sharp', label: 'Sharp' },
        { id: 'editorial', label: 'Editorial' },
      ],
    },
    {
      id: 'layout', label: 'レイアウト', default: 'grid', presentation: 'layout',
      options: [
        { id: 'grid', label: 'Grid' },
        { id: 'list', label: 'List' },
      ],
    },
  ],
};
