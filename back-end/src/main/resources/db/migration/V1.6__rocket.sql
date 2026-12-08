create table rocket
(
    id          binary(16),
    name        varchar(256) not null,
    description varchar(1000),
    json_rocket longtext     not null,
    owner_id    bigint       not null,
    primary key (id),
    foreign key (owner_id) references users (id),
    UNIQUE `unique_name_user_constraint_rocket` (`name`, `owner_id`)
);
