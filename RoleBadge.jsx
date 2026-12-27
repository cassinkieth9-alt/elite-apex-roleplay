import React from 'react';
import { Shield, Crown, Star, User } from 'lucide-react';

export default function RoleBadge({ role = 'member' }) {
  const map = {
    admin: { label: 'Administrator', cls: 'role-admin', Icon: Crown },
    moderator: { label: 'Moderator', cls: 'role-moderator', Icon: Shield },
    vip: { label: 'VIP Citizen', cls: 'role-vip', Icon: Star },
    member: { label: 'Member', cls: 'role-member', Icon: User }
  };
  const cfg = map[role] || map.member;
  const Icon = cfg.Icon;
  return (
    <span className={`role-badge ${cfg.cls}`}>
      <Icon size={11} />
      {cfg.label}
    </span>
  );
}
