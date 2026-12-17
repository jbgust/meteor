package com.rocketmotordesign.export;

import com.networknt.schema.Error;
import com.networknt.schema.InputFormat;
import com.networknt.schema.Schema;
import com.networknt.schema.SchemaRegistry;
import com.networknt.schema.SpecificationVersion;
import com.networknt.schema.path.NodePath;
import org.springframework.stereotype.Component;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.JsonNodeFactory;
import tools.jackson.databind.node.ObjectNode;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

/**
 * Checks an item of the export file against contrat/meteor-export-v1.schema.json (copied in the jar by Maven):
 * the browser rejects the whole file when one item is invalid.
 * <p>
 * The forms of METEOR save the typed values as text ("6", "" for an empty field). Like the validator of the browser
 * (AJV with coerceTypes), a text is converted where the schema expects a number, a boolean or null.
 */
@Component
public class ExportSchemaValidator {

    static final String SCHEMA = "/contrat/meteor-export-v1.schema.json";
    // each pass converts every value reported by the schema: a few passes are enough (anyOf, if/then)
    private static final int MAX_CONVERSION_PASSES = 5;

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
     * @param item an item of the file (id, name, description and the JSON of the propellant, motor or rocket)
     * @return the JSON of the propellant, motor or rocket with the texts converted, or the errors when it is invalid
     */
    public Validation validate(ItemType type, Object item) {
        ObjectNode file = fileWith(type, item);
        List<Error> errors = errors(file);
        for (int pass = 0; pass < MAX_CONVERSION_PASSES && !errors.isEmpty(); pass++) {
            boolean converted = false;
            for (Error error : errors) {
                converted |= convertText(file, error);
            }
            if (!converted) {
                break;
            }
            errors = errors(file);
        }
        JsonNode content = file.get(type.arrayName()).get(0).get(type.fieldName());
        return new Validation(content, errors.stream().map(Error::toString).toList());
    }

    public record Validation(JsonNode content, List<String> errors) {
        public boolean isValid() {
            return errors.isEmpty();
        }
    }

    // the item alone in a file: the schema only describes the whole file
    private ObjectNode fileWith(ItemType type, Object item) {
        ObjectNode file = jsonMapper.createObjectNode()
                .put("format", "meteor-export")
                .put("version", 1)
                .put("exportedAt", "2026-01-01T00:00:00.000Z");
        for (ItemType arrayType : ItemType.values()) {
            file.putArray(arrayType.arrayName());
        }
        file.withArray(type.arrayName()).add(jsonMapper.valueToTree(item));
        return file;
    }

    private List<Error> errors(JsonNode file) {
        return schema.validate(jsonMapper.writeValueAsString(file), InputFormat.JSON);
    }

    private boolean convertText(ObjectNode file, Error error) {
        if (!"type".equals(error.getKeyword()) && !"const".equals(error.getKeyword())) {
            return false;
        }
        NodePath path = error.getInstanceLocation();
        if (path.getNameCount() == 0) {
            return false;
        }
        JsonNode parent = nodeAt(file, path.getParent());
        Object last = path.getElement(path.getNameCount() - 1);
        JsonNode value = last instanceof Integer index ? parent.get(index) : parent.get(String.valueOf(last));
        if (value == null || !value.isString()) {
            return false;
        }
        Optional<JsonNode> converted = convert(value.asString(), expectedTypes(error));
        converted.ifPresent(node -> {
            if (parent instanceof ArrayNode array && last instanceof Integer index) {
                array.set(index, node);
            } else if (parent instanceof ObjectNode object) {
                object.set(String.valueOf(last), node);
            }
        });
        return converted.isPresent();
    }

    private static JsonNode nodeAt(JsonNode root, NodePath path) {
        JsonNode node = root;
        for (int i = 0; i < path.getNameCount(); i++) {
            Object element = path.getElement(i);
            node = element instanceof Integer index ? node.get(index) : node.get(String.valueOf(element));
        }
        return node;
    }

    // "type": the types it gives; "const": the type of the constant (version: 3)
    private static Set<String> expectedTypes(Error error) {
        com.fasterxml.jackson.databind.JsonNode type = error.getSchemaNode();
        if (type != null && type.isObject()) {
            type = type.get(error.getKeyword());
        }
        if (type != null && "const".equals(error.getKeyword())) {
            return type.isNumber() ? Set.of("number") : type.isBoolean() ? Set.of("boolean") : Set.of();
        }
        if (type == null) {
            return Set.of();
        }
        if (type.isArray()) {
            return StreamSupport.stream(type.spliterator(), false)
                    .map(com.fasterxml.jackson.databind.JsonNode::asText)
                    .collect(Collectors.toSet());
        }
        return Set.of(type.asText());
    }

    // same conversions as AJV: "" to null, a number written as text to a number, "true" / "false" to a boolean
    private Optional<JsonNode> convert(String text, Set<String> expectedTypes) {
        String trimmed = text.trim();
        if (trimmed.isEmpty()) {
            return expectedTypes.contains("null") ? Optional.of(JsonNodeFactory.instance.nullNode()) : Optional.empty();
        }
        if (expectedTypes.contains("number") || expectedTypes.contains("integer")) {
            Optional<JsonNode> number = parseNumber(trimmed);
            if (number.isPresent()) {
                return number;
            }
        }
        if (expectedTypes.contains("boolean") && (trimmed.equals("true") || trimmed.equals("false"))) {
            return Optional.of(JsonNodeFactory.instance.booleanNode(Boolean.parseBoolean(trimmed)));
        }
        return Optional.empty();
    }

    private Optional<JsonNode> parseNumber(String text) {
        try {
            JsonNode node = jsonMapper.readTree(text);
            return node.isNumber() ? Optional.of(node) : Optional.empty();
        } catch (JacksonException e) {
            return Optional.empty();
        }
    }
}
