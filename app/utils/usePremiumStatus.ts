"use client";

import { useEffect, useState } from "react";
import { hasActivePremiumSubscription } from "./premium";
import { createClient, hasSupabaseConfig } from "./supabase/client";

export function usePremiumStatus() {
const configured = hasSupabaseConfig();
const [isPremium, setIsPremium] = useState(false);
const [isPremiumLoading, setIsPremiumLoading] = useState(configured);

useEffect(() => {
if (!configured) return;

let isMounted = true;
let request = 0;
let currentUserId: string | null = null;
const supabase = createClient();

const refreshStatus = async (userId: string) => {
const currentRequest = ++request;

try {
const active = await hasActivePremiumSubscription(userId);
if (!isMounted || currentRequest !== request) return;
setIsPremium(active);
setIsPremiumLoading(false);
} catch (error) {
if (!isMounted || currentRequest !== request) return;
console.error("Could not load the user's subscription status.", error);
setIsPremium(false);
setIsPremiumLoading(false);
}
};

const handlePremiumUpdated = () => {
if (currentUserId) void refreshStatus(currentUserId);
};

const {
data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
if (!isMounted) return;

const nextUserId = session?.user.id ?? null;
const userChanged = currentUserId !== nextUserId;
currentUserId = nextUserId;
request += 1;
if (userChanged) {
setIsPremium(false);
setIsPremiumLoading(Boolean(nextUserId));
}
if (!currentUserId) {
setIsPremium(false);
setIsPremiumLoading(false);
return;
}

const userId = currentUserId;
window.setTimeout(() => {
if (isMounted && currentUserId === userId) void refreshStatus(userId);
}, 0);
});

window.addEventListener("premium-updated", handlePremiumUpdated);

return () => {
isMounted = false;
request += 1;
window.removeEventListener("premium-updated", handlePremiumUpdated);
subscription.unsubscribe();
};
}, [configured]);

return { isPremium, isPremiumLoading };
}
