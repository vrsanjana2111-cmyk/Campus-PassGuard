import { Layout } from "@/components/Layout";
import { useRequests } from "@/hooks/use-requests";
import { RequestCard } from "@/components/RequestCard";
import { Loader2, CheckCircle2, Filter } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function FacultyDashboard() {
  const [genderFilter, setGenderFilter] = useState<'all' | 'boy' | 'girl'>('all');
  
  // Faculty only sees Gatepass requests that need their approval
  const { data: requests, isLoading } = useRequests({ 
    role: 'faculty', 
    gender: genderFilter === 'all' ? undefined : genderFilter 
  });
  
  // Filter locally if needed, though backend handles the query
  const pendingRequests = requests?.filter(r => r.facultyStatus === 'pending' && r.type === 'gatepass') || [];
  const historyRequests = requests?.filter(r => r.facultyStatus !== 'pending') || [];

  return (
    <Layout title="Faculty Dashboard">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold font-display mb-1">Pending Approvals</h2>
            <p className="text-muted-foreground">Gatepass requests awaiting your review</p>
          </div>

          <Tabs value={genderFilter} onValueChange={(v) => setGenderFilter(v as any)} className="w-full md:w-auto">
            <TabsList className="bg-white border border-border">
              <TabsTrigger value="all">All Portals</TabsTrigger>
              <TabsTrigger value="boy">Boys Hostel</TabsTrigger>
              <TabsTrigger value="girl">Girls Hostel</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : pendingRequests.length === 0 ? (
          <div className="bg-green-50 border border-green-100 rounded-xl p-8 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-green-900">All caught up!</h3>
            <p className="text-green-700">No pending requests to review.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingRequests.map((req) => (
              <RequestCard key={req.id} request={req} />
            ))}
          </div>
        )}

        {historyRequests.length > 0 && (
          <div className="pt-8 border-t border-border">
            <h2 className="text-xl font-bold font-display mb-4 text-muted-foreground">Recent History</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-75 grayscale-[0.3]">
              {historyRequests.slice(0, 6).map((req) => (
                <RequestCard key={req.id} request={req} />
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
