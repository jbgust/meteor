-- last export of the data of the user, to move them to the serverless METEOR (null: never exported)
alter table users add column data_exported_at datetime;
