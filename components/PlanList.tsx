"use client";

import { useEffect, useState, useMemo } from "react";
import { PlanCard } from "./PlanCard";
import { FilterInput } from "./FilterInput";
import { Loader2, FolderOpen } from "lucide-react";

interface Plan {
  name: string;
  mtime: string;
  size: number;
}

export function PlanList() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPlans() {
      try {
        const response = await fetch("/api/plans");
        if (!response.ok) throw new Error("Failed to fetch plans");
        const data = await response.json();
        setPlans(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load plans");
      } finally {
        setLoading(false);
      }
    }
    fetchPlans();
  }, []);

  const filteredPlans = useMemo(
    () => plans.filter((plan) =>
      plan.name.toLowerCase().includes(filter.toLowerCase())
    ),
    [plans, filter]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 max-w-sm">
          <FilterInput value={filter} onChange={setFilter} />
        </div>
        <p className="text-sm text-muted-foreground">
          {filteredPlans.length} of {plans.length} plans
        </p>
      </div>

      {filteredPlans.length === 0 ? (
        <div className="text-center py-20">
          <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            {plans.length === 0
              ? "No plans found in ~/.claude/plans/"
              : "No plans match your filter"}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPlans.map((plan) => (
            <PlanCard key={plan.name} {...plan} />
          ))}
        </div>
      )}
    </div>
  );
}
