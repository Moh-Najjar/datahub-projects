import type { ReactElement, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { brand, neutral, status, tint } from '@/core/theme/tokens';
import { safeHttpUrl } from '@/core/utils/safeUrl';
import { useT } from '@/i18n/useT';
import { parseBlocks, type Block, type CalloutKind, type Inline } from '../utils/markdown';
import { CodeBlock } from './CodeBlock';

const MONO = '"JetBrains Mono", "Cascadia Code", "SF Mono", Consolas, "Liberation Mono", Menlo, monospace';

const CALLOUT_LOOK: Record<CalloutKind, { color: string; bg: string; icon: ReactElement }> = {
  note: { color: status.info, bg: tint.info, icon: <InfoOutlinedIcon fontSize="small" /> },
  tip: { color: status.success, bg: tint.success, icon: <LightbulbOutlinedIcon fontSize="small" /> },
  important: { color: brand.violetDark, bg: brand.violetLight, icon: <PriorityHighIcon fontSize="small" /> },
  warning: { color: status.warning, bg: tint.warning, icon: <WarningAmberOutlinedIcon fontSize="small" /> },
};

function renderInline(nodes: Inline[]): ReactNode[] {
  return nodes.map((node, index) => {
    switch (node.kind) {
      case 'text':
        return node.text;
      case 'break':
        return <br key={index} />;
      case 'bold':
        return <strong key={index}>{renderInline(node.children)}</strong>;
      case 'italic':
        return <em key={index}>{renderInline(node.children)}</em>;
      case 'code':
        return (
          <Box key={index} component="code" dir="ltr" sx={{ fontFamily: MONO, fontSize: '0.88em', px: 0.6, py: 0.15, borderRadius: 0.75, bgcolor: neutral[100], unicodeBidi: 'isolate' }}>
            {node.text}
          </Box>
        );
      case 'link': {
        const href = safeHttpUrl(node.url);
        // No usable address: plain text, never a link that would reopen this app.
        if (!href) return <span key={index}>{renderInline(node.children)}</span>;
        return (
          <Link key={index} href={href} target="_blank" rel="noopener noreferrer" sx={{ overflowWrap: 'anywhere' }}>
            {renderInline(node.children)}
          </Link>
        );
      }
    }
  });
}

const HEADING_SX = {
  2: { variant: 'h5', mt: 4, mb: 1.5 },
  3: { variant: 'h6', mt: 3, mb: 1 },
  4: { variant: 'subtitle1', mt: 2.5, mb: 0.75 },
} as const;

function CalloutBox({ callout, children }: { callout: CalloutKind; children: ReactNode }) {
  const t = useT();
  const look = CALLOUT_LOOK[callout];
  return (
    <Box role="note" sx={{ my: 2.5, display: 'flex', gap: 1.5, p: 2, borderRadius: 2, bgcolor: look.bg, borderInlineStart: 4, borderColor: look.color, borderInlineStartStyle: 'solid' }}>
      <Box aria-hidden sx={{ color: look.color, pt: 0.25 }}>
        {look.icon}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1, '& > :first-of-type': { mt: 0 }, '& > :last-child': { mb: 0 } }}>
        <Typography variant="subtitle2" sx={{ color: look.color, fontWeight: 700, mb: 0.5 }}>
          {t.learn.callouts[callout]}
        </Typography>
        {children}
      </Box>
    </Box>
  );
}

function renderBlocks(blocks: Block[]): ReactNode[] {
  return blocks.map((block, index) => {
    switch (block.kind) {
      case 'heading': {
        const { variant, mt, mb } = HEADING_SX[block.level];
        return (
          <Typography key={index} variant={variant} component={`h${block.level + 1}` as 'h3'} sx={{ mt, mb, fontWeight: 700, overflowWrap: 'anywhere' }}>
            {renderInline(block.children)}
          </Typography>
        );
      }
      case 'paragraph':
        return (
          <Typography key={index} sx={{ my: 1.75, fontSize: 16, lineHeight: 1.85, overflowWrap: 'anywhere' }}>
            {renderInline(block.children)}
          </Typography>
        );
      case 'list':
        return (
          <Box key={index} component={block.ordered ? 'ol' : 'ul'} sx={{ my: 1.75, ps: 3.5, fontSize: 16, lineHeight: 1.85, '& li': { pl: 0.5, mb: 0.5, overflowWrap: 'anywhere' }, '& li::marker': { color: 'primary.main', fontWeight: 600 } }}>
            {block.items.map((item, i) => (
              <li key={i}>{renderInline(item)}</li>
            ))}
          </Box>
        );
      case 'quote':
        return (
          <Box key={index} component="blockquote" sx={{ my: 2.5, mx: 0, ps: 2.5, py: 0.25, borderInlineStart: 3, borderInlineStartStyle: 'solid', borderColor: neutral[300], color: 'text.secondary', fontStyle: 'italic', '& > :first-of-type': { mt: 0 }, '& > :last-child': { mb: 0 } }}>
            {renderBlocks(block.children)}
          </Box>
        );
      case 'callout':
        return (
          <CalloutBox key={index} callout={block.callout}>
            {renderBlocks(block.children)}
          </CalloutBox>
        );
      case 'code':
        return <CodeBlock key={index} code={block.code} language={block.language} />;
      case 'image': {
        const src = safeHttpUrl(block.url);
        if (!src) return null;
        return (
          <Box key={index} component="figure" sx={{ my: 2.5, mx: 0 }}>
            <Box component="img" src={src} alt={block.alt} loading="lazy" referrerPolicy="no-referrer" sx={{ display: 'block', maxWidth: '100%', height: 'auto', borderRadius: 2, border: 1, borderColor: 'divider' }} />
            {block.alt && (
              <Typography component="figcaption" variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                {block.alt}
              </Typography>
            )}
          </Box>
        );
      }
      case 'rule':
        return <Box key={index} component="hr" sx={{ my: 3, border: 0, borderTop: 1, borderColor: 'divider' }} />;
    }
  });
}

/** Lesson text as comfortable reading content: structure from a light Markdown subset, rendered as safe React elements. */
export function RichText({ source }: { source: string }) {
  return <Box sx={{ '& > :first-of-type': { mt: 0 }, '& > :last-child': { mb: 0 } }}>{renderBlocks(parseBlocks(source))}</Box>;
}
