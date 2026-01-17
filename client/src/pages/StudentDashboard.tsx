import { Layout } from "@/components/Layout";
import { useRequests, useCreateRequest, useUploadPhoto } from "@/hooks/use-requests";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { RequestCard } from "@/components/RequestCard";
import { Plus, Clock, ExternalLink, Loader2, UploadCloud } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/hooks/use-auth";

// Schema for the form
const formSchema = z.object({
  studentName: z.string().min(1, "Name is required"),
  class: z.string().min(1, "Class is required"),
  branch: z.string().min(1, "Branch is required"),
  mobile: z.string().min(10, "Valid mobile number required"),
  hostel: z.string().min(1, "Hostel name is required"),
  room: z.string().optional(),
  duration: z.string().min(1, "Duration is required"),
  reason: z.string().min(5, "Reason is required"),
});

type FormData = z.infer<typeof formSchema>;

export default function StudentDashboard() {
  const { gender } = useAuthStore();
  const { data: requests, isLoading } = useRequests({ role: 'student', gender: gender || undefined });
  const [requestType, setRequestType] = useState<'gatepass' | 'outpass' | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  return (
    <Layout title={`${gender === 'girl' ? 'Girls' : 'Boys'} Portal - Request History`}>
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          <Card 
            className="group hover:border-primary/50 transition-all cursor-pointer relative overflow-hidden"
            onClick={() => { setRequestType('gatepass'); setIsDialogOpen(true); }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader>
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2 group-hover:bg-primary group-hover:text-white transition-colors">
                <ExternalLink className="w-5 h-5" />
              </div>
              <CardTitle className="flex justify-between items-center">
                New Gatepass
                <Plus className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </CardTitle>
              <CardDescription>Request leave for more than 12 hours. Requires Faculty & Warden approval.</CardDescription>
            </CardHeader>
          </Card>

          <Card 
            className="group hover:border-accent/50 transition-all cursor-pointer relative overflow-hidden"
            onClick={() => { setRequestType('outpass'); setIsDialogOpen(true); }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader>
              <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center mb-2 group-hover:bg-accent group-hover:text-white transition-colors">
                <Clock className="w-5 h-5" />
              </div>
              <CardTitle className="flex justify-between items-center">
                New Outpass
                <Plus className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
              </CardTitle>
              <CardDescription>Short leave for less than 12 hours. Requires Warden approval only.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-display">My Requests</h2>
        
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : requests?.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">No requests found</h3>
            <p className="text-muted-foreground">Start by creating a new gatepass or outpass request.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests?.map((req) => (
              <RequestCard key={req.id} request={req} />
            ))}
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display">
              New {requestType === 'gatepass' ? 'Gatepass' : 'Outpass'} Request
            </DialogTitle>
            <DialogDescription>
              Please fill in all details accurately. Photo upload is mandatory.
            </DialogDescription>
          </DialogHeader>
          
          {requestType && (
            <RequestForm 
              type={requestType} 
              onSuccess={() => setIsDialogOpen(false)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

function RequestForm({ type, onSuccess }: { type: 'gatepass' | 'outpass'; onSuccess: () => void }) {
  const { gender } = useAuthStore();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hostel: gender === 'girl' ? 'Girls Hostel ' : 'Boys Hostel '
    }
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const uploadPhoto = useUploadPhoto();
  const createRequest = useCreateRequest();
  const { toast } = useToast();

  const onSubmit = async (data: FormData) => {
    if (!photo) {
      toast({ title: "Photo Required", description: "Please upload a photo", variant: "destructive" });
      return;
    }

    try {
      const { url } = await uploadPhoto.mutateAsync(photo);
      
      await createRequest.mutateAsync({
        ...data,
        type,
        gender: gender || 'boy',
        photoUrl: url,
        status: 'pending',
        facultyStatus: type === 'gatepass' ? 'pending' : 'not_required',
        wardenStatus: 'pending'
      });

      toast({ title: "Success", description: "Request submitted successfully" });
      onSuccess();
    } catch (error) {
      toast({ title: "Error", description: "Failed to submit request", variant: "destructive" });
    }
  };

  const isSubmitting = uploadPhoto.isPending || createRequest.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Full Name</Label>
          <Input {...register("studentName")} placeholder="John Doe" />
          {errors.studentName && <span className="text-xs text-destructive">{errors.studentName.message}</span>}
        </div>
        
        <div className="space-y-2">
          <Label>Mobile Number</Label>
          <Input {...register("mobile")} placeholder="9876543210" />
          {errors.mobile && <span className="text-xs text-destructive">{errors.mobile.message}</span>}
        </div>

        <div className="space-y-2">
          <Label>Class/Semester</Label>
          <Input {...register("class")} placeholder="6th Sem" />
          {errors.class && <span className="text-xs text-destructive">{errors.class.message}</span>}
        </div>

        <div className="space-y-2">
          <Label>Branch</Label>
          <Input {...register("branch")} placeholder="CSE" />
          {errors.branch && <span className="text-xs text-destructive">{errors.branch.message}</span>}
        </div>

        <div className="space-y-2">
          <Label>Hostel Name</Label>
          <Input {...register("hostel")} placeholder={gender === 'girl' ? "Girls Hostel Block A" : "Boys Hostel Block A"} />
          {errors.hostel && <span className="text-xs text-destructive">{errors.hostel.message}</span>}
        </div>

        {type === 'outpass' && (
          <div className="space-y-2">
            <Label>Room Number</Label>
            <Input {...register("room")} placeholder="101" />
          </div>
        )}

        <div className="space-y-2">
          <Label>Duration</Label>
          <Input {...register("duration")} placeholder={type === 'gatepass' ? "2 Days" : "4 Hours"} />
          {errors.duration && <span className="text-xs text-destructive">{errors.duration.message}</span>}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Reason for Leave</Label>
        <Textarea {...register("reason")} placeholder="Please specify the reason..." />
        {errors.reason && <span className="text-xs text-destructive">{errors.reason.message}</span>}
      </div>

      <div className="space-y-2">
        <Label>Upload Photo (Mandatory)</Label>
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:bg-muted/30 transition-colors cursor-pointer relative">
          <input 
            type="file" 
            accept="image/*"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
          />
          <div className="flex flex-col items-center gap-2">
            <UploadCloud className="w-8 h-8 text-muted-foreground" />
            <span className="text-sm font-medium">
              {photo ? photo.name : "Click to upload photo"}
            </span>
          </div>
        </div>
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full h-12 text-base" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Request"
          )}
        </Button>
      </div>
    </form>
  );
}
