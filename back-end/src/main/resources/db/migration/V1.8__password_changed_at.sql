-- the JWT issued before the last password change are rejected
alter table users add column password_changed_at datetime;
