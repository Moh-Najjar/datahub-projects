import { useLocalSearchParams } from 'expo-router';
import { InfoSection } from '@/components/InfoSection';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { StatusChip } from '@/components/StatusChip';
import { DOCUMENT_TONE, expiryText } from '@/features/documents/display';
import { useMyDocument } from '@/features/documents/useDocuments';
import { useI18n } from '@/i18n/I18nProvider';

export function DocumentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const i18n = useI18n();
  const { t, pick, format } = i18n;
  const document = useMyDocument(id);
  return (
    <Screen detail title={t.documents.details}>
      <QueryBoundary query={document} loadingLines={6}>
        {(d) => (
          <>
            <StatusChip label={t.documents.status[d.status]} tone={DOCUMENT_TONE[d.status]} />
            {d.replacementRequested ? <Notice message={t.documents.replacementRequested} /> : null}
            <InfoSection
              title={pick(d.name)}
              rows={[
                { label: t.documents.category, value: pick(d.category.name) },
                { label: t.documents.reference, value: d.reference, ltr: true },
                { label: t.documents.number, value: d.documentNumber, ltr: true },
                { label: t.documents.issueDate, value: d.issueDate ? format.date(d.issueDate) : null },
                { label: t.documents.expiry, value: expiryText(d, i18n) },
              ]}
            />
            <InfoSection
              title={t.documents.files}
              rows={d.files.map((f) => ({ label: f.name, value: t.documents.size(format.number(Math.ceil(f.sizeBytes / 1024))) }))}
            />
            <Notice message={t.documents.noDownload} />
          </>
        )}
      </QueryBoundary>
    </Screen>
  );
}
