const KV_KEY = 'joel_zefanya_guests_v1';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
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

export async function onRequestGet({ env }) {
  if (!env?.WEDDING_KV) {
    return jsonResponse({
      synced: false,
      reason: 'kv_not_bound',
      guests: null,
    });
  }

  try {
    const raw = await env.WEDDING_KV.get(KV_KEY);
    if (!raw) {
      return jsonResponse({
        synced: true,
        guests: [],
        updatedAt: null,
      });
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
      {
        synced: false,
        reason: 'kv_read_error',
        error: err?.message || 'Failed to read KV',
      },
      500
    );
  }
}

export async function onRequestPost({ request, env }) {
  if (!env?.WEDDING_KV) {
    return jsonResponse({
      synced: false,
      reason: 'kv_not_bound',
      guests: null,
    });
  }

  try {
    const body = await request.json();
    const mode = body?.mode === 'replace' ? 'replace' : 'merge';
    const incomingRaw = Array.isArray(body?.guests) ? body.guests : [];
    const incoming = incomingRaw.map((g, i) => sanitizeGuest(g, i)).filter(Boolean);

    let finalGuests = incoming;

    if (mode === 'merge') {
      const existingRaw = await env.WEDDING_KV.get(KV_KEY);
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
      // Deduplicate even on replace
      finalGuests = mergeGuestLists([], incoming);
    }

    const payload = {
      guests: finalGuests,
      updatedAt: new Date().toISOString(),
    };

    await env.WEDDING_KV.put(KV_KEY, JSON.stringify(payload));

    return jsonResponse({
      synced: true,
      guests: finalGuests,
      updatedAt: payload.updatedAt,
    });
  } catch (err) {
    return jsonResponse(
      {
        synced: false,
        reason: 'kv_write_error',
        error: err?.message || 'Failed to write KV',
      },
      500
    );
  }
}
