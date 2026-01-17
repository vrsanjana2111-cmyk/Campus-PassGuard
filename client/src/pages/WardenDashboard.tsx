import { Layout } from "@/components/Layout";
import { useRequests } from "@/hooks/use-requests";
import { RequestCard } from "@/components/RequestCard";
import { Loader2, Filter } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState } from "react";
import { useAuthStore } from "@/hooks/use-auth";

export default function WardenDashboard() {
  const { gender } = useAuthStore();
  const { data: requests, isLoading } = useRequests({ role: 'warden', gender: gender || undefined });
  const [activeTab, setActiveTab] = useState("all");

  const filteredRequests = requests?.filter(req => {
    if (activeTab === "all") return true;
    if (activeTab === "pending") return req.wardenStatus === 'pending';
    if (activeTab === "approved") return req.wardenStatus === 'approved';
    if (activeTab === "rejected") return req.wardenStatus === 'rejected';
    return true;
  }) || [];

  return (
    <Layout title={`${gender === 'girl' ? 'Girls' : 'Boys'} Hostel - Warden Dashboard`}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold font-display">Manage Requests</h2>
            <p className="text-muted-foreground">Chief Warden (Gatepass) & Hostel Warden (Outpass)</p>
          </div>
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
            <TabsList className="bg-white border border-border">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-100 data-[state=active]:text-yellow-800">
                Pending
              </TabsTrigger>
              <TabsTrigger value="approved" className="data-[state=active]:bg-green-100 data-[state=active]:text-green-800">
                Approved
              </TabsTrigger>
              <TabsTrigger value="rejected" className="data-[state=active]:bg-red-100 data-[state=active]:text-red-800">
                Rejected
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-dashed border-border">
            <Filter className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No requests found</h3>
            <p className="text-muted-foreground">Try changing the filter or wait for new requests.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRequests.map((req) => (
              <RequestCard key={req.id} request={req} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
