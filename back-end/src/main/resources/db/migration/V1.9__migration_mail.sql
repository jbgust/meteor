-- when the mail announcing the migration to the serverless METEOR was sent (null: not sent yet)
alter table users add column migration_mail_sent_at datetime;
