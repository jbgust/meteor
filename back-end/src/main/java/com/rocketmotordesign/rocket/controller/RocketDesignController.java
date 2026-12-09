package com.rocketmotordesign.rocket.controller;

import com.rocketmotordesign.controler.response.ErrorMessage;
import com.rocketmotordesign.security.BetaTesterOnly;
import com.rocketmotordesign.rocket.request.SaveRocketRequest;
import com.rocketmotordesign.rocket.response.SavedRocket;
import com.rocketmotordesign.rocket.service.InvalidRocketDesignException;
import com.rocketmotordesign.rocket.service.RocketDesignNotFoundException;
import com.rocketmotordesign.rocket.service.RocketDesignService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

/**
 * Rockets saved by the connected user.
 */
@RestController
@BetaTesterOnly
@RequestMapping("rockets")
public class RocketDesignController {

    private static final Logger LOGGER = LoggerFactory.getLogger(RocketDesignController.class);
    private static final String SAVE_ERROR = "METEOR can't save this rocket due to the following error:";

    private final RocketDesignService rocketDesignService;

    public RocketDesignController(RocketDesignService rocketDesignService) {
        this.rocketDesignService = rocketDesignService;
    }

    @GetMapping
    public List<SavedRocket> findAll(Principal principal) {
        return rocketDesignService.findAll(principal.getName());
    }

    @PostMapping
    public ResponseEntity<SavedRocket> create(@RequestBody SaveRocketRequest request, Principal principal) {
        SavedRocket savedRocket = rocketDesignService.create(request, principal.getName());
        LOGGER.info("METEOR[ROCKET-DESIGN|CREATE]");
        return ResponseEntity.status(HttpStatus.CREATED).body(savedRocket);
    }

    @PutMapping("{id}")
    public SavedRocket update(@PathVariable UUID id, @RequestBody SaveRocketRequest request, Principal principal) {
        SavedRocket savedRocket = rocketDesignService.update(id, request, principal.getName());
        LOGGER.info("METEOR[ROCKET-DESIGN|UPDATE]");
        return savedRocket;
    }

    @DeleteMapping("{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Principal principal) {
        rocketDesignService.delete(id, principal.getName());
        LOGGER.info("METEOR[ROCKET-DESIGN|DELETE]");
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(InvalidRocketDesignException.class)
    public ResponseEntity<ErrorMessage> invalidRocket(InvalidRocketDesignException e) {
        return ResponseEntity.badRequest().body(new ErrorMessage(SAVE_ERROR, e.getMessage()));
    }

    // a rocket of another user is reported as not found
    @ExceptionHandler(RocketDesignNotFoundException.class)
    public ResponseEntity<ErrorMessage> notFound(RocketDesignNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorMessage(e.getMessage()));
    }
}
