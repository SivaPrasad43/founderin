-- New member categories. Kept alone: a new enum value can't be used in the transaction that adds it.
alter type public.member_role add value if not exists 'business_owner';
alter type public.member_role add value if not exists 'aspiring_entrepreneur';
alter type public.member_role add value if not exists 'promoter';
