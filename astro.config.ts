import { defineConfig } from 'astro/config';
import { colors } from './src/design/tokens.ts';

// Ink on the body ground. Each role below gets one color, and the transformer turns the colors back into
// classes, so the page carries no inline styles and Post.astro's tokens decide what each role looks like.
const ITALIC = 1;
const BOLD = 2;

const roles = {
  string: colors.textSecondary,
  function: colors.linkUnderlineProse,
  punctuation: colors.textCaption,
};

const roleOf = (color: string | undefined, fontStyle: number | undefined) => {
  if ((fontStyle ?? 0) & ITALIC) return 'code-comment';
  if ((fontStyle ?? 0) & BOLD) return 'code-keyword';
  const match = Object.entries(roles).find(
    ([, value]) => value.toLowerCase() === color?.toLowerCase(),
  );
  return match ? `code-${match[0]}` : undefined;
};

export default defineConfig({
  site: 'https://amsozzer.com',
  trailingSlash: 'never',
  compressHTML: true,
  build: {
    format: 'preserve',
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
      cssCodeSplit: false,
    },
  },
  markdown: {
    shikiConfig: {
      // Every role clears 4.5:1 on groundBody: ink 16:1, strings 7.9:1, comments and punctuation 5.4:1, function names 4.8:1.
      theme: {
        name: 'paper',
        type: 'light',
        colors: {
          'editor.background': colors.groundBody,
          'editor.foreground': colors.text,
        },
        settings: [
          { settings: { foreground: colors.text, background: colors.groundBody } },
          {
            scope: ['comment', 'punctuation.definition.comment'],
            settings: { foreground: colors.textCaption, fontStyle: 'italic' },
          },
          {
            scope: [
              'keyword',
              'storage',
              'storage.type',
              'storage.modifier',
              'keyword.control',
              'variable.language',
            ],
            settings: { foreground: colors.text, fontStyle: 'bold' },
          },
          {
            scope: ['keyword.operator', 'punctuation', 'meta.brace'],
            settings: { foreground: colors.textCaption, fontStyle: '' },
          },
          {
            scope: ['string', 'punctuation.definition.string', 'constant.other.symbol'],
            settings: { foreground: colors.textSecondary, fontStyle: '' },
          },
          {
            scope: [
              'entity.name.function',
              'support.function',
              'meta.function-call entity.name.function',
              'entity.name.command',
            ],
            settings: { foreground: colors.linkUnderlineProse, fontStyle: '' },
          },
        ],
      },
      transformers: [
        {
          pre(node) {
            delete node.properties.style;
            node.properties.translate = 'no';
          },
          span(node, _line, _col, _lineElement, token) {
            delete node.properties.style;
            const role = roleOf(token.color, token.fontStyle);
            if (role) this.addClassToHast(node, role);
          },
        },
      ],
    },
  },
});
