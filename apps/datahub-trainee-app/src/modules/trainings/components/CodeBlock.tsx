import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { brand, neutral, status } from '@/core/theme/tokens';
import { useT } from '@/i18n/useT';
import { highlight, type TokenKind } from '../utils/highlight';

const COLORS: Record<TokenKind, string | undefined> = {
  comment: neutral[500],
  string: status.success,
  number: status.warning,
  keyword: brand.violet,
  literal: status.info,
  type: '#0e7490',
  function: brand.violetDark,
  tag: brand.violet,
  attr: status.warning,
  plain: undefined,
};

const MONO = '"JetBrains Mono", "Cascadia Code", "SF Mono", Consolas, "Liberation Mono", Menlo, monospace';

/** A code example: language label, copy button, syntax colours; always left-to-right and scrolls sideways when long. */
export function CodeBlock({ code, language }: { code: string; language: string | null }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (insecure context / permission): nothing to confirm.
    }
  };

  return (
    <Box dir="ltr" sx={{ my: 2.5, border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden', bgcolor: neutral[50], textAlign: 'start' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5, py: 0.5, minHeight: 36, borderBottom: 1, borderColor: 'divider', bgcolor: neutral[100] }}>
        <Typography variant="caption" sx={{ fontFamily: MONO, fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.6 }}>
          {language ?? ''}
        </Typography>
        <Button size="small" onClick={copy} startIcon={copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />} color={copied ? 'success' : 'inherit'} sx={{ minHeight: 28, fontSize: 12 }}>
          {copied ? t.learn.copied : t.learn.copy}
        </Button>
        <Box component="span" role="status" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {copied ? t.learn.copied : ''}
        </Box>
      </Box>
      <Box component="pre" tabIndex={0} aria-label={language ? `${language}` : undefined} sx={{ m: 0, p: 2, overflowX: 'auto', fontFamily: MONO, fontSize: 13.5, lineHeight: 1.7, tabSize: 2, color: 'text.primary', textAlign: 'start', '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 } }}>
        <code>
          {highlight(code, language).map((token, index) => (
            <Box key={index} component="span" sx={{ color: COLORS[token.kind], fontStyle: token.kind === 'comment' ? 'italic' : undefined, fontWeight: token.kind === 'keyword' ? 600 : undefined }}>
              {token.text}
            </Box>
          ))}
        </code>
      </Box>
    </Box>
  );
}
