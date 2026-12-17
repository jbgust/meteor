package com.rocketmotordesign.propellant.repository;

import com.rocketmotordesign.propellant.entity.MeteorPropellant;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import org.springframework.data.rest.core.annotation.RestResource;

import java.util.List;

import java.util.Optional;
import java.util.UUID;

@RepositoryRestResource(path = "propellants", excerptProjection = MeteorPropellantVue.class)
public interface MeteorPropellantRepository extends CrudRepository<MeteorPropellant, UUID> {

    @Override
    @Query("select p from MeteorPropellant p " +
            "join p.owner as o " +
            "where o.email = ?#{principal.username} " +
            "order by p.name asc")
    Iterable<MeteorPropellant> findAll();

    // used by Spring Data REST for GET, PUT, PATCH and DELETE: an item of another user is not found
    @Override
    @Query("select p from MeteorPropellant p " +
            "join p.owner as o " +
            "where p.id = ?1 and o.email = ?#{principal.username}")
    Optional<MeteorPropellant> findById(UUID id);

    // export of the user data (GET /export): not exposed by Spring Data REST, which would let anyone give an email
    @RestResource(exported = false)
    List<MeteorPropellant> findByOwnerEmail(String email);
}
