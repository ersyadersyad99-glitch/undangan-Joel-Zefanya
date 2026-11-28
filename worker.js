const GUESTS_KV_KEY = 'joel_zefanya_guests_v1';
const WISHES_KV_KEY = 'joel_zefanya_wishes_v1';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

function normalizeNameKey(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function sanitizeGuest(item, index = 0) {
  const name = String(item?.name || '').trim();
  if (!name) return null;
  return {
    id: String(item?.id || `g-${Date.now()}-${index}`),
    name,
    phone: String(item?.phone || '').trim(),
    sent: Boolean(item?.sent),
    sentAt: item?.sentAt ? String(item.sentAt) : '',
  };
}

function mergeGuestLists(cloudList, incomingList) {
  const map = new Map();

  for (let i = 0; i < cloudList.length; i += 1) {
    const g = sanitizeGuest(cloudList[i], i);
    if (!g) continue;
    map.set(normalizeNameKey(g.name), g);
  }

  for (let i = 0; i < incomingList.length; i += 1) {
    const g = sanitizeGuest(incomingList[i], i);
    if (!g) continue;
    const key = normalizeNameKey(g.name);
    const existing = map.get(key);
    if (existing) {
      map.set(key, {
        ...existing,
        phone: g.phone || existing.phone,
        sent: Boolean(existing.sent || g.sent),
        sentAt: g.sentAt || existing.sentAt,
      });
    } else {
      map.set(key, g);
    }
  }

  return Array.from(map.values());
}

async function handleGuests(request, env) {
  if (!env?.WEDDING_KV) {
    return jsonResponse({ synced: false, reason: 'kv_not_bound', guests: null });
  }

  if (request.method === 'GET') {
    try {
      const raw = await env.WEDDING_KV.get(GUESTS_KV_KEY);
      if (!raw) {
        return jsonResponse({ synced: true, guests: [], updatedAt: null });
      }
      const parsed = JSON.parse(raw);
      const guests = Array.isArray(parsed?.guests)
        ? parsed.guests
        : Array.isArray(parsed)
        ? parsed
        : [];
      return jsonResponse({
        synced: true,
        guests,
        updatedAt: parsed?.updatedAt || null,
      });
    } catch (err) {
      return jsonResponse(
        { synced: false, reason: 'kv_read_error', error: err?.message || 'Read error' },
        500
      );
    }
  }

  if (request.method === 'POST') {
    try {
      const body = await request.json();
      const mode = body?.mode === 'replace' ? 'replace' : 'merge';
      const incomingRaw = Array.isArray(body?.guests) ? body.guests : [];
      const incoming = incomingRaw.map((g, i) => sanitizeGuest(g, i)).filter(Boolean);

      let finalGuests = incoming;
      if (mode === 'merge') {
        const existingRaw = await env.WEDDING_KV.get(GUESTS_KV_KEY);
        let existingGuests = [];
        if (existingRaw) {
          try {
            const parsed = JSON.parse(existingRaw);
            existingGuests = Array.isArray(parsed?.guests)
              ? parsed.guests
              : Array.isArray(parsed)
              ? parsed
              : [];
          } catch {
            existingGuests = [];
          }
        }
        finalGuests = mergeGuestLists(existingGuests, incoming);
      } else {
        finalGuests = mergeGuestLists([], incoming);
      }

      const payload = {
        guests: finalGuests,
        updatedAt: new Date().toISOString(),
      };

      await env.WEDDING_KV.put(GUESTS_KV_KEY, JSON.stringify(payload));
      return jsonResponse({
        synced: true,
        guests: finalGuests,
        updatedAt: payload.updatedAt,
      });
    } catch (err) {
      return jsonResponse(
        { synced: false, reason: 'kv_write_error', error: err?.message || 'Write error' },
        500
      );
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

async function handleWishes(request, env) {
  if (!env?.WEDDING_KV) {
    return jsonResponse({ synced: false, reason: 'kv_not_bound', wishes: null });
  }

  if (request.method === 'GET') {
    try {
      const raw = await env.WEDDING_KV.get(WISHES_KV_KEY);
      if (!raw) {
        return jsonResponse({ synced: true, wishes: [] });
      }
      const parsed = JSON.parse(raw);
      const wishes = Array.isArray(parsed?.wishes)
        ? parsed.wishes
        : Array.isArray(parsed)
        ? parsed
        : [];
      return jsonResponse({ synced: true, wishes });
    } catch (err) {
      return jsonResponse(
        { synced: false, reason: 'kv_read_error', error: err?.message || 'Read error' },
        500
      );
    }
  }

  if (request.method === 'POST') {
    try {
      const body = await request.json();
      const name = String(body?.name || '').trim().slice(0, 120);
      const message = String(body?.message || '').trim().slice(0, 1000);
      const attendance = ['Hadir', 'Masih Ragu', 'Tidak Hadir'].includes(body?.attendance)
        ? body.attendance
        : 'Hadir';
      const guests =
        attendance === 'Hadir' ? Math.max(1, Math.min(10, Number(body?.guests) || 1)) : 0;

      if (!name || !message) {
        return jsonResponse({ synced: false, error: 'Nama dan ucapan wajib diisi' }, 400);
      }

      const existingRaw = await env.WEDDING_KV.get(WISHES_KV_KEY);
      let existing = [];
      if (existingRaw) {
        try {
          const parsed = JSON.parse(existingRaw);
          existing = Array.isArray(parsed?.wishes)
            ? parsed.wishes
            : Array.isArray(parsed)
            ? parsed
            : [];
        } catch {
          existing = [];
        }
      }

      const entry = {
        id: String(body?.id || `wish-${Date.now()}`),
        name,
        attendance,
        guests,
        message,
        createdAt: body?.createdAt || new Date().toISOString(),
      };

      const nextWishes = [entry, ...existing.filter((w) => w?.id !== entry.id)].slice(0, 500);
      await env.WEDDING_KV.put(
        WISHES_KV_KEY,
        JSON.stringify({ wishes: nextWishes, updatedAt: new Date().toISOString() })
      );

      return jsonResponse({ synced: true, entry, wishes: nextWishes });
    } catch (err) {
      return jsonResponse(
        { synced: false, reason: 'kv_write_error', error: err?.message || 'Write error' },
        500
      );
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname === '/api/guests') {
      return handleGuests(request, env);
    }

    if (url.pathname === '/api/wishes') {
      return handleWishes(request, env);
    }

    if (env?.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};
