import { useRouter } from 'expo-router';
import { Card } from '@/components/Card';
import { IconTile } from '@/components/IconTile';
import { ListItem } from '@/components/ListItem';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { DOCUMENT_TONE, expiryText } from '@/features/documents/display';
import { useMyDocuments } from '@/features/documents/useDocuments';
import { useRefresh } from '@/hooks/useRefresh';
import { useI18n } from '@/i18n/I18nProvider';

const PARAMS = { page: 1, pageSize: 50 } as const;

export function DocumentsScreen() {
  const router = useRouter();
  const i18n = useI18n();
  const { t, pick } = i18n;
  const documents = useMyDocuments(PARAMS);
  const refresh = useRefresh();
  return (
    <Screen detail title={t.documents.title} refresh={refresh}>
      <Notice message={t.documents.uploadHint} />
      <Card list>
        <QueryBoundary query={documents} loadingLines={5}>
          {({ items }) =>
            items.length === 0 ? (
              <EmptyState icon="document" message={t.documents.empty} />
            ) : (
              items.map((d, index) => (
                <ListItem
                  key={d.id}
                  divider={index > 0}
                  leading={<IconTile icon="document" />}
                  title={pick(d.name)}
                  subtitle={expiryText(d, i18n)}
                  meta={d.replacementRequested ? t.documents.replacementRequested : pick(d.category.name)}
                  trailing={<StatusChip label={t.documents.status[d.status]} tone={DOCUMENT_TONE[d.status]} />}
                  onPress={() => router.push({ pathname: '/documents/[id]', params: { id: d.id } })}
                />
              ))
            )
          }
        </QueryBoundary>
      </Card>
    </Screen>
  );
}
