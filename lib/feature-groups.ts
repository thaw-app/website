export type Feature = { name: string; about: string; beta?: true };
export type FeatureGroup = { id: string; title: string; features: Feature[] };

const words = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase();

/** The groups with only the features that have every word of a search in them. */
export function findFeatures(groups: FeatureGroup[], query: string): FeatureGroup[] {
  const asked = words(query).split(/\s+/).filter(Boolean);
  if (asked.length === 0) return groups;
  return groups
    .map((group) => ({
      ...group,
      features: group.features.filter((feature) => {
        const text = words(`${feature.name} ${feature.about} ${group.title}`);
        return asked.every((word) => text.includes(word));
      }),
    }))
    .filter((group) => group.features.length > 0);
}
