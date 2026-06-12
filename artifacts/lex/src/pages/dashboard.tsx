import { useGetDashboardStats, useGetRecentActivity, useGetRiskSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, FileText, AlertTriangle, Search, Activity, ShieldAlert, FolderSearch, ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: risk, isLoading: riskLoading } = useGetRiskSummary();

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-400">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Your firm's AI-assisted legal work at a glance.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/matters">
            <Button variant="outline" size="sm" className="gap-1.5 text-[13px]" data-testid="btn-view-matters">
              View Matters
            </Button>
          </Link>
          <Link href="/research">
            <Button size="sm" className="gap-1.5 text-[13px]" data-testid="btn-new-research">
              New Research
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Matters"
          value={stats?.activeMatters}
          icon={Briefcase}
          loading={statsLoading}
          sub={`${stats?.totalMatters ?? 0} total`}
        />
        <StatCard
          title="Docs Analyzed"
          value={stats?.documentsAnalyzed}
          icon={FileText}
          loading={statsLoading}
          sub={`of ${stats?.totalDocuments ?? 0} total`}
        />
        <StatCard
          title="Critical Risks"
          value={stats?.criticalFlags}
          icon={AlertTriangle}
          loading={statsLoading}
          sub={`${stats?.openRiskFlags ?? 0} open flags`}
          danger={!!stats?.criticalFlags && stats.criticalFlags > 0}
        />
        <StatCard
          title="DD Rooms"
          value={stats?.dueDiligenceRooms}
          icon={FolderSearch}
          loading={statsLoading}
          sub="active processes"
        />
      </div>

      {/* Activity + Risk */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Feed */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-muted-foreground" />
              Recent Activity
            </h2>
          </div>
          <Card className="border-border">
            <CardContent className="p-0">
              {activityLoading ? (
                <div className="p-5 space-y-4">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : activity && activity.length > 0 ? (
                <div className="divide-y divide-border">
                  {activity.slice(0, 7).map((item) => (
                    <div key={item.id} className="px-5 py-3.5 flex items-start gap-3.5 hover:bg-muted/40 transition-colors">
                      <div className="mt-0.5 shrink-0">
                        {item.type === 'risk_flagged' && <div className="w-2 h-2 rounded-full bg-destructive mt-1.5" />}
                        {item.type === 'document_analyzed' && <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5" />}
                        {item.type === 'research_completed' && <div className="w-2 h-2 rounded-full bg-violet-500 mt-1.5" />}
                        {(item.type === 'matter_created' || item.type === 'dd_updated') && <div className="w-2 h-2 rounded-full bg-muted-foreground/40 mt-1.5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] leading-snug text-foreground line-clamp-1">{item.description}</p>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-muted-foreground">
                          {item.matterName && <span className="font-medium">{item.matterName}</span>}
                          {item.matterName && (item.documentName || item.createdAt) && <span>·</span>}
                          {item.documentName && <span className="truncate max-w-[160px]">{item.documentName}</span>}
                          {item.documentName && item.createdAt && <span>·</span>}
                          {item.createdAt && <span>{new Date(item.createdAt).toLocaleDateString()}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center text-muted-foreground">
                  <Activity className="w-6 h-6 opacity-30 mx-auto mb-2" />
                  <p className="text-sm">No recent activity</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Risk Summary */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-muted-foreground" />
              Risk Summary
            </h2>
            <Link href="/risk-flags" className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-0.5 transition-colors">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <Card className="border-border">
            <CardContent className="p-5">
              {riskLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : risk ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center py-3 px-2 rounded-lg bg-red-50 border border-red-100">
                      <div className="text-xl font-semibold text-red-600">{risk.critical}</div>
                      <div className="text-[10px] font-medium text-red-500 uppercase tracking-wide mt-0.5">Critical</div>
                    </div>
                    <div className="text-center py-3 px-2 rounded-lg bg-amber-50 border border-amber-100">
                      <div className="text-xl font-semibold text-amber-600">{risk.warning}</div>
                      <div className="text-[10px] font-medium text-amber-500 uppercase tracking-wide mt-0.5">Warning</div>
                    </div>
                    <div className="text-center py-3 px-2 rounded-lg bg-blue-50 border border-blue-100">
                      <div className="text-xl font-semibold text-blue-600">{risk.info}</div>
                      <div className="text-[10px] font-medium text-blue-500 uppercase tracking-wide mt-0.5">Info</div>
                    </div>
                  </div>

                  {risk.byType && risk.byType.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">By Category</div>
                      {risk.byType.map((type) => {
                        const total = risk.critical + risk.warning + risk.info;
                        const pct = total > 0 ? Math.round((type.count / total) * 100) : 0;
                        return (
                          <div key={type.type} className="flex items-center gap-3">
                            <span className="text-[12px] capitalize text-muted-foreground w-20 shrink-0">{type.type}</span>
                            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-foreground/70 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-[12px] font-medium tabular-nums w-4 text-right">{type.count}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  loading,
  sub,
  danger,
}: {
  title: string;
  value?: number;
  icon: any;
  loading: boolean;
  sub?: string;
  danger?: boolean;
}) {
  return (
    <Card className="border-border">
      <CardContent className="p-5">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-7 w-12" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] font-medium text-muted-foreground">{title}</span>
              <Icon className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <div className={`text-2xl font-semibold tracking-tight tabular-nums ${danger ? 'text-destructive' : 'text-foreground'}`}>
              {value !== undefined ? value.toLocaleString() : '—'}
            </div>
            {sub && <div className="text-[11px] text-muted-foreground mt-1">{sub}</div>}
          </>
        )}
      </CardContent>
    </Card>
  );
}
