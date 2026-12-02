export interface ComparisonOption {
  id: string;
  label: string;
  swatch?: string;
}

export interface ComparisonGroup {
  id: string;
  label: string;
  default: string;
  presentation?: 'button' | 'color' | 'type' | 'layout';
  options: readonly ComparisonOption[];
}

export interface ComparisonPage {
  id: string;
  label: string;
  url: string;
}

export interface PlaygroundConfig {
  pages: readonly ComparisonPage[];
  groups: readonly ComparisonGroup[];
}

export type Design = Record<string, string>;

export function getDefaults(groups: readonly ComparisonGroup[]): Design {
  return Object.fromEntries(groups.map(group => [group.id, group.default]));
}

export function parseDesign(params: URLSearchParams, groups: readonly ComparisonGroup[]): Design {
  return Object.fromEntries(groups.map(group => {
    const value = params.get(group.id);
    return [group.id, group.options.some(option => option.id === value) ? value! : group.default];
  }));
}

export function designParams(design: Design): URLSearchParams {
  return new URLSearchParams(design);
}

// Fail at setup rather than rendering broken controls or ambiguous share URLs.
export function validateConfig(config: PlaygroundConfig) {
  if (!config.pages.length) throw new Error('At least one preview page is required');
  const ids = new Set<string>();
  for (const group of config.groups) {
    if (!/^[a-z][a-z0-9-]*$/.test(group.id) || ['page', 'device'].includes(group.id) || ids.has(group.id)) {
      throw new Error(`Invalid or duplicate comparison group: ${group.id}`);
    }
    ids.add(group.id);
    const options = new Set(group.options.map(option => option.id));
    if (options.size !== group.options.length || !options.has(group.default)) {
      throw new Error(`Invalid options or default: ${group.id}`);
    }
  }
  const pageIds = new Set<string>();
  for (const page of config.pages) {
    if (!page.id || pageIds.has(page.id)) throw new Error(`Invalid or duplicate page: ${page.id}`);
    pageIds.add(page.id);
  }
}
