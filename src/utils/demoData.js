const demoKids = {
  parent: [
    {
      id: 101,
      name: 'Ryan',
      classroom: 'Blue Room',
      photo_url:
        'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=600&q=80',
      guardians: [
        {
          id: 'ryan-parent-1',
          name: 'Daniel Cohen',
          relation: 'Parent',
          phone: '(555) 342-1188',
          email: 'daniel.cohen@example.com',
          photo_url:
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
        },
        {
          id: 'ryan-parent-2',
          name: 'Leah Cohen',
          relation: 'Parent',
          phone: '(555) 482-9031',
          email: 'leah.cohen@example.com',
          photo_url:
            'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
        },
      ],
      emergency_contact: {
        name: 'Rachel Cohen',
        phone: '(555) 205-9441',
      },
      authorized_pickups: [
        {name: 'Rachel Cohen', phone: '(555) 205-9441'},
        {name: 'Miriam Levi', phone: '(555) 781-3206'},
      ],
    },
    {
      id: 102,
      name: 'Mia',
      classroom: 'Sun Room',
      photo_url:
        'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=600&q=80',
    },
  ],
  teacher: [
    {
      id: 101,
      name: 'Ryan',
      classroom: 'Blue Room',
      photo_url:
        'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=600&q=80',
      guardians: [
        {
          id: 'ryan-parent-1',
          name: 'Daniel Cohen',
          relation: 'Parent',
          phone: '(555) 342-1188',
          email: 'daniel.cohen@example.com',
          photo_url:
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
        },
        {
          id: 'ryan-parent-2',
          name: 'Leah Cohen',
          relation: 'Parent',
          phone: '(555) 482-9031',
          email: 'leah.cohen@example.com',
          photo_url:
            'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
        },
      ],
      emergency_contact: {
        name: 'Rachel Cohen',
        phone: '(555) 205-9441',
      },
      authorized_pickups: [
        {name: 'Rachel Cohen', phone: '(555) 205-9441'},
        {name: 'Miriam Levi', phone: '(555) 781-3206'},
      ],
    },
    {
      id: 102,
      name: 'Mia',
      classroom: 'Sun Room',
      photo_url:
        'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 103,
      name: 'Liam',
      classroom: 'Blue Room',
      photo_url:
        'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 105,
      name: 'Noah',
      classroom: 'Blue Room',
      photo_url:
        'https://images.unsplash.com/photo-1546015720-b8b30df5aa27?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 106,
      name: 'Sophia',
      classroom: 'Sun Room',
      photo_url:
        'https://images.unsplash.com/photo-1601412436009-d964bd02edbc?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 107,
      name: 'Ethan',
      classroom: 'Garden Room',
      photo_url:
        'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=80',
    },
  ],
  admin: [
    {
      id: 101,
      name: 'Ryan',
      classroom: 'Blue Room',
      photo_url:
        'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 102,
      name: 'Mia',
      classroom: 'Sun Room',
      photo_url:
        'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 103,
      name: 'Liam',
      classroom: 'Blue Room',
      photo_url:
        'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 104,
      name: 'Leah',
      classroom: 'Garden Room',
      photo_url:
        'https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 105,
      name: 'Noah',
      classroom: 'Blue Room',
      photo_url:
        'https://images.unsplash.com/photo-1546015720-b8b30df5aa27?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 106,
      name: 'Sophia',
      classroom: 'Sun Room',
      photo_url:
        'https://images.unsplash.com/photo-1601412436009-d964bd02edbc?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 107,
      name: 'Ethan',
      classroom: 'Garden Room',
      photo_url:
        'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=80',
    },
  ],
};

const demoCenters = [
  {
    id: 1,
    public_id: 'CTR-YELADIM',
    name: 'Yeladim Learning Center',
    slug: 'yeladim-learning-center',
    status: 'trial',
    membership_level: 'starter',
    license_status: 'trial',
    billing_email: 'admin@yeladim.test',
    phone: '(555) 120-2026',
    address: '123 Center Way',
  },
];

const baseActivities = {
  101: [
    {
      id: 1000,
      kid_id: 101,
      type: 'check_in',
      title: 'Check-In',
      description:
        'Ryan arrived at 8:45 AM with a big smile and was so excited to see his friends!',
      timestamp: '2024-05-14T08:45:00.000Z',
      file_url:
        'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=900&q=80',
      file_urls: [
        'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80',
      ],
    },
    {
      id: 1001,
      kid_id: 101,
      type: 'art',
      title: 'Art & Creativity',
      description:
        'Ryan enjoyed painting and made a beautiful rainbow! He was very creative today.',
      timestamp: '2024-05-14T10:15:00.000Z',
    },
    {
      id: 1002,
      kid_id: 101,
      type: 'lunch',
      title: 'Lunch Time',
      description:
        'Ryan had a healthy lunch and ate everything! He tried broccoli and liked it too.',
      timestamp: '2024-05-14T12:30:00.000Z',
      file_url:
        'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 1006,
      kid_id: 101,
      type: 'nap',
      title: 'Nap Time',
      description: 'Ryan had a good nap and is all rested up for more fun!',
      timestamp: '2024-05-14T14:00:00.000Z',
    },
    {
      id: 1007,
      kid_id: 101,
      type: 'play',
      title: 'Play Time',
      description:
        'Ryan loved building tall towers with blocks and playing with his friends in the play area.',
      timestamp: '2024-05-14T15:30:00.000Z',
      file_url:
        'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80',
    },
  ],
  102: [
    {
      id: 1003,
      kid_id: 102,
      type: 'check_in',
      title: 'Check-In',
      description: 'Mia came in smiling and waved to everyone in the Sun Room.',
      timestamp: '2024-05-14T08:55:00.000Z',
    },
  ],
  103: [
    {
      id: 1004,
      kid_id: 103,
      type: 'potty',
      title: 'Potty success',
      description: 'Asked independently and was very proud.',
      timestamp: '2026-02-04T15:05:00.000Z',
    },
  ],
  104: [
    {
      id: 1005,
      kid_id: 104,
      type: 'diaper',
      title: 'Diaper change',
      description: 'Fresh change and ready to play.',
      timestamp: '2026-02-06T13:10:00.000Z',
    },
  ],
};

const baseMessages = {
  101: [
    {
      id: 2001,
      kid_id: 101,
      sender_id: 2,
      body: 'Ryan had a calm morning and joined circle time right away.',
      created_at: '2026-02-03T13:00:00.000Z',
      delivery_status: 'read',
      read_at: '2026-02-03T13:03:00.000Z',
    },
    {
      id: 2002,
      kid_id: 101,
      sender_id: 1,
      body: 'Thank you. He was excited this morning.',
      created_at: '2026-02-03T13:08:00.000Z',
      delivery_status: 'read',
      read_at: '2026-02-03T13:09:00.000Z',
    },
  ],
  102: [
    {
      id: 2003,
      kid_id: 102,
      sender_id: 2,
      body: 'Mia loved art time and asked to paint again after lunch.',
      created_at: '2026-02-05T15:20:00.000Z',
      delivery_status: 'delivered',
    },
  ],
  103: [],
  104: [],
};

const demoUsers = {
  parent: {
    token: 'demo-parent-token',
    role: 'parent',
    user: {
      id: 1,
      name: 'Demo Parent',
      email: 'parent',
      role: 'parent',
    },
    kids: demoKids.parent,
    centers: demoCenters,
  },
  teacher: {
    token: 'demo-teacher-token',
    role: 'teacher',
    roles: ['parent', 'teacher'],
    user: {
      id: 2,
      name: 'Demo Teacher Mother',
      email: 'teacher',
      role: 'teacher',
      roles: ['parent', 'teacher'],
    },
    kids: demoKids.teacher,
    centers: demoCenters,
  },
  admin: {
    token: 'demo-admin-token',
    role: 'admin',
    roles: ['parent', 'teacher', 'admin'],
    user: {
      id: 3,
      name: 'Demo Admin',
      email: 'admin',
      role: 'admin',
      roles: ['parent', 'teacher', 'admin'],
    },
    kids: demoKids.admin,
    centers: demoCenters,
  },
};

let nextActivityId = 5000;
let nextMessageId = 8000;
let demoStore = createDemoStore();

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createDemoStore() {
  return {
    activities: clone(baseActivities),
    messages: clone(baseMessages),
  };
}

export const isDemoLogin = credentials =>
  ['parent', 'teacher', 'admin'].includes(
    String(credentials?.email || '').trim().toLowerCase(),
  ) && String(credentials?.password || '') === 'demo';

export const getDemoSession = credentials => {
  const key = String(credentials?.email || '').trim().toLowerCase();
  const session = demoUsers[key];
  return session ? clone(session) : null;
};

export const isDemoToken = token => String(token || '').startsWith('demo-');

export const getDemoKids = token => {
  if (token === demoUsers.parent.token) {
    return clone(demoKids.parent);
  }

  if (token === demoUsers.teacher.token) {
    return clone(demoKids.teacher);
  }

  if (token === demoUsers.admin.token) {
    return clone(demoKids.admin);
  }

  return [];
};

export const getDemoCenters = () => clone(demoCenters);

export const getDemoActivities = ({kidId, page = 1, perPage = 15}) => {
  const all = clone(demoStore.activities[kidId] || []).sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
  );
  const start = (page - 1) * perPage;
  const items = all.slice(start, start + perPage);
  return {
    items,
    has_more: start + perPage < all.length,
  };
};

export const addDemoActivity = ({
  kid_id,
  kid_ids,
  type,
  description,
  timestamp,
  occurred_at,
  file_url,
  file_urls,
}) => {
  if (Array.isArray(kid_ids) && kid_ids.length) {
    return kid_ids.map(id =>
      addDemoActivity({kid_id: id, type, description, file_url, file_urls}),
    );
  }

  const titleMap = {
    lunch: 'Lunch logged',
    snack: 'Snack logged',
    nap_start: 'Nap started',
    nap_end: 'Nap ended',
    diaper: 'Diaper change',
    potty: 'Potty update',
  };

  const item = {
    id: nextActivityId++,
    kid_id,
    type,
    title: titleMap[type] || 'Activity update',
    description: description || '',
    timestamp: timestamp || occurred_at || new Date().toISOString(),
    file_url: file_url || undefined,
    file_urls: file_urls?.length ? file_urls : undefined,
  };

  demoStore.activities[kid_id] = [item, ...(demoStore.activities[kid_id] || [])];
  return clone(item);
};

export const getDemoMessages = kidId => clone(demoStore.messages[kidId] || []);

export const getDemoSettings = () => ({
  show_read_receipts: true,
});

export const addDemoMessage = ({kid_id, body, sender_id, reply_to, reply_to_id}) => {
  const item = {
    id: nextMessageId++,
    kid_id,
    sender_id,
    body,
    created_at: new Date().toISOString(),
    is_mine: true,
    delivery_status: 'delivered',
    reply_to: reply_to ||
      (reply_to_id
        ? demoStore.messages[kid_id]?.find(
            message => String(message.id) === String(reply_to_id),
          )
        : undefined),
  };
  demoStore.messages[kid_id] = [...(demoStore.messages[kid_id] || []), item];
  return clone(item);
};

export const resetDemoStore = () => {
  demoStore = createDemoStore();
};
