package com.rocketmotordesign.export;

import com.rocketmotordesign.motor.repository.MotorRepository;
import com.rocketmotordesign.propellant.repository.MeteorPropellantRepository;
import com.rocketmotordesign.rocket.repository.RocketDesignRepository;
import com.rocketmotordesign.security.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.text.Collator;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;

/**
 * Export of the propellants, motors and rockets of a user, to move them to the serverless METEOR
 * (contrat/CONTRAT-EXPORT.md). An item that can't be exported is left out and reported, without failing the export.
 */
@Service
public class UserDataExportService {

    private static final Logger LOGGER = LoggerFactory.getLogger(UserDataExportService.class);
    private static final DateTimeFormatter EXPORT_DATE = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'")
            .withZone(ZoneOffset.UTC);

    private final MeteorPropellantRepository propellantRepository;
    private final MotorRepository motorRepository;
    private final RocketDesignRepository rocketRepository;
    private final ExportSchemaValidator schemaValidator;
    private final UserRepository userRepository;
    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    public UserDataExportService(MeteorPropellantRepository propellantRepository,
                                 MotorRepository motorRepository,
                                 RocketDesignRepository rocketRepository,
                                 ExportSchemaValidator schemaValidator,
                                 UserRepository userRepository) {
        this.propellantRepository = propellantRepository;
        this.motorRepository = motorRepository;
        this.rocketRepository = rocketRepository;
        this.schemaValidator = schemaValidator;
        this.userRepository = userRepository;
    }

    /** Exports the data of the user and remembers when, to know who moved his data to the serverless METEOR. */
    @Transactional
    public MeteorExport export(String email, Instant exportedAt) {
        userRepository.logDataExport(email, LocalDateTime.ofInstant(exportedAt, ZoneId.systemDefault()));
        List<MeteorExport.SkippedItem> skipped = new ArrayList<>();

        List<MeteorExport.Propellant> propellants = propellantRepository.findByOwnerEmail(email).stream()
                .map(propellant -> toItem(ItemType.PROPELLANT, propellant.getId(), propellant.getName(), propellant.getJson(), skipped,
                        json -> new MeteorExport.Propellant(propellant.getId().toString(), propellant.getName(),
                                propellant.getDescription(), propellant.getUnit().name(), json)))
                .flatMap(Optional::stream)
                .sorted(byName(MeteorExport.Propellant::name))
                .toList();

        List<MeteorExport.Motor> motors = motorRepository.findByOwnerEmail(email).stream()
                .map(motor -> toItem(ItemType.MOTOR, motor.getId(), motor.getName(), motor.getJson(), skipped,
                        json -> new MeteorExport.Motor(motor.getId().toString(), motor.getName(), motor.getDescription(), json)))
                .flatMap(Optional::stream)
                .sorted(byName(MeteorExport.Motor::name))
                .toList();

        List<MeteorExport.Rocket> rockets = rocketRepository.findByOwnerEmailOrderByNameAsc(email).stream()
                .map(rocket -> toItem(ItemType.ROCKET, rocket.getId(), rocket.getName(), rocket.getJson(), skipped,
                        json -> new MeteorExport.Rocket(rocket.getId().toString(), rocket.getName(), rocket.getDescription(), json)))
                .flatMap(Optional::stream)
                .sorted(byName(MeteorExport.Rocket::name))
                .toList();

        return new MeteorExport(EXPORT_DATE.format(exportedAt), propellants, motors, rockets, skipped);
    }

    private <T> Optional<T> toItem(ItemType type, UUID id, String name, String json,
                                   List<MeteorExport.SkippedItem> skipped, Function<JsonNode, T> itemBuilder) {
        String reason;
        try {
            JsonNode content = jsonMapper.readTree(json);
            if (content.isObject()) {
                ExportSchemaValidator.Validation validation = schemaValidator.validate(type, itemBuilder.apply(content));
                if (validation.isValid()) {
                    return Optional.of(itemBuilder.apply(validation.content()));
                }
                reason = String.join(", ", validation.errors());
            } else {
                reason = "not a JSON object";
            }
        } catch (JacksonException e) {
            reason = "unreadable JSON: " + e.getOriginalMessage();
        }
        LOGGER.warn("METEOR[EXPORT-USER-DATA|SKIPPED] {} {} left out of the export: {}", type.fieldName(), id, reason);
        skipped.add(new MeteorExport.SkippedItem(type, id.toString(), name, reason));
        return Optional.empty();
    }

    /** Same order as the browser: by name, ignoring case and accents. */
    private static <T> Comparator<T> byName(Function<T, String> name) {
        Collator collator = Collator.getInstance(Locale.ROOT);
        collator.setStrength(Collator.PRIMARY);
        return Comparator.comparing(name, collator);
    }
}
