package com.rocketmotordesign.motor.repository;

import com.rocketmotordesign.motor.entity.Motor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

import java.util.Optional;
import java.util.UUID;

@RepositoryRestResource(excerptProjection = MotorVue.class)
public interface MotorRepository extends CrudRepository<Motor, UUID> {

    @Override
    @Query("select m from Motor m " +
            "join m.owner as o " +
            "where o.email = ?#{principal.username} " +
            "order by m.name asc")
    Iterable<Motor> findAll();

    // used by Spring Data REST for GET, PUT, PATCH and DELETE: an item of another user is not found
    @Override
    @Query("select m from Motor m " +
            "join m.owner as o " +
            "where m.id = ?1 and o.email = ?#{principal.username}")
    Optional<Motor> findById(UUID id);
}
