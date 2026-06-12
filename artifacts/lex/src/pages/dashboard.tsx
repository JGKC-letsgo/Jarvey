import { useGetDashboardStats, useGetRecentActivity, useGetRiskSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, FileText, AlertTriangle, Search, Activity, ShieldAlert, FolderSearch } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: risk, isLoading: riskLoading } = useGetRiskSummary();

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 font-serif">Command Center</h1>
          <p className="text-muted-foreground">Overview of your firm's AI-assisted matters and risk profile.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/matters" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 py-2 px-4" data-testid="btn-view-matters">
            View Matters
          </Link>
          <Link href="/research" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4" data-testid="btn-new-research">
            New Research
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Active Matters" 
          value={stats?.activeMatters} 
          icon={Briefcase} 
          loading={statsLoading} 
          description={`${stats?.totalMatters || 0} total matters`}
        />
        <StatCard 
          title="Documents Analyzed" 
          value={stats?.documentsAnalyzed} 
          icon={FileText} 
          loading={statsLoading} 
          description={`Out of ${stats?.totalDocuments || 0} total`}
        />
        <StatCard 
          title="Critical Risk Flags" 
          value={stats?.criticalFlags} 
          icon={AlertTriangle} 
          loading={statsLoading} 
          description={`${stats?.openRiskFlags || 0} total flags`}
          valueClassName={stats?.criticalFlags && stats.criticalFlags > 0 ? "text-destructive" : ""}
        />
        <StatCard 
          title="DD Rooms" 
          value={stats?.dueDiligenceRooms} 
          icon={FolderSearch} 
          loading={statsLoading}
          description="Active diligence processes"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Feed */}
        <Card className="lg:col-span-2 flex flex-col shadow-sm border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            {activityLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : activity && activity.length > 0 ? (
              <div className="divide-y">
                {activity.slice(0, 6).map((item) => (
                  <div key={item.id} className="p-4 hover:bg-muted/30 transition-colors flex items-start gap-4">
                    <div className="mt-1">
                      {item.type === 'risk_flagged' && <ShieldAlert className="w-4 h-4 text-destructive" />}
                      {item.type === 'document_analyzed' && <FileText className="w-4 h-4 text-primary" />}
                      {item.type === 'research_completed' && <Search className="w-4 h-4 text-accent" />}
                      {item.type === 'matter_created' && <Briefcase className="w-4 h-4 text-muted-foreground" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium leading-snug">{item.description}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        {item.matterName && <span>{item.matterName}</span>}
                        {item.matterName && item.documentName && <span>•</span>}
                        {item.documentName && <span className="truncate max-w-[200px]">{item.documentName}</span>}
                        <span>•</span>
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
                <Activity className="w-8 h-8 opacity-20 mb-3" />
                <p>No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Risk Summary */}
        <Card className="shadow-sm border-border/50">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-destructive" />
              Risk Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {riskLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : risk ? (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-destructive/10 text-destructive rounded-md p-3">
                    <div className="text-2xl font-bold font-mono">{risk.critical}</div>
                    <div className="text-xs font-medium uppercase tracking-wider mt-1">Critical</div>
                  </div>
                  <div className="bg-amber-500/10 text-amber-600 rounded-md p-3">
                    <div className="text-2xl font-bold font-mono">{risk.warning}</div>
                    <div className="text-xs font-medium uppercase tracking-wider mt-1">Warning</div>
                  </div>
                  <div className="bg-blue-500/10 text-blue-600 rounded-md p-3">
                    <div className="text-2xl font-bold font-mono">{risk.info}</div>
                    <div className="text-xs font-medium uppercase tracking-wider mt-1">Info</div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold mb-3">By Category</h4>
                  <div className="space-y-3">
                    {risk.byType.map((type) => (
                      <div key={type.type} className="flex items-center justify-between">
                        <span className="text-sm capitalize text-muted-foreground">{type.type}</span>
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full" 
                              style={{ width: `${Math.min(100, (type.count / Math.max(1, risk.critical + risk.warning + risk.info)) * 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-mono font-medium w-6 text-right">{type.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  loading, 
  description,
  valueClassName
}: { 
  title: string; 
  value?: number; 
  icon: any; 
  loading: boolean;
  description?: string;
  valueClassName?: string;
}) {
  return (
    <Card className="shadow-sm border-border/50 overflow-hidden relative group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Icon className="w-16 h-16" />
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <div className="flex flex-col">
            <span className={`text-3xl font-bold font-mono tracking-tight ${valueClassName || ''}`}>
              {value !== undefined ? value.toLocaleString() : '-'}
            </span>
            {description && (
              <span className="text-xs text-muted-foreground mt-1">{description}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
