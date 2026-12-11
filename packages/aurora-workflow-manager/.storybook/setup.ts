/**
 * What the add-on's components need to render in a Storybook, as the app gives
 * it to them: the add-on's settings in the registry, and its English
 * translations. The Aurora app's Storybook imports this module once, in its
 * preview.
 */
import config from '@plone/registry';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import installSettings from '../config/settings';
import common from '../locales/en/common.json';

installSettings(config);

i18next.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common'],
  resources: { en: { common } },
  interpolation: { escapeValue: false },
  initAsync: false,
});
