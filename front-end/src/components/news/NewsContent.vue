<template>
    <div class="news-timeline">
        <!-- eslint-disable-next-line vue/no-v-html -- news written by METEOR (modules/news.mjs) -->
        <div v-for="item in newsToDisplay" :key="item.id" :class="['news-item', ...newsClass(item.id)]" v-html="item.html[$i18n.locale] || item.html.en" />
    </div>
</template>
<script>
import { news } from '../../modules/news.mjs'
export default {
    name: 'NewsContent',
    props: {
        notReadNewsIds: { type: Array, default: () => [] }
    },
    data() {
        return {
            newsToDisplay: news.sort((a, b) => b.id - a.id)
        }
    },
    methods: {
        newsClass(newsId) {
            if (this.notReadNewsIds && this.notReadNewsIds.length > 0) {
                return this.notReadNewsIds.indexOf(newsId) >= 0
                    ? ['unreadNews'] : []
            }
            return []
        }
    }
}
</script>

<style scoped>
    .news-timeline {
        max-width: 720px;
        margin: 0 auto;
        text-align: left;
    }
    .news-item :deep(> ul) {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    .news-item :deep(> ul > li) {
        position: relative;
        padding: 0 0 22px 28px;
        border-left: 2px solid rgba(54, 81, 212, .18);
        margin-left: 6px;
    }
    .news-item:last-child :deep(> ul > li) {
        border-left-color: transparent;
    }
    .news-item :deep(> ul > li::before) {
        content: '';
        position: absolute;
        left: -8px;
        top: 2px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #fff;
        border: 3px solid rgb(var(--v-theme-primary));
    }
    .news-item :deep(> ul > li > b) {
        display: block;
        font-family: var(--v-font-heading);
        font-size: 1.05rem;
        margin-bottom: 6px;
    }
    .news-item :deep(ul ul) {
        padding-left: 18px;
        color: rgba(15, 23, 42, .75);
        line-height: 1.6;
    }
    .unreadNews :deep(> ul > li::before) {
        border-color: var(--meteor-accent);
        background: var(--meteor-accent);
    }
    .unreadNews :deep(> ul > li > b)::after {
        content: 'NEW';
        margin-left: 8px;
        padding: 1px 6px;
        border-radius: 6px;
        font-size: .65rem;
        vertical-align: middle;
        color: #fff;
        background: var(--meteor-accent);
    }
</style>
