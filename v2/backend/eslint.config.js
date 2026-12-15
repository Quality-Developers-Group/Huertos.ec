import js from '@eslint/js'
import globals from 'globals'
import sonarjs from 'eslint-plugin-sonarjs'
import { defineConfig, globalIgnores } from 'eslint/config'

// Perfil de mantenibilidad del backend (HUC-004): reglas recomendadas de ESLint y SonarJS,
// el mismo análisis que se usó en el refactor M3-02. El CI falla con cualquier aviso.
export default defineConfig([
  globalIgnores(['node_modules', 'storage']),
  {
    files: ['src/**/*.js'],
    extends: [js.configs.recommended, sonarjs.configs.recommended],
    languageOptions: { globals: globals.node },
  },
])
