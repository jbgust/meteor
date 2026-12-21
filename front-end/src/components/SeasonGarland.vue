<template>
    <!-- Seasonal garland hanging just below the app bar: icicles, eggs, flags or pumpkins (purely decorative) -->
    <div class="season-garland" :style="wireStyle" aria-hidden="true">
        <!-- eslint-disable vue/no-v-html -- drawings written in seasonThemes.mjs, never user data -->
        <svg v-for="item in items" :key="`item-${item.id}`" class="sg-item" :viewBox="item.art.viewBox"
             :style="item.style" v-html="item.art.body" />
        <!-- eslint-enable vue/no-v-html -->
    </div>
</template>

<script>
import { SEASON_THEMES } from '../modules/seasonThemes.mjs'

export default {
    name: 'SeasonGarland',
    props: {
        season: { type: String, required: true, validator: value => value in SEASON_THEMES }
    },
    data() {
        return { width: window.innerWidth }
    },
    computed: {
        garland() {
            return SEASON_THEMES[this.season].garland
        },
        wireStyle() {
            const { wire, sag, spacing, glow } = this.garland
            const style = glow ? { '--glow': glow } : {}
            if (wire) {
                const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${spacing}" height="14"><path d="M0 1 Q${spacing / 2} ${1 + 2 * sag} ${spacing} 1" fill="none" stroke="${wire}" stroke-width="1.5"/></svg>`
                style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
                style.backgroundSize = `${spacing}px 14px`
            }
            return style
        },
        items() {
            const { items, spacing, top } = this.garland
            // enough items for the width of the screen, no more: each animated item has a cost
            return Array.from({ length: Math.ceil(this.width / spacing) }, (_, i) => {
                const art = items[i % items.length]
                // the drawings of the garlands are made at the scale of the screen: one unit = one pixel
                const [, , w, h] = art.viewBox.split(' ').map(Number)
                return {
                    id: i,
                    art,
                    style: {
                        left: `${(i * spacing + (spacing - w) / 2).toFixed(1)}px`,
                        top: `${top}px`,
                        width: `${w}px`,
                        height: `${h}px`
                    }
                }
            })
        }
    },
    mounted() {
        this.onResize = () => { this.width = window.innerWidth }
        window.addEventListener('resize', this.onResize)
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.onResize)
    }
}
</script>

<style scoped>
/* fixed right under the 64px app bar, like the Christmas garland */
.season-garland {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    height: 28px;
    overflow: hidden;
    pointer-events: none;
    z-index: 1004;
    background-repeat: repeat-x;
}
.sg-item {
    position: absolute;
    overflow: visible;
}
/* still garland, with a halo: an animated garland (dozens of items) costs a style computation at every frame and
   makes the whole bar stutter */
.season-garland[style*="--glow"] .sg-item {
    filter: drop-shadow(0 0 3px var(--glow));
}
</style>
