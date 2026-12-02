import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { ROUTES } from '@/core/routes/paths';
import { fill, UI } from '@/i18n';
import { useLocale } from '@/i18n/LocaleContext';
import { SmartLink } from '@/modules/shared/SmartLink';
import { LanguageLink } from '@/modules/portals/components/LanguageLink';

interface AuthCardProps {
  /** The page heading (also the browser tab title). */
  title: string;
  subtitle: string;
  children: ReactNode;
}

function Logo({ width }: { width: number }) {
  return (
    <Box component={SmartLink} href={ROUTES.home} sx={{ display: 'block', width }} aria-label="Datahub Analytics">
      <Box component="img" src="/assets/logos/datahub-logo.png" srcSet="/assets/logos/datahub-logo.png 1x, /assets/logos/datahub-logo@2x.png 2x" alt="Datahub Analytics" width={250} height={46} sx={{ width, height: 'auto', display: 'block' }} />
    </Box>
  );
}

/**
 * The Workspace's account pages (sign-in, invitation activation) as a split screen: a brand panel (logo, what the
 * Workspace is, three highlights) beside the sign-in card, with "Back to website" and the language switch on top.
 * The panel is hidden below the md breakpoint, where the logo sits above the card.
 */
export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  const { locale } = useLocale();
  const t = UI[locale].workspace;
  const highlights = [
    { icon: <AppsOutlinedIcon />, text: t.panel.highlights[0] ?? '' },
    { icon: <VerifiedUserOutlinedIcon />, text: t.panel.highlights[1] ?? '' },
    { icon: <LogoutOutlinedIcon sx={{ transform: locale === 'ar' ? 'scaleX(-1)' : undefined }} />, text: t.panel.highlights[2] ?? '' },
  ];

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'flex', bgcolor: '#f7f8fa' }}>
      <title>{fill(t.pageTitle, { page: title })}</title>
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: { md: '42%', lg: 520 },
          flexShrink: 0,
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: { md: '40px', lg: '56px' },
          bgcolor: 'common.white',
          borderRight: '1px solid #ededed',
        }}
      >
        <Logo width={190} />
        <Box>
          <Box aria-hidden="true" sx={{ width: 40, height: 3, borderRadius: '2px', mb: '20px', background: 'linear-gradient(90deg, #36a829, #00469b)' }} />
          <Typography variant="h2" component="p" sx={{ fontSize: 28, lineHeight: 1.25, fontWeight: 600, maxWidth: 380 }}>
            {t.panel.title}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: '12px', maxWidth: 380 }}>
            {t.panel.body}
          </Typography>
          <Stack spacing="14px" sx={{ mt: '32px' }}>
            {highlights.map((item) => (
              <Stack key={item.text} direction="row" spacing="12px" sx={{ alignItems: 'center' }}>
                <Box aria-hidden sx={{ width: 36, height: 36, flexShrink: 0, borderRadius: '8px', display: 'grid', placeItems: 'center', color: 'primary.main', bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08) }}>
                  {item.icon}
                </Box>
                <Typography>{item.text}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
        <Typography variant="caption" color="text.secondary">
          {t.panel.hint}
        </Typography>
      </Box>

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', p: '12px 15px' }}>
          <Button
            component={SmartLink}
            href={ROUTES.home}
            color="inherit"
            startIcon={<ArrowBackIcon sx={{ transform: locale === 'ar' ? 'scaleX(-1)' : undefined }} />}
            sx={{ height: 40, px: 2 }}
          >
            {t.login.backToSite}
          </Button>
          <LanguageLink />
        </Box>
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', px: '15px', pb: '40px' }}>
          <Stack spacing="24px" sx={{ width: '100%', maxWidth: 460 }}>
            <Box sx={{ display: { xs: 'flex', md: 'none' }, justifyContent: 'center' }}>
              <Logo width={180} />
            </Box>
            <Paper variant="outlined" sx={{ p: { xs: '28px 22px', sm: '36px' }, borderRadius: '12px', boxShadow: 'none', borderColor: '#e6e8ee' }}>
              <Typography variant="h1" sx={{ fontSize: 28, lineHeight: 1.2 }}>
                {title}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: '8px' }}>
                {subtitle}
              </Typography>
              {children}
            </Paper>
            <Typography variant="caption" color="text.secondary" sx={{ display: { md: 'none' }, textAlign: 'center' }}>
              {t.panel.hint}
            </Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
