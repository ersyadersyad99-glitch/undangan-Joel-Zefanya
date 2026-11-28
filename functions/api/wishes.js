const KV_KEY = 'joel_zefanya_wishes_v1';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestGet({ env }) {
  if (!env?.WEDDING_KV) {
    return jsonResponse({
      synced: false,
      reason: 'kv_not_bound',
      wishes: null,
    });
  }

  try {
    const raw = await env.WEDDING_KV.get(KV_KEY);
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

export async function onRequestPost({ request, env }) {
  if (!env?.WEDDING_KV) {
    return jsonResponse({
      synced: false,
      reason: 'kv_not_bound',
      wishes: null,
    });
  }

  try {
    const body = await request.json();
    const name = String(body?.name || '').trim().slice(0, 120);
    const message = String(body?.message || '').trim().slice(0, 1000);
    const attendance = ['Hadir', 'Masih Ragu', 'Tidak Hadir'].includes(body?.attendance)
      ? body.attendance
      : 'Hadir';
    const guests = attendance === 'Hadir' ? Math.max(1, Math.min(10, Number(body?.guests) || 1)) : 0;

    if (!name || !message) {
      return jsonResponse({ synced: false, error: 'Nama dan ucapan wajib diisi' }, 400);
    }

    const existingRaw = await env.WEDDING_KV.get(KV_KEY);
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
      KV_KEY,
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
