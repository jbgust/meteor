import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import pluginCypress from 'eslint-plugin-cypress'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
    {
        ignores: ['dist/', 'cypress/screenshots/', 'cypress/videos/', 'cypress/downloads/']
    },
    js.configs.recommended,
    ...pluginVue.configs['flat/recommended'],
    {
        files: ['**/*.{js,mjs,vue}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.browser
        },
        plugins: {
            '@stylistic': stylistic
        },
        rules: {
            // Vuetify data table slots are named like `item.name`
            'vue/valid-v-slot': ['error', { allowModifiers: true }],
            // Motor forms share one reactive object owned by the parent (SolidRocketMotor): children bind
            // v-model to its fields. Reassigning the prop itself stays forbidden.
            'vue/no-mutating-props': ['error', { shallowOnly: true }],
            'vue/html-indent': ['error', 4],
            // Layout of the templates: attributes stay on the line of their element and short contents stay inline,
            // as in the rest of the code. These rules would rewrite every template without making it clearer.
            'vue/max-attributes-per-line': 'off',
            'vue/first-attribute-linebreak': 'off',
            'vue/html-closing-bracket-newline': 'off',
            'vue/singleline-html-element-content-newline': 'off',
            'vue/multiline-html-element-content-newline': 'off',
            // v-html only displays texts written by METEOR (translations, news), never user data: each use is
            // allowed one by one, with the reason, by an eslint-disable comment.
            'vue/no-v-html': 'error',
            '@stylistic/indent': ['error', 4],
            '@stylistic/space-before-function-paren': ['error', {
                anonymous: 'never',
                named: 'never',
                asyncArrow: 'always'
            }]
        }
    },
    {
        files: ['vite.config.js', 'eslint.config.js', 'cypress.config.js'],
        languageOptions: {
            globals: globals.node
        }
    },
    {
        files: ['cypress/**/*.js'],
        ...pluginCypress.configs.recommended,
        rules: {
            ...pluginCypress.configs.recommended.rules,
            'cypress/no-assigning-return-values': 'error',
            'cypress/no-unnecessary-waiting': 'error',
            'cypress/assertion-before-screenshot': 'warn',
            'cypress/no-force': 'warn',
            'cypress/no-async-tests': 'error',
            'cypress/no-pause': 'error'
        }
    }
]
