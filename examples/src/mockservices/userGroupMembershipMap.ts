import serverUsersData from "../data/serverUsers500.json";
import serverUserGroupsData from "../data/serverUserGroups500.json";

const userIds = (serverUsersData as Array<{ userId: number }>).map((u) => u.userId);
const groupIds = (serverUserGroupsData as Array<{ userGroupId: number }>).map((g) => g.userGroupId);

/** Deterministic PRNG (Mulberry32) so membership counts stay consistent across reloads. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const userToGroupIds = new Map<number, number[]>();
const groupToUserIds = new Map<number, number[]>();

for (const gid of groupIds) {
  groupToUserIds.set(gid, []);
}

// Randomly assign every user into 300-400 distinct user groups (out of 500).
for (const uid of userIds) {
  const rng = mulberry32(uid * 2654435761);
  const targetCount = Math.min(groupIds.length, 300 + Math.floor(rng() * 101));
  const pool = [...groupIds];
  for (let i = 0; i < targetCount; i++) {
    const j = i + Math.floor(rng() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const assigned = pool.slice(0, targetCount).sort((a, b) => a - b);
  userToGroupIds.set(uid, assigned);
  for (const gid of assigned) {
    groupToUserIds.get(gid)?.push(uid);
  }
}

export const getGroupIdsForUser = (userId: number): number[] =>
  userToGroupIds.get(userId) ?? [];

export const getUserIdsForGroup = (groupId: number): number[] =>
  groupToUserIds.get(groupId) ?? [];
