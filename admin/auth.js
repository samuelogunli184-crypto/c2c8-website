/* Shared sign-in helpers. The real protection is Row Level Security in Supabase; these checks only decide what the browser shows. */
import * as mod from "../src/supabase.js";
export const supabase = mod.supabase ?? mod.default; // works with either a named or a default export

/* If your database uses different names for the owner check, change these three lines. */
const OWNER_RPC = "is_c2c8_owner";
const ROLE_COLUMN = "role";
const OWNER_VALUE = "owner";

const go = (p) => { location.replace(new URL(p, location.href)); return null; };

export async function isOwner(user) {
    const rpc = await supabase.rpc(OWNER_RPC);
    if (!rpc.error && typeof rpc.data === "boolean") return rpc.data;
    const { data, error } = await supabase.from("profiles").select(ROLE_COLUMN).eq("id", user.id).maybeSingle();
    return !error && data?.[ROLE_COLUMN] === OWNER_VALUE;
}

/* Returns the signed-in owner, or sends the visitor to the login page. */
export async function requireOwner() {
    const { data: { session } = {} } = await supabase.auth.getSession();
    if (!session) return go("login.html");
    if (!(await isOwner(session.user))) {
        await supabase.auth.signOut();
        return go("login.html?denied=1");
    }
    supabase.auth.onAuthStateChange((event) => { if (event === "SIGNED_OUT") go("login.html?expired=1"); });
    return session.user;
}

export async function signOut() {
    await supabase.auth.signOut();
    go("login.html");
}
