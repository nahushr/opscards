import { EntityDetailsView } from "../Primitives/EntityDetailsView";
import { UserProfileCard, type UserProfileCardProps } from "./UserProfileCard";
import { UserGroupCard, type UserGroupCardLabels } from "./UserGroupCard";

export interface ViewIdentityLabels {
  title: string; description: string; information: string; notes: string; permissions: string; groups: string; members: string;
  name: string; groupDescription: string; empty: string;
}
export interface IdentityPermission { id: string | number; name: string }
export interface IdentityMember { id: string | number; name: string }
export interface IdentityGroup { id: string | number; name: string; description?: string; memberCount?: number }
export interface ViewUserDetailsProps {
  profile: UserProfileCardProps; labels: ViewIdentityLabels; groupLabels: UserGroupCardLabels;
  permissions?: readonly IdentityPermission[]; groups?: readonly IdentityGroup[]; className?: string;
}
export function ViewUserDetails({ profile, labels, groupLabels, permissions = [], groups = [], className }: ViewUserDetailsProps) {
  return <EntityDetailsView title={labels.title} description={labels.description} className={className} sections={[
    { title: labels.information, content: <UserProfileCard {...profile} /> },
    { title: labels.permissions, content: permissions.length ? <ul>{permissions.map(p => <li key={p.id}>{p.name}</li>)}</ul> : labels.empty },
    { title: labels.groups, content: groups.length ? groups.map(group => <UserGroupCard key={group.id} name={group.name} description={group.description} memberCount={group.memberCount} labels={groupLabels} />) : labels.empty },
  ]} />;
}
export interface ViewUserGroupDetailsData { name: string; description?: string; notes?: string; permissions?: readonly IdentityPermission[]; members?: readonly IdentityMember[] }
export interface ViewUserGroupDetailsProps { data: ViewUserGroupDetailsData; labels: ViewIdentityLabels; className?: string }
export function ViewUserGroupDetails({ data, labels, className }: ViewUserGroupDetailsProps) {
  return <EntityDetailsView title={labels.title} description={labels.description} className={className} sections={[
    { title: labels.information, fields: [{label: labels.name, value: data.name}, {label: labels.groupDescription, value: data.description || labels.empty}] },
    { title: labels.notes, content: data.notes || labels.empty },
    { title: labels.permissions, content: data.permissions?.length ? <ul>{data.permissions.map(p => <li key={p.id}>{p.name}</li>)}</ul> : labels.empty },
    { title: labels.members, content: data.members?.length ? <ul>{data.members.map(member => <li key={member.id}>{member.name}</li>)}</ul> : labels.empty },
  ]} />;
}
