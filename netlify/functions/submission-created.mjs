/**
 * Netlify runs this on every verified form submission (the function's name is
 * the trigger). For the `pro-waitlist` form (InstaLanding PRO, see
 * src/components/ProDoor.tsx) it copies the address into Resend, labelled as
 * PRO, so a broadcast can target the PRO waitlist:
 *
 *   pro_waitlist = "yes"                     (contact property; default "no")
 *   pro_source   = "<from> · <template>"     (where they signed up, e.g. "pop-pages · pages")
 *
 * The contact is also added to IL_users, the list every broadcast goes to.
 * Someone already in Resend keeps their subscription state and just gains
 * the labels. Other forms (new-drops, sponsor, …) are left alone.
 *
 * Needs RESEND_API_KEY in the Netlify site's environment (send-to-desk uses
 * the same one). Without it this logs and does nothing; the sign-up itself is
 * still saved in Netlify Forms either way.
 */
const IL_USERS = "12e09f36-4b12-4638-abe2-c34dbc55058a";
const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
const clean = (v) => String(v ?? "").replace(/[^\w .·:/-]/g, "").slice(0, 80);

export const handler = async (event) => {
  let payload;
  try {
    payload = JSON.parse(event.body || "{}").payload ?? {};
  } catch {
    return { statusCode: 200, body: "skip: bad body" };
  }
  if (payload.form_name !== "pro-waitlist") return { statusCode: 200, body: "skip: not pro" };

  const data = payload.data ?? {};
  const email = String(data.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { statusCode: 200, body: "skip: no email" };

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log("[pro-waitlist] RESEND_API_KEY is not set; not labelled in Resend");
    return { statusCode: 200, body: "skip: no key" };
  }

  const properties = { pro_waitlist: "yes", pro_source: [clean(data.from), clean(data.template)].filter(Boolean).join(" · ") };
  const call = async (method, path, body) => {
    const r = await fetch(`https://api.resend.com${path}`, {
      method,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) console.log(`[pro-waitlist] ${method} ${path.replace(email, "<email>")} → ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.ok;
  };

  try {
    // Creates the contact, or returns the existing one unchanged
    await call("POST", "/contacts", { email, properties, segments: [{ id: IL_USERS }] });
    // So an existing contact gets the labels and the list too
    const enc = encodeURIComponent(email);
    await call("PATCH", `/contacts/${enc}`, { properties });
    await call("POST", `/contacts/${enc}/segments/${IL_USERS}`);
  } catch (e) {
    console.log("[pro-waitlist] Resend failed:", e?.message);
  }
  return { statusCode: 200, body: "ok" };
};
