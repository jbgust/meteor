<template>
    <section :id="id" class="help-section" :class="{ 'help-section--sub': sub }">
        <h2 class="help-section__title">
            <v-icon v-if="icon" size="22">{{ icon }}</v-icon>
            {{ title }}
        </h2>
        <div class="help-section__body">
            <slot />
        </div>
    </section>
</template>

<script>
/**
 * Section of a manual (HelpDialogLayout), its id is the anchor of the table of contents.
 */
export default {
    name: 'HelpSection',
    props: {
        id: { type: String, required: true },
        title: { type: String, required: true },
        icon: { type: String, default: null },
        sub: { type: Boolean, default: false }
    }
}
</script>

<style scoped>
.help-section {
    padding: 22px 24px;
    border-radius: var(--meteor-radius);
    background: #fff;
    border: 1px solid var(--meteor-border);
    box-shadow: var(--meteor-shadow);
    /* below the sticky header of the dialog */
    scroll-margin-top: 96px;
}
.help-section--sub {
    box-shadow: none;
}
.help-section__title {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
    font-size: 1.2rem;
    line-height: 1.3;
    color: #0F172A;
}
.help-section--sub .help-section__title {
    font-size: 1.05rem;
}
.help-section__title .v-icon {
    color: rgb(var(--v-theme-primary));
}
.help-section__body {
    color: rgba(15, 23, 42, .8);
    line-height: 1.6;
}
.help-section__body :deep(p) {
    margin-bottom: 10px;
}
.help-section__body :deep(ul),
.help-section__body :deep(ol) {
    margin: 0 0 10px;
    padding-left: 22px;
}
.help-section__body :deep(li) {
    margin-bottom: 4px;
}
.help-section__body :deep(h3) {
    margin: 14px 0 6px;
    font-size: 1rem;
    color: #0F172A;
}
.help-section__body :deep(a) {
    color: rgb(var(--v-theme-primary));
}
.help-section__body :deep(.help-table) {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 10px;
    font-size: .92rem;
}
.help-section__body :deep(.help-table th),
.help-section__body :deep(.help-table td) {
    padding: 8px 10px;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid var(--meteor-border);
}
.help-section__body :deep(.help-table th) {
    font-weight: 600;
    color: #0F172A;
    background: rgba(54, 81, 212, .05);
}
.help-section__body :deep(.help-note) {
    display: flex;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(54, 81, 212, .06);
}
</style>
