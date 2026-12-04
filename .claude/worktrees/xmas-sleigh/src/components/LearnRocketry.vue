<template>

    <div class="meteor-page">
        <div class="learn-head">
            <div class="meteor-eyebrow">Resources</div>
            <h1>Learn rocketry</h1>
            <p>Videos, articles and experiments from the amateur rocketry community.</p>
        </div>
        <div class="learn-grid">
        <v-card class="learn-card">
            <iframe width="100%" height="315" src="https://www.youtube.com/embed/r3zaIF-FGHU?si=8FfpwPefjiLq87wB" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

            <v-card-title class="pt-4">
                The Rocketeer
            </v-card-title>

            <v-card-text>
                <div style="text-align: justify;">
                    🚀 Welcome to The Rocketeer! 🚀<br />
                    I'm Chuck, a passionate hobbyist and Tripoli Level 2 rocketeer with a love for designing, building, and launching model rockets. On this channel, you'll find a mix of DIY rocket projects, including custom designs like my latest creation, the Avenger, tutorials, experiments, and thrilling launch footage.
                </div>
            </v-card-text>

            <v-card-actions class="mt-auto">
                <v-btn color="accent" text="Explore" href="https://www.youtube.com/@TheRocketeer"  target="_blank"></v-btn>
            </v-card-actions>
        </v-card>

        <v-card class="learn-card">
            <v-img :src="nakkaImage" height="315" />

            <v-card-title class="pt-4">
                Richard Nakka's Experimental Rocketry
            </v-card-title>

            <v-card-text>
                <div style="text-align: justify">
                    This web site is devoted to the exciting activity of Amateur Experimental Rocketry !<br/>
                    My goal in producing this web site is to share experiences, ideas and technical details of Amateur Experimental Rocketry with others around the world who have a similar interest. It is also my dream to help inspire a future generation of rocket engineers and scientists who will some day take us to Mars and beyond...
                </div>
            </v-card-text>
            <v-card-actions class="mt-auto">
                <v-btn color="accent" text="Explore" href="https://nakka-rocketry.net/" target="_blank"></v-btn>
                <v-btn color="accent" text="Youtube" href="https://www.youtube.com/@richardnakka7434" target="_blank"></v-btn>
            </v-card-actions>
        </v-card>
        </div>
    </div>
</template>

<script>

import nakka from '@/assets/nakka.png'

export default {
    name: 'learn-rocketry',
    data() {
        return {
            nakkaImage: nakka,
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
