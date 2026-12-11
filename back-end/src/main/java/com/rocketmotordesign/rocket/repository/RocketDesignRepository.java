package com.rocketmotordesign.rocket.repository;

import com.rocketmotordesign.rocket.entity.RocketDesign;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

// not exported by Spring Data REST: RocketDesignController checks the owner of each rocket
@RepositoryRestResource(exported = false)
public interface RocketDesignRepository extends CrudRepository<RocketDesign, UUID> {

    List<RocketDesign> findByOwnerEmailOrderByNameAsc(String email);

    Optional<RocketDesign> findByIdAndOwnerEmail(UUID id, String email);

    boolean existsByNameAndOwnerEmail(String name, String email);

    boolean existsByNameAndOwnerEmailAndIdNot(String name, String email, UUID id);
}
