<template>
    <v-bottom-sheet v-model="sheet" v-if="hasNews">
        <template v-slot:activator>
            <v-badge
                color="accent"
                class="mx-3 align-self-center news-bell"
                :content="newNews.length"
                v-show="newNews.length > 0"
            >
                <v-icon
                    id="newsMeteorBtn"
                    size="large"
                    @click="sheet = true"
                >
                    mdi-bell-ring-outline
                </v-icon>
            </v-badge>
            <v-icon
                v-show="newNews.length==0"
                id="newsMeteorBtn2"
                class="mx-3 align-self-center news-bell"
                size="large"
                @click="sheet = true"
            >
                mdi-bell-ring-outline
            </v-icon>
        </template>

        <v-sheet class="news-sheet" theme="light">
            <div class="text-center"><span class="meteor-eyebrow">{{ $t('news.releaseNotes') }}</span></div>
            <h2 align="center" id="bottomPageNews" class="mb-6">
                {{ $t('news.whatsNew') }}
            </h2>
            <news-content :notReadNewsIds="newNews"/>
        </v-sheet>
    </v-bottom-sheet>
</template>

<script>
import { getNewNewsIds, markNewsAsRead, news } from '../../modules/news.mjs'
import NewsContent from './NewsContent.vue'

export default {
    name: 'meteor-news',
    components: { NewsContent },
    data() {
        return {
            sheet: false,
            hasNews: news.length > 0,
            newNews: getNewNewsIds()
        }
    },
    methods: {
        closeNews() {
            markNewsAsRead(this.newNews)
            this.newNews = []
            this.sheet = false
        }
    },
    watch: {
        sheet(newValue) {
            if (!newValue) {
                this.closeNews()
            }
        }
    }
}
</script>

<style scoped>
    .news-bell {
        cursor: pointer;
    }
    .news-sheet {
        border-radius: 20px 20px 0 0 !important;
        padding: 28px 20px 12px;
        max-height: 80vh;
        overflow-y: auto;
    }
</style>
