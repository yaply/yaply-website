"use client";

import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Flag } from "lucide-react";

type Rule = {
  id: string;
  title: string;
  content: string;
};

const dummyRules: Rule[] = [
  {
    id: "rule-1",
    title: "No Toxicity",
    content: "Be respectful and avoid toxic behavior, including insults, harassment, or hate speech.",
  },
  {
    id: "rule-2",
    title: "Respect Others",
    content: "Treat all users with kindness and respect their opinions, even if you disagree.",
  },
  {
    id: "rule-3",
    title: "No Spam",
    content: "Do not post repetitive or irrelevant content. Keep discussions on-topic.",
  },
];

export default function RulesPage() {
  return (
    <>
      <Header setUserDataOutside={() => {}} />

      <main className="container mx-auto px-4 md:px-8 mt-14 max-w-6xl pb-6">
        <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
          {/* Header */}
          <div className="text-center mb-6">
            <h3 className="text-2xl font-semibold mb-2">Community Rules</h3>
            <p className="text-sm text-muted-foreground">Please follow these guidelines to keep our community safe and enjoyable.</p>
          </div>

          {/* Rules List */}
          {dummyRules.length > 0 ? (
            <div className="space-y-4">
              {dummyRules.map((rule, index) => (
                <Card key={rule.id} className="rounded-lg border bg-background shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-base mb-2">{rule.title}</h4>
                        <p className="text-sm text-muted-foreground">{rule.content}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="mt-6 py-10 border-dashed border-2 border-border rounded-md flex flex-col items-center justify-center text-center">
              <Flag className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-lg font-medium text-muted-foreground">No rules available.</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}