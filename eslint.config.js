import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import pluginCypress from 'eslint-plugin-cypress'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
    {
        ignores: ['dist/', 'cypress/screenshots/', 'cypress/videos/', 'cypress/downloads/', 'docker-claude-code/cypress.config.js']
    },
    js.configs.recommended,
    ...pluginVue.configs['flat/essential'],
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
