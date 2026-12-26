import type { Media } from "@/types";

// Some pictures wait for a yes from the people in them or the client. They stay out unless SHOW_PENDING=1 is set when the
// site is built, as it is for the private preview. After a yes, remove needsPermission in lib/data.
export const allowed = (m: Media) => !m.needsPermission || process.env.SHOW_PENDING === "1";
