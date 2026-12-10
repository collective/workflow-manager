import type { Content } from '@plone/types';

export type RootLoader = () => Promise<{ content: Content }>;
