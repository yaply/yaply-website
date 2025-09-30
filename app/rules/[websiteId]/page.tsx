"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { Header } from "@/components/Header";

const fetchRules = async (websiteId: string) => {
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/settings/rules/fetch`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ website_id: websiteId }),
            credentials: "include",
        }
    );
    if (!res.ok) throw new Error("Failed to fetch rules");
    const data = await res.json();
    return data.website_rules as string;
};

export default function RulesPage() {
    const { websiteId } = useParams<{ websiteId: string }>();
    const [rules, setRules] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!websiteId) return;
        fetchRules(websiteId)
            .then(setRules)
            .catch(() => setError("Could not load rules."));
    }, [websiteId]);

    return (
        <>
        <Suspense fallback={<div>Loading...</div>}>
            <Header />
        </Suspense>
        <div className="max-w-2xl mx-auto p-4">
            <div className="mb-4 text-sm text-gray-600">
                These rules are provided by <b>{websiteId}</b> and are not affiliated with Yaply itself.
                If you deem these rules inappropriate, please contact us via the contact page.
            </div>
            {error && <div className="text-red-500">{error}</div>}
            {rules ? (
                <MarkdownRenderer content={rules} />
            ) : !error ? (
                <div>Loading...</div>
            ) : null}
        </div>

        </>
    );
}