const properties = [];

export const listFallbackProperties = () => properties.map(property => ({ ...property }));

export const createFallbackProperty = (property) => {
  const saved = property.toObject ? property.toObject() : { ...property };
  properties.push(saved);
  return { ...saved };
};

export const findFallbackProperty = (id) => properties.find(property => property._id.toString() === id);

export const updateFallbackProperty = (id, updates) => {
  const index = properties.findIndex(property => property._id.toString() === id);
  if (index === -1) return null;
  properties[index] = {
    ...properties[index],
    ...updates,
    updatedAt: new Date()
  };
  return { ...properties[index] };
};

export const deleteFallbackProperty = (id) => {
  const index = properties.findIndex(property => property._id.toString() === id);
  if (index === -1) return null;
  return properties.splice(index, 1)[0];
};
