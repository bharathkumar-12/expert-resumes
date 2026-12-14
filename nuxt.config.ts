// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt'],

  // components/builder/FieldText.vue is used as <FieldText>, not <BuilderFieldText>.
  components: [{ path: '~/components', pathPrefix: false }],

  css: [
    // Self-hosted fonts: no request ever leaves for Google Fonts.
    '@fontsource-variable/inter',
    '@fontsource-variable/newsreader',
    // Roboto is what the PDF is typeset in, so the preview uses the same face.
    '@fontsource/roboto/400.css',
    '@fontsource/roboto/500.css',
    '@fontsource/roboto/400-italic.css',
    '~/assets/css/main.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Expert Resumes — build a resume that reads cleanly',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Build an ATS-friendly resume in your browser. Live preview, PDF download and a keyword check against the job you want. Your data never leaves your device.',
        },
        { name: 'theme-color', content: '#f6f6f3' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  // The builder reads localStorage, so it renders in the browser only.
  routeRules: {
    '/create-resume': { ssr: false },
    '/resume-preview': { redirect: '/create-resume' },
    '/resume-writing': { redirect: '/services' },
  },

  runtimeConfig: {
    public: {
      // Optional. When set, the contact form POSTs JSON here instead of saving
      // the message in the browser. It is a public URL by design: never put a
      // secret in it.
      contactEndpoint: '',
    },
  },

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
});
