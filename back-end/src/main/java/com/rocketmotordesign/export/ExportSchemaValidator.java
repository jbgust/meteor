package com.rocketmotordesign.export;

import com.networknt.schema.Error;
import com.networknt.schema.InputFormat;
import com.networknt.schema.Schema;
import com.networknt.schema.SchemaRegistry;
import com.networknt.schema.SpecificationVersion;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

/**
 * Checks an item of the export file against contrat/meteor-export-v1.schema.json (copied in the jar by Maven):
 * the browser rejects the whole file when one item is invalid.
 */
@Component
public class ExportSchemaValidator {

    static final String SCHEMA = "/contrat/meteor-export-v1.schema.json";

    private final Schema schema;
    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    public ExportSchemaValidator() {
        try (InputStream input = getClass().getResourceAsStream(SCHEMA)) {
            if (input == null) {
                throw new IllegalStateException("Export schema not found in the classpath: " + SCHEMA);
            }
            schema = SchemaRegistry.withDefaultDialect(SpecificationVersion.DRAFT_7).getSchema(input, InputFormat.JSON);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /**
     * @return the errors of the item, empty when it respects the schema
     */
    public List<String> errors(ItemType type, Object item) {
        // the item alone in a file: the schema only describes the whole file
        ObjectNode file = jsonMapper.createObjectNode()
                .put("format", "meteor-export")
                .put("version", 1)
                .put("exportedAt", "2026-01-01T00:00:00.000Z");
        for (ItemType arrayType : ItemType.values()) {
            file.putArray(arrayType.arrayName());
        }
        file.withArray(type.arrayName()).add(jsonMapper.valueToTree(item));
        return schema.validate(jsonMapper.writeValueAsString(file), InputFormat.JSON).stream()
                .map(Error::toString)
                .toList();
    }
}
