---
title: Members
description: Invite people to your organization, give each one a role, and remove them when they leave.
---

Members are the people who can sign in to your organization and use its workspaces. Each member has one [role](/organization/roles-and-groups/) that sets what they can do. You need permission to manage members. By default, only Admins have it.

## Invite a member

Enter the person's email address and choose a role. The role defaults to Operator. SuperPlane emails the invitation, and you can copy the invitation link to share it yourself. A self-hosted installation without SMTP does not send the email, so copy the link. See [Let members sign in](/self-hosting/member-sign-in/).

An invitation is valid for 7 days. Pending and expired invitations appear in the members list, and you can resend either one. On a self-hosted installation, an installation admin can change the number of days.

Invitations use seats. A pending invitation holds a seat until the person accepts it, you cancel it, or it expires. When your plan has no free seat, SuperPlane asks you to buy seats or remove a member first. See [Compare plan features](/billing/overview/#compare-plan-features) for the seats on each plan.

## Change a member's role

Choose another role for the member. A member has one direct role, so the new role replaces the old one. Members who belong to a [group](/organization/roles-and-groups/#groups) also get the group's role.

## Owners

An owner is a member marked as an organization owner. The owner mark is separate from the role, so an owner can be an Operator, a Maintainer or an Admin. An organization always keeps at least one owner, and you can't remove the last one. API keys can't be owners.

When [Single Sign-On](/organization/single-sign-on/) is required, owners can still sign in another way if you turn on **Owner bypass**.

## Remove a member

Removing a member takes away the member's role and group memberships, deletes their personal API tokens, and disconnects their Codex subscription. It frees the seat. The person's account stays, so they can be invited again.

[API keys](/organization/api-keys/) that the member created keep working. Delete them if the member was their only user.

## Members from Single Sign-On

Members who sign in through [Single Sign-On](/organization/single-sign-on/) show an **SSO** badge. Members that your identity provider creates through SCIM show a **SCIM** badge. You can manage them like any other member.
