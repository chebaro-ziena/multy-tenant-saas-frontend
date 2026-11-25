'use client';

import { useTeamMembers } from './hooks/useTeamMembers';
import AddMemberForm from './components/AddMemberForm';
import TeamMemberRow from './components/TeamMemberRow';

type TeamContentProps = {
  companyId: string;
};

export default function TeamContent({ companyId }: TeamContentProps) {
  const {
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
  } = useTeamMembers(companyId);

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-sm font-semibold text-forest-700">
        WORKSPACE MANAGEMENT
      </p>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Team members</h1>
          <p className="mt-2 text-gray-500">
            Add, update, and remove the members of this company.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="rounded-xl border border-forest-100 px-4 py-3 text-sm hover:bg-forest-50 disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh team'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {accessDenied ? (
        <div className="mt-8 rounded-2xl border border-forest-100 bg-white p-8 text-center">
          <h2 className="font-semibold">No access</h2>
          <p className="mt-2 text-sm text-gray-500">
            Only company admins can manage the team.
          </p>
        </div>
      ) : (
        <>
          <AddMemberForm onAdd={addMember} />

          <div className="mt-8 overflow-hidden rounded-2xl border border-forest-100 bg-white">
            {loading ? (
              <p className="p-6 text-gray-500">Loading team...</p>
            ) : members.length === 0 ? (
              !error && (
                <p className="p-8 text-center text-gray-500">
                  No team members yet. Add one above.
                </p>
              )
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-forest-100 bg-forest-50/60 text-gray-500">
                    <tr>
                      <th className="px-5 py-4 font-medium">Member</th>
                      <th className="px-5 py-4 font-medium">Role</th>
                      <th className="px-5 py-4 font-medium">Joined</th>
                      <th className="px-5 py-4 text-right font-medium">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {members.map((member) => (
                      <TeamMemberRow
                        key={member.membershipId}
                        member={member}
                        isCurrentUser={member.userId === currentUserId}
                        pending={pendingRows[member.membershipId]}
                        error={rowErrors[member.membershipId]}
                        onChangeRole={changeRole}
                        onRemove={removeMember}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
