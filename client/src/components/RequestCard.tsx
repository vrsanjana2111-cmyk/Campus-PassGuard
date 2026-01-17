import { Request } from "@shared/schema";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CheckCircle2, XCircle, Clock, MapPin, Calendar, Phone, Home, User, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/hooks/use-auth";
import { useUpdateStatus } from "@/hooks/use-requests";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface RequestCardProps {
  request: Request;
}

export function RequestCard({ request }: RequestCardProps) {
  const { role } = useAuthStore();
  const updateStatus = useUpdateStatus();
  const [rejectReason, setRejectReason] = useState("");
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [showSensitive, setShowSensitive] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return "bg-green-100 text-green-700 border-green-200";
      case 'rejected': return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-yellow-100 text-yellow-700 border-yellow-200";
    }
  };

  const isPending = request.status === 'pending';
  
  // Logic for showing actions
  const showFacultyActions = role === 'faculty' && request.facultyStatus === 'pending' && request.type === 'gatepass';
  const showWardenActions = role === 'warden' && request.wardenStatus === 'pending';

  const handleApprove = () => {
    if (role !== 'faculty' && role !== 'warden') return;
    updateStatus.mutate({ 
      id: request.id, 
      role, 
      status: 'approved' 
    });
  };

  const handleReject = () => {
    if (role !== 'faculty' && role !== 'warden') return;
    if (!rejectReason) return;
    
    updateStatus.mutate({ 
      id: request.id, 
      role, 
      status: 'rejected',
      reason: rejectReason
    }, {
      onSuccess: () => setIsRejectDialogOpen(false)
    });
  };

  // Sensitive data masking
  const maskText = (text: string | null | undefined, visibleChars = 2) => {
    if (!text) return "N/A";
    if (showSensitive || role !== 'student') return text;
    return text.substring(0, visibleChars) + "•".repeat(text.length - visibleChars);
  };

  return (
    <Card className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-shadow duration-300">
      <CardHeader className="bg-muted/30 pb-4 border-b border-border/50">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 border-2 border-white shadow-sm">
              <AvatarImage src={request.photoUrl} alt={request.studentName} className="object-cover" />
              <AvatarFallback><User className="w-6 h-6" /></AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg font-display">{request.studentName}</h3>
                <Badge variant="outline" className={`text-[10px] h-4 ${request.gender === 'girl' ? 'bg-pink-50 text-pink-600 border-pink-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                  {request.gender === 'girl' ? 'Girl' : 'Boy'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{request.branch} • {request.class}</p>
            </div>
          </div>
          <Badge variant="outline" className={`${getStatusColor(request.status)} font-medium capitalize px-3 py-1`}>
            {request.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4 grid gap-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Badge variant="secondary" className="uppercase text-[10px] tracking-wider font-bold">Type</Badge>
            <span className="font-medium text-foreground capitalize">{request.type}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className="font-medium text-foreground">{request.duration}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground relative group">
            <Phone className="w-4 h-4" />
            <span className="font-medium text-foreground">{maskText(request.mobile, 3)}</span>
            {role === 'student' && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-4 w-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => setShowSensitive(!showSensitive)}
              >
                {showSensitive ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Home className="w-4 h-4" />
            <span className="font-medium text-foreground truncate">
              {maskText(request.hostel, 5)} {request.room && `• R ${maskText(request.room, 1)}`}
            </span>
          </div>
        </div>

        <div className="bg-muted/30 p-3 rounded-lg border border-border/50">
          <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Reason</p>
          <p className="text-sm text-foreground italic">"{request.reason}"</p>
        </div>

        {/* Status Indicators */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          {request.type === 'gatepass' && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">Faculty Approval</span>
              <div className="flex items-center gap-1.5">
                {request.facultyStatus === 'approved' ? <CheckCircle2 className="w-4 h-4 text-green-500" /> :
                 request.facultyStatus === 'rejected' ? <XCircle className="w-4 h-4 text-red-500" /> :
                 <Clock className="w-4 h-4 text-yellow-500" />}
                <span className="text-sm capitalize font-medium">{request.facultyStatus}</span>
              </div>
            </div>
          )}
          
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">Warden Approval</span>
            <div className="flex items-center gap-1.5">
              {request.wardenStatus === 'approved' ? <CheckCircle2 className="w-4 h-4 text-green-500" /> :
               request.wardenStatus === 'rejected' ? <XCircle className="w-4 h-4 text-red-500" /> :
               <Clock className="w-4 h-4 text-yellow-500" />}
              <span className="text-sm capitalize font-medium">{request.wardenStatus}</span>
            </div>
          </div>
        </div>
        
        {request.status === 'rejected' && request.rejectionReason && (
          <div className="bg-destructive/10 text-destructive p-3 rounded-lg text-sm border border-destructive/20 mt-2">
            <span className="font-bold">Rejected:</span> {request.rejectionReason}
          </div>
        )}
      </CardContent>

      {(showFacultyActions || showWardenActions) && (
        <CardFooter className="bg-muted/20 border-t border-border/50 p-4 gap-3">
          <Button 
            className="flex-1 bg-green-600 hover:bg-green-700 text-white" 
            onClick={handleApprove}
            disabled={updateStatus.isPending}
          >
            {updateStatus.isPending ? "Approving..." : "Approve"}
          </Button>
          
          <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" className="flex-1">Reject</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reject Request</DialogTitle>
                <DialogDescription>Please provide a reason for rejecting this request.</DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <Label htmlFor="reason" className="mb-2 block">Reason</Label>
                <Textarea 
                  id="reason" 
                  placeholder="e.g., Incomplete information provided..." 
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>Cancel</Button>
                <Button 
                  variant="destructive" 
                  onClick={handleReject}
                  disabled={updateStatus.isPending || !rejectReason}
                >
                  {updateStatus.isPending ? "Rejecting..." : "Confirm Rejection"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardFooter>
      )}
    </Card>
  );
}
