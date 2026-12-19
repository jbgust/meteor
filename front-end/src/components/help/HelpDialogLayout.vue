<template>
    <v-dialog v-model="dialog" fullscreen :scrim="false" transition="dialog-bottom-transition">
        <v-card class="help">
            <header class="help-header">
                <v-icon class="help-header__icon" size="26">{{ icon }}</v-icon>
                <div>
                    <div class="help-header__eyebrow">{{ $t('help.eyebrow') }}</div>
                    <h1 class="help-header__title">{{ title }}</h1>
                </div>
                <v-spacer />
                <v-btn id="btnCloseHelp" icon="mdi-close" variant="text" color="white" :aria-label="$t('help.close')" @click="dialog = false" />
            </header>
            <div class="help-body">
                <nav id="helpToc" class="help-toc" :aria-label="$t('help.contents')">
                    <div class="help-toc__title">{{ $t('help.contents') }}</div>
                    <template v-for="section in sections" :key="section.id">
                        <a :href="`#${section.id}`" class="help-toc__link" :class="{ 'help-toc__link--sub': section.sub }"
                           @click.prevent="scrollTo(section.id)">
                            <v-icon v-if="section.icon" size="18">{{ section.icon }}</v-icon>
                            <span>{{ section.title }}</span>
                        </a>
                    </template>
                </nav>
                <main class="help-content">
                    <slot />
                </main>
            </div>
        </v-card>
    </v-dialog>
</template>

<script>
import { scrollToElement } from '@/modules/utils.mjs'

/**
 * Full screen manual: header, table of contents (side bar on large screens) and the sections given in the slot.
 * @property sections {id, title, icon, sub}: entries of the table of contents, sub for a sub-section
 */
export default {
    name: 'HelpDialogLayout',
    props: {
        title: { type: String, required: true },
        icon: { type: String, default: 'mdi-book-open-variant' },
        sections: { type: Array, required: true }
    },
    data() {
        return {
            dialog: false
        }
    },
    methods: {
        show(showHelp = true) {
            this.dialog = showHelp
        },
        scrollTo(id) {
            scrollToElement(id)
        }
    }
}
</script>

<style scoped>
.help {
    background: rgb(var(--v-theme-background)) !important;
}
.help-header {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 20px;
    color: #fff;
    background: linear-gradient(180deg, #0B1230 0%, #121B47 100%);
}
.help-header__icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: rgba(255, 255, 255, .1);
    color: #FFB547;
}
.help-header__eyebrow {
    font-size: .72rem;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, .6);
}
.help-header__title {
    font-size: clamp(1.2rem, 1rem + .8vw, 1.6rem);
    line-height: 1.2;
    font-weight: 700;
}
.help-body {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
    max-width: 1200px;
    width: 100%;
    margin: 0 auto;
    padding: 20px;
}
@media (min-width: 960px) {
    .help-body {
        grid-template-columns: 260px 1fr;
        gap: 32px;
        padding: 28px 24px;
    }
    .help-toc {
        position: sticky;
        top: 96px;
        align-self: start;
        max-height: calc(100vh - 120px);
        overflow-y: auto;
    }
}
.help-toc {
    padding: 16px;
    border-radius: var(--meteor-radius);
    background: #fff;
    border: 1px solid var(--meteor-border);
}
.help-toc__title {
    margin-bottom: 8px;
    font-size: .75rem;
    font-weight: 600;
    letter-spacing: .06em;
    text-transform: uppercase;
    color: rgba(15, 23, 42, .55);
}
.help-toc__link {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 8px;
    font-size: .9rem;
    color: rgb(var(--v-theme-primary));
    text-decoration: none;
}
.help-toc__link:hover {
    background: rgba(54, 81, 212, .08);
}
.help-toc__link--sub {
    padding-left: 34px;
    font-size: .85rem;
    color: rgba(15, 23, 42, .75);
}
.help-content {
    display: grid;
    gap: 20px;
    min-width: 0;
}
</style>
