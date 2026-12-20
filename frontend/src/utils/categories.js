/** Ids of a category and all of its descendants, so a parent filter includes its children. */
export const categoryWithDescendants = (categories, rootId) => {
  const ids = new Set([rootId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const category of categories) {
      if (category.parentId && ids.has(category.parentId) && !ids.has(category.id)) {
        ids.add(category.id);
        grew = true;
      }
    }
  }
  return ids;
};

/** Flat list ordered parent-first with a depth, for an indented select. */
export const toCategoryOptions = (categories) => {
  const byParent = new Map();
  for (const category of categories) {
    const key = category.parentId ?? null;
    byParent.set(key, [...(byParent.get(key) ?? []), category]);
  }
  const walk = (parentId, depth) =>
    (byParent.get(parentId) ?? []).flatMap((category) => [
      { id: category.id, name: category.name, depth },
      ...walk(category.id, depth + 1),
    ]);
  return walk(null, 0);
};
