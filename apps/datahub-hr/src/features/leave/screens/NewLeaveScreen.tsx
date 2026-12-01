import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChoiceChips } from '@/components/ChoiceChips';
import { DateRangePicker, type DateRange } from '@/components/DateRangePicker';
import { InfoSection } from '@/components/InfoSection';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { TextField } from '@/components/TextField';
import type { LeaveDocument, LeaveTypeOption } from '@/features/leave/types';
import { useCreateLeaveRequest, useLeaveQuote, useMyLeaveTypes } from '@/features/leave/useLeave';
import { errorText, fieldError } from '@/i18n/errorText';
import { useI18n } from '@/i18n/I18nProvider';
import { spacing } from '@/theme/tokens';
import { confirmAction } from '@/utils/confirm';

function LeaveForm({ types }: { types: LeaveTypeOption[] }) {
  const router = useRouter();
  const { t, pick, format } = useI18n();
  const [typeId, setTypeId] = useState<string | null>(null);
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [reason, setReason] = useState('');
  const [file, setFile] = useState<LeaveDocument | null>(null);
  const create = useCreateLeaveRequest();

  const type = types.find((x) => x.id === typeId);
  const input = {
    leaveTypeId: typeId ?? '',
    startDate: range.start ?? '',
    endDate: range.end ?? range.start ?? '',
    reason,
    document: file,
  };
  // The preview does not depend on the reason: typing must not ask the backend again.
  const quote = useLeaveQuote({ ...input, reason: '', document: null }, !!typeId && !!range.start);

  const problem = (field: string) => fieldError(create.error, field, t) ?? fieldError(quote.error, field, t);
  const dateProblem = problem('startDate') ?? problem('endDate');
  const otherProblem = create.isError && !['leaveTypeId', 'startDate', 'endDate', 'reason', 'document'].some((f) => fieldError(create.error, f, t));

  const chooseFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'] });
    const asset = result.assets?.[0];
    if (asset) setFile({ fileName: asset.name, sizeBytes: asset.size ?? 1 });
  };

  const ask = () => {
    if (!quote.data) return create.mutate(input); // The backend explains what is missing.
    confirmAction(
      {
        title: t.leaveForm.submitTitle,
        message: t.leaveForm.submitMessage(format.number(quote.data.days)),
        confirm: t.leaveForm.submit,
        cancel: t.auth.cancel,
      },
      () => create.mutate(input),
    );
  };

  const created = create.data;
  if (created) {
    return (
      <>
        <Notice tone="success" message={t.leaveForm.submitted} />
        <Button
          label={t.leaveForm.viewRequest}
          onPress={() => router.replace({ pathname: '/leave-request/[id]', params: { id: created.id } })}
        />
      </>
    );
  }

  return (
    <>
      <Section title={t.leaveForm.type}>
        <ChoiceChips
          label={t.leaveForm.type}
          choices={types.map((x) => ({ value: x.id, label: pick(x.name) }))}
          value={typeId}
          onChange={setTypeId}
        />
        {problem('leaveTypeId') ? <Notice tone="error" message={problem('leaveTypeId')!} /> : null}
      </Section>

      <Section title={t.leaveForm.dates}>
        <Card style={styles.card}>
          <AppText variant="footnote" color="textSecondary">
            {!range.start
              ? t.leaveForm.chooseStart
              : !range.end
                ? t.leaveForm.chooseEnd
                : `${t.leaveForm.from} ${format.date(range.start)} ${t.leaveForm.to} ${format.date(range.end)}`}
          </AppText>
          <DateRangePicker value={range} onChange={setRange} previousLabel={t.punch.previousMonth} nextLabel={t.punch.nextMonth} />
        </Card>
        {dateProblem ? <Notice tone="error" message={dateProblem} /> : null}
      </Section>

      {quote.data ? (
        <>
          <InfoSection
            title={t.leaveForm.preview}
            rows={[
              { label: t.leaveForm.counted, value: t.leave.days(quote.data.days, format.number(quote.data.days)) },
              {
                label: t.leaveForm.remainingAfter,
                value: quote.data.remainingAfter === null ? t.leave.noLimit : format.number(quote.data.remainingAfter),
              },
            ]}
          />
          {quote.data.excludedHolidays.length ? (
            <Notice message={t.leaveForm.excluded(quote.data.excludedHolidays.map((h) => pick(h.name)).join(' · '))} />
          ) : null}
        </>
      ) : null}

      <TextField
        label={t.leaveForm.reason}
        hint={t.leaveForm.reasonOptional}
        value={reason}
        onChangeText={setReason}
        multiline
        maxLength={500}
        error={problem('reason')}
      />

      <Section title={t.leaveForm.attachment}>
        <View style={styles.card}>
          {type?.requiresDocument ? (
            <AppText variant="footnote" color="warning">
              {t.leaveForm.attachmentRequired}
            </AppText>
          ) : null}
          {file ? <AppText variant="label">{file.fileName}</AppText> : null}
          <Button
            variant="secondary"
            label={file ? t.leaveForm.removeFile : t.leaveForm.chooseFile}
            onPress={() => (file ? setFile(null) : void chooseFile())}
          />
          <AppText variant="footnote" color="textMuted">
            {t.leaveForm.attachmentHint}
          </AppText>
          {problem('document') ? <Notice tone="error" message={problem('document')!} /> : null}
        </View>
      </Section>

      {otherProblem ? <Notice tone="error" message={errorText(create.error, t)} /> : null}
      <Button label={t.leaveForm.submit} disabled={create.isPending || quote.isFetching} onPress={ask} />
    </>
  );
}

export function NewLeaveScreen() {
  const { t } = useI18n();
  const types = useMyLeaveTypes();
  return (
    <Screen detail title={t.leaveForm.requestLeave}>
      <QueryBoundary query={types} loadingLines={5}>
        {(data) => <LeaveForm types={data} />}
      </QueryBoundary>
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.xs } });
