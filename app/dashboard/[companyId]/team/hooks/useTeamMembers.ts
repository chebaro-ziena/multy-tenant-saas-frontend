'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  ApiError,
  addTeamMember,
  getCurrentUserId,
  getTeamMembers,
  isAbortError,
  removeTeamMember,
  updateTeamMemberRole,
} from '../team.api';

import type {
  AddTeamMemberInput,
  CompanyRole,
  TeamMember,
} from '../types/team.types';

export type RowAction = 'role' | 'remove';

type MutationResult = { ok: true } | { ok: false; error: string };

export function useTeamMembers(companyId: string) {
  const router = useRouter();

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accessDenied, setAccessDenied] = useState(false);
  const [pendingRows, setPendingRows] = useState<Record<string, RowAction>>(
    {},
  );
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [reloadKey, setReloadKey] = useState(0);

  // Abort in-flight mutations when the component unmounts.
  const controllersRef = useRef<Set<AbortController>>(new Set());

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, []);

  /** Shared handling: 401 → login, otherwise a readable message. */
  const toMessage = useCallback(
    (err: unknown, fallback: string): string => {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          router.push('/login');
          return 'Your session has expired. Redirecting to login...';
        }
        if (err.status === 403) {
          setAccessDenied(true);
          return "You don't have access to manage this company's team.";
        }
        return err.message;
      }
      return fallback;
    },
    [router],
  );

  const runMutation = useCallback(
    async <T>(
      action: (signal: AbortSignal) => Promise<T>,
    ): Promise<T | null> => {
      const controller = new AbortController();
      controllersRef.current.add(controller);
      try {
        return await action(controller.signal);
      } finally {
        controllersRef.current.delete(controller);
      }
    },
    [],
  );

  // Load members and current user.
  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const [team, userId] = await Promise.all([
          getTeamMembers(companyId, controller.signal),
          getCurrentUserId(controller.signal),
        ]);

        setMembers(team);
        setCurrentUserId(userId);
        setAccessDenied(false);
      } catch (err) {
        if (isAbortError(err) || controller.signal.aborted) return;
        setError(toMessage(err, 'Could not load team.'));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, [companyId, reloadKey, toMessage]);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  const setRowPending = (membershipId: string, action: RowAction | null) => {
    setPendingRows((previous) => {
      const next = { ...previous };
      if (action) next[membershipId] = action;
      else delete next[membershipId];
      return next;
    });
  };

  const setRowError = (membershipId: string, message: string | null) => {
    setRowErrors((previous) => {
      const next = { ...previous };
      if (message) next[membershipId] = message;
      else delete next[membershipId];
      return next;
    });
  };

  const addMember = useCallback(
    async (input: AddTeamMemberInput): Promise<MutationResult> => {
      try {
        const created = await runMutation((signal) =>
          addTeamMember(companyId, input, signal),
        );
        if (!created) return { ok: false, error: 'Could not add member.' };

        setMembers((previous) =>
          previous.some(
            (member) => member.membershipId === created.membershipId,
          )
            ? previous
            : [...previous, created],
        );
        return { ok: true };
      } catch (err) {
        if (isAbortError(err)) return { ok: false, error: '' };
        return { ok: false, error: toMessage(err, 'Could not add member.') };
      }
    },
    [companyId, runMutation, toMessage],
  );

  const changeRole = useCallback(
    async (membershipId: string, role: CompanyRole) => {
      setRowPending(membershipId, 'role');
      setRowError(membershipId, null);

      try {
        const updated = await runMutation((signal) =>
          updateTeamMemberRole(companyId, membershipId, role, signal),
        );
        if (!updated) return;

        setMembers((previous) =>
          previous.map((member) =>
            member.membershipId === updated.membershipId
              ? { ...member, role: updated.role }
              : member,
          ),
        );
      } catch (err) {
        if (isAbortError(err)) return;
        setRowError(membershipId, toMessage(err, 'Could not change role.'));
      } finally {
        setRowPending(membershipId, null);
      }
    },
    [companyId, runMutation, toMessage],
  );

  const removeMember = useCallback(
    async (membershipId: string) => {
      setRowPending(membershipId, 'remove');
      setRowError(membershipId, null);

      try {
        await runMutation((signal) =>
          removeTeamMember(companyId, membershipId, signal),
        );

        setMembers((previous) =>
          previous.filter((member) => member.membershipId !== membershipId),
        );
      } catch (err) {
        if (isAbortError(err)) return;
        setRowError(membershipId, toMessage(err, 'Could not remove member.'));
      } finally {
        setRowPending(membershipId, null);
      }
    },
    [companyId, runMutation, toMessage],
  );

  return {
    members,
    currentUserId,
    loading,
    error,
    accessDenied,
    pendingRows,
    rowErrors,
    refresh,
    addMember,
    changeRole,
    removeMember,
  };
}
