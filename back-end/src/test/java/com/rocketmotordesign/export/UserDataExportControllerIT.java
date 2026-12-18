package com.rocketmotordesign.export;

import com.networknt.schema.Error;
import com.networknt.schema.InputFormat;
import com.networknt.schema.Schema;
import com.networknt.schema.SchemaRegistry;
import com.networknt.schema.SpecificationVersion;
import com.rocketmotordesign.security.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithUserDetails;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Export of the data of the connected user, as described by contrat/CONTRAT-EXPORT.md: the serverless METEOR imports it.
 */
@SpringBootTest
@AutoConfigureMockMvc
@WithUserDetails(value = "test@meteor.fr", userDetailsServiceBeanName = "userDetailsServiceImpl")
class UserDataExportControllerIT {

    private static final Path CONTRACT = Path.of("..", "contrat");
    private static final String TEST_USER = "test@meteor.fr";
    private static final String ANOTHER_USER = "another-user@meteor.fr";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private UserRepository userRepository;

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @BeforeEach
    void setUp() {
        jdbc.update("delete from rocket");
        jdbc.update("delete from motor");
        jdbc.update("delete from propellant");
    }

    @Test
    void shouldExportTheReferenceFile() throws Exception {
        // GIVEN: the user has the same data as the reference file of the contract
        JsonNode reference = readReferenceFile();
        insertAll(reference, TEST_USER);

        // WHEN
        JsonNode export = exportOfConnectedUser();

        // THEN: equal to the reference file except exportedAt, in the same order (sorted by name)
        assertThat(withoutExportDate(export)).isEqualTo(withoutExportDate(reference));
        assertThat(export.get("exportedAt").asString()).matches("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z");
    }

    @Test
    void shouldRespectTheSchemaOfTheContract() throws Exception {
        // GIVEN
        insertAll(readReferenceFile(), TEST_USER);

        // WHEN
        String export = mvc.perform(get("/export")).andReturn().getResponse().getContentAsString();

        // THEN
        assertThat(schemaErrors(export)).isEmpty();
    }

    @Test
    void shouldExportEmptyArraysWhenTheUserHasNoData() throws Exception {
        // WHEN
        String export = mvc.perform(get("/export"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.format", is("meteor-export")))
                .andExpect(jsonPath("$.version", is(1)))
                .andExpect(jsonPath("$.source", is("meteor-server")))
                .andExpect(jsonPath("$.propellants", empty()))
                .andExpect(jsonPath("$.motors", empty()))
                .andExpect(jsonPath("$.rockets", empty()))
                .andExpect(jsonPath("$.skipped").doesNotExist())
                .andReturn().getResponse().getContentAsString();

        // THEN
        assertThat(schemaErrors(export)).isEmpty();
    }

    @Test
    void shouldDownloadAJsonFile() throws Exception {
        String today = LocalDate.now(ZoneOffset.UTC).toString();

        mvc.perform(get("/export"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"meteor-sauvegarde-" + today + ".json\""));
    }

    @Test
    void shouldSortItemsByNameIgnoringCase() throws Exception {
        // GIVEN
        JsonNode motor = readReferenceFile().get("motors").get(0).get("motor");
        insertMotor(UUID.randomUUID(), "zeta", motor, TEST_USER);
        insertMotor(UUID.randomUUID(), "Beta", motor, TEST_USER);
        insertMotor(UUID.randomUUID(), "alpha", motor, TEST_USER);

        // WHEN / THEN
        mvc.perform(get("/export"))
                .andExpect(jsonPath("$.motors[*].name", contains("alpha", "Beta", "zeta")));
    }

    @Test
    void shouldNeverExportTheDataOfAnotherUser() throws Exception {
        // GIVEN
        insertAll(readReferenceFile(), ANOTHER_USER);

        // WHEN / THEN
        mvc.perform(get("/export"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.propellants", empty()))
                .andExpect(jsonPath("$.motors", empty()))
                .andExpect(jsonPath("$.rockets", empty()));
    }

    @Test
    void shouldSkipUnreadableOrInvalidItemsWithoutFailing() throws Exception {
        // GIVEN: one valid motor, one motor whose JSON can't be read and one motor that does not respect the schema
        JsonNode reference = readReferenceFile();
        JsonNode validMotor = reference.get("motors").get(0);
        insertMotor(UUID.fromString(validMotor.get("id").asString()), validMotor.get("name").asString(), validMotor.get("motor"), TEST_USER);
        UUID unreadable = UUID.randomUUID();
        jdbc.update("insert into motor(id, name, description, owner_id, json_motor) values (?, ?, ?, ?, ? format json)",
                unreadable, "Unreadable motor", null, userId(TEST_USER), "\"not an object\"");
        UUID invalid = UUID.randomUUID();
        insertMotor(invalid, "Invalid motor", jsonMapper.readTree("{\"version\": 2}"), TEST_USER);
        UUID invalidRocket = UUID.randomUUID();
        jdbc.update("insert into rocket(id, name, description, owner_id, json_rocket) values (?, ?, ?, ?, ?)",
                invalidRocket, "Broken rocket", null, userId(TEST_USER), "{not json");

        // WHEN
        String export = mvc.perform(get("/export"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motors[*].name", contains(validMotor.get("name").asString())))
                .andExpect(jsonPath("$.rockets", empty()))
                .andExpect(jsonPath("$.skipped", hasSize(3)))
                .andExpect(jsonPath("$.skipped[*].type", containsInAnyOrder("motor", "motor", "rocket")))
                .andExpect(jsonPath("$.skipped[*].id", containsInAnyOrder(unreadable.toString(), invalid.toString(), invalidRocket.toString())))
                .andExpect(jsonPath("$.skipped[*].name", containsInAnyOrder("Unreadable motor", "Invalid motor", "Broken rocket")))
                .andExpect(jsonPath("$.skipped[*].reason", containsInAnyOrder(
                        is("not a JSON object"),
                        containsString("required property 'throatDiameter' not found"),
                        startsWith("unreadable JSON"))))
                .andReturn().getResponse().getContentAsString();

        // THEN
        assertThat(schemaErrors(export)).isEmpty();
    }

    @Test
    void shouldConvertTheNumbersSavedAsTextLikeTheBrowser() throws Exception {
        // GIVEN: the forms of METEOR save the typed values as text ("6" and not 6), and an empty field as ""
        JsonNode reference = readReferenceFile();
        JsonNode motorItem = reference.get("motors").get(0);
        insertMotor(UUID.fromString(motorItem.get("id").asString()), motorItem.get("name").asString(),
                numbersAsText(motorItem.get("motor")), TEST_USER);
        JsonNode propellantItem = reference.get("propellants").get(1);
        ObjectNode propellantAsSaved = (ObjectNode) numbersAsText(propellantItem.get("propellant"));
        propellantAsSaved.put("cstar", "");
        jdbc.update("insert into propellant(id, name, description, unit, owner_id, json_propellant) values (?, ?, ?, ?, ?, ? format json)",
                UUID.fromString(propellantItem.get("id").asString()), propellantItem.get("name").asString(), null,
                propellantItem.get("unit").asString(), userId(TEST_USER), jsonMapper.writeValueAsString(propellantAsSaved));

        // WHEN
        JsonNode export = exportOfConnectedUser();

        // THEN: exported with numbers, as the browser converts them when it imports a motor
        assertThat(export.get("skipped")).isNull();
        assertThat(export.get("motors").get(0).get("motor")).isEqualTo(motorItem.get("motor"));
        assertThat(export.get("propellants").get(0).get("propellant")).isEqualTo(propellantItem.get("propellant"));
        assertThat(schemaErrors(jsonMapper.writeValueAsString(export))).isEmpty();
    }

    @Test
    void shouldRememberWhenTheUserExportedHisData() throws Exception {
        // GIVEN
        jdbc.update("update users set data_exported_at = null");
        LocalDateTime before = LocalDateTime.now().minusSeconds(1);

        // WHEN
        mvc.perform(get("/export")).andExpect(status().isOk());

        // THEN: only the connected user, to know who moved his data to the serverless METEOR
        assertThat(userRepository.findByEmail(TEST_USER).orElseThrow().getDataExportedAt())
                .isAfterOrEqualTo(before)
                .isBeforeOrEqualTo(LocalDateTime.now().plusSeconds(1));
        assertThat(userRepository.findByEmail(ANOTHER_USER).orElseThrow().getDataExportedAt()).isNull();
    }

    @Test
    @WithUserDetails(value = ANOTHER_USER, userDetailsServiceBeanName = "userDetailsServiceImpl")
    void shouldBeOpenToUsersWhoAreNotBetaTesters() throws Exception {
        mvc.perform(get("/export")).andExpect(status().isOk());
    }

    @Test
    void shouldNotExposeTheQueriesByOwnerThroughSpringDataRest() throws Exception {
        // otherwise any user could read the data of another one by giving his email
        mvc.perform(get("/motors/search/findByOwnerEmail").param("email", ANOTHER_USER)).andExpect(status().isNotFound());
        mvc.perform(get("/propellants/search/findByOwnerEmail").param("email", ANOTHER_USER)).andExpect(status().isNotFound());
    }

    @Test
    @WithAnonymousUser
    void shouldRequireAuthentication() throws Exception {
        mvc.perform(get("/export")).andExpect(status().isUnauthorized());
    }

    private JsonNode exportOfConnectedUser() throws Exception {
        return jsonMapper.readTree(mvc.perform(get("/export"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
    }

    private JsonNode readReferenceFile() throws IOException {
        return jsonMapper.readTree(Files.readString(CONTRACT.resolve("exemples/meteor-export-v1-reference.json")));
    }

    private List<Error> schemaErrors(String export) throws IOException {
        Schema schema = SchemaRegistry.withDefaultDialect(SpecificationVersion.DRAFT_7)
                .getSchema(Files.readString(CONTRACT.resolve("meteor-export-v1.schema.json")));
        return schema.validate(export, InputFormat.JSON);
    }

    private void insertAll(JsonNode file, String email) {
        file.get("propellants").forEach(item -> jdbc.update(
                "insert into propellant(id, name, description, unit, owner_id, json_propellant) values (?, ?, ?, ?, ?, ? format json)",
                UUID.fromString(item.get("id").asString()), item.get("name").asString(), text(item, "description"),
                item.get("unit").asString(), userId(email), jsonMapper.writeValueAsString(item.get("propellant"))));
        file.get("motors").forEach(item -> insertMotor(UUID.fromString(item.get("id").asString()),
                item.get("name").asString(), text(item, "description"), item.get("motor"), email));
        file.get("rockets").forEach(item -> jdbc.update(
                "insert into rocket(id, name, description, owner_id, json_rocket) values (?, ?, ?, ?, ?)",
                UUID.fromString(item.get("id").asString()), item.get("name").asString(), text(item, "description"),
                userId(email), jsonMapper.writeValueAsString(item.get("rocket"))));
    }

    private void insertMotor(UUID id, String name, JsonNode motor, String email) {
        insertMotor(id, name, null, motor, email);
    }

    private void insertMotor(UUID id, String name, String description, JsonNode motor, String email) {
        jdbc.update("insert into motor(id, name, description, owner_id, json_motor) values (?, ?, ?, ?, ? format json)",
                id, name, description, userId(email), jsonMapper.writeValueAsString(motor));
    }

    private Long userId(String email) {
        return userRepository.findByEmail(email).orElseThrow().getId();
    }

    private static String text(JsonNode item, String field) {
        JsonNode value = item.get(field);
        return value == null || value.isNull() ? null : value.asString();
    }

    /** Copy where every number and boolean is written as text, as the forms of METEOR save them. */
    private JsonNode numbersAsText(JsonNode node) {
        if (node.isNumber() || node.isBoolean()) {
            return jsonMapper.getNodeFactory().textNode(node.asString());
        }
        if (node.isObject()) {
            ObjectNode copy = jsonMapper.createObjectNode();
            node.properties().forEach(entry -> copy.set(entry.getKey(), numbersAsText(entry.getValue())));
            return copy;
        }
        if (node.isArray()) {
            ArrayNode copy = jsonMapper.createArrayNode();
            node.forEach(element -> copy.add(numbersAsText(element)));
            return copy;
        }
        return node;
    }

    private static JsonNode withoutExportDate(JsonNode export) {
        ObjectNode copy = (ObjectNode) export.deepCopy();
        copy.remove("exportedAt");
        return copy;
    }
}
