<template>

    <div class="meteor-page">
        <div class="learn-head">
            <div class="meteor-eyebrow">{{ $t('learn.eyebrow') }}</div>
            <h1>{{ $t('learn.title') }}</h1>
            <p>{{ $t('learn.subtitle') }}</p>
        </div>
        <div class="learn-grid">
            <v-card class="learn-card">
                <iframe width="100%" height="315" src="https://www.youtube.com/embed/r3zaIF-FGHU?si=8FfpwPefjiLq87wB" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen />

                <v-card-title class="pt-4">
                    {{ $t('learn.rocketeerTitle') }}
                </v-card-title>

                <v-card-text>
                    <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                    <div style="text-align: justify;" v-html="$t('learn.rocketeerText')" />
                </v-card-text>

                <v-card-actions class="mt-auto">
                    <v-btn color="accent" :text="$t('learn.explore')" href="https://www.youtube.com/@TheRocketeer" target="_blank" />
                </v-card-actions>
            </v-card>

            <v-card class="learn-card">
                <v-img :src="nakkaImage" height="315" />

                <v-card-title class="pt-4">
                    {{ $t('learn.nakkaTitle') }}
                </v-card-title>

                <v-card-text>
                    <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                    <div style="text-align: justify" v-html="$t('learn.nakkaText')" />
                </v-card-text>
                <v-card-actions class="mt-auto">
                    <v-btn color="accent" :text="$t('learn.explore')" href="https://nakka-rocketry.net/" target="_blank" />
                    <v-btn color="accent" :text="$t('learn.youtube')" href="https://www.youtube.com/@richardnakka7434" target="_blank" />
                </v-card-actions>
            </v-card>

            <v-card class="learn-card">
                <v-img :src="zephyrImage" height="315" cover position="center 35%" />

                <v-card-title class="pt-4">
                    {{ $t('learn.openSkyTitle') }}
                </v-card-title>

                <v-card-text>
                    <!-- eslint-disable-next-line vue/no-v-html -- translated text written by METEOR -->
                    <div style="text-align: justify" v-html="$t('learn.openSkyText')" />
                </v-card-text>
                <v-card-actions class="mt-auto">
                    <v-btn color="accent" :text="$t('learn.explore')" href="https://astro-modelisme.open-sky.fr/" target="_blank" />
                </v-card-actions>
            </v-card>
        </div>
    </div>
</template>

<script>

import nakka from '@/assets/nakka.png'
import zephyr from '@/assets/zephyr-vol15-ascension.jpg'

export default {
    name: 'LearnRocketry',
    data() {
        return {
            nakkaImage: nakka,
            zephyrImage: zephyr,
        }
    }
}
</script>

<style scoped>
    .learn-head {
        margin-bottom: 28px;
    }
    .learn-head h1 {
        font-size: clamp(1.8rem, 1.3rem + 1.8vw, 2.6rem);
        line-height: 1.15;
        color: #0F172A;
    }
    .learn-head p {
        margin-top: 8px;
        color: rgba(15, 23, 42, .65);
    }
    .learn-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 20px;
    }
    @media (max-width: 599px) {
        .learn-grid {
            grid-template-columns: 1fr;
        }
    }
    .learn-card {
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }
    .learn-card iframe {
        display: block;
    }
    .learn-card :deep(.v-card-text) {
        line-height: 1.6;
        color: rgba(15, 23, 42, .75);
    }
</style>
