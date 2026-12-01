import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { InfoSection } from '@/components/InfoSection';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { LeaveRequestDetails } from '@/features/leave/components/LeaveRequestDetails';
import type { ApprovalDetails, Decision } from '@/features/team/types';
import { useApproval, useDecision } from '@/features/team/useTeam';
import { errorText, fieldError } from '@/i18n/errorText';
import { useI18n } from '@/i18n/I18nProvider';
import { confirmAction } from '@/utils/confirm';

function Details({ id, request, balance }: ApprovalDetails & { id: string }) {
  const { t, format } = useI18n();
  const decide = useDecision(id);
  const [comment, setComment] = useState('');
  const commentError = fieldError(decide.error, 'comment', t);
  const number = (value: number | null) => (value === null ? null : format.number(value));

  const ask = (decision: Decision) =>
    confirmAction(
      {
        title: decision === 'approve' ? t.team.approveTitle : t.team.rejectTitle,
        message: t.team.decisionMessage,
        confirm: decision === 'approve' ? t.team.approve : t.team.reject,
        cancel: t.auth.cancel,
        destructive: decision === 'reject',
      },
      () => decide.mutate({ decision, comment }),
    );

  return (
    <>
      <LeaveRequestDetails request={request} />
      {balance ? (
        <InfoSection
          title={t.team.balance}
          rows={[
            { label: t.team.allocated, value: number(balance.allocated) },
            { label: t.team.used, value: number(balance.used) },
            { label: t.leaveForm.status.pending, value: number(balance.pending) },
            { label: t.leave.remaining, value: number(balance.remaining) },
          ]}
        />
      ) : null}
      {decide.isSuccess ? (
        <Notice tone="success" message={decide.data.status === 'approved' ? t.team.approved : t.team.rejected} />
      ) : null}
      {decide.isError && !commentError ? <Notice tone="error" message={errorText(decide.error, t)} /> : null}
      {request.can.decide ? (
        <>
          <TextField
            label={t.team.comment}
            hint={t.team.commentHint}
            value={comment}
            onChangeText={setComment}
            multiline
            maxLength={300}
            error={commentError}
          />
          <Button label={t.team.approve} disabled={decide.isPending} onPress={() => ask('approve')} />
          <Button variant="danger" label={t.team.reject} disabled={decide.isPending} onPress={() => ask('reject')} />
        </>
      ) : null}
    </>
  );
}

export function ApprovalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const approval = useApproval(id);
  return (
    <Screen detail title={t.leaveForm.details}>
      <QueryBoundary query={approval} loadingLines={6}>
        {(data) => <Details id={id} {...data} />}
      </QueryBoundary>
    </Screen>
  );
}
