export const getKidRoomName = kid => kid?.classroom || kid?.room_name || 'Unassigned';

export const getKidPhoto = kid => kid?.photo_url || kid?.avatar_url || kid?.photo;

export const getParentPhoto = parent =>
  parent?.photo_url || parent?.avatar_url || parent?.photo;

export const getAdminParentsFromKids = kids => {
  const parentMap = new Map();

  kids.forEach(kid => {
    (kid?.guardians || []).forEach(guardian => {
      const key = guardian.email || guardian.id || guardian.name;
      const existing = parentMap.get(key);
      const nextKid = {
        id: kid.id,
        name: kid.name,
        classroom: getKidRoomName(kid),
      };

      parentMap.set(key, {
        id: key,
        name: guardian.name || 'Parent',
        email: guardian.email || '',
        phone: guardian.phone || '',
        relation: guardian.relation || 'Parent',
        photo_url: getParentPhoto(guardian),
        emergency_contact: guardian.emergency_contact || kid?.emergency_contact || {
          name: '',
          phone: '',
        },
        authorized_pickups:
          guardian.authorized_pickups || kid?.authorized_pickups || [],
        kids: existing?.kids ? [...existing.kids, nextKid] : [nextKid],
      });
    });
  });

  return Array.from(parentMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
};

export const getAdminRoomsFromKids = kids =>
  Array.from(
    kids.reduce((map, kid) => {
      const room = getKidRoomName(kid);
      const current = map.get(room) || {
        id: room,
        name: room,
        kids: [],
      };
      current.kids.push(kid);
      map.set(room, current);
      return map;
    }, new Map()).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));
